#!/usr/bin/env bash
#
# check-accepted-advisories.sh
#
# Comprueba que los advisories "aceptados" (aquellos sin parche upstream cuando
# se aceptaron) sigan sin solución publicada. Regla y registro:
# docs/security/accepted-advisories.md
#
# Si OSV ya publica una versión parcheada para nuestro paquete/ecosistema, este
# script falla: hay que actualizar la dependencia, retirar el silencio
# (pnpm.auditConfig.ignoreCves / ACCEPTED del gate / dismissal de Dependabot) y
# borrar la entrada del registro en la misma iteración.
#
# Uso:      ./scripts/check-accepted-advisories.sh [ruta-al-registro]
# Requiere: bash, curl, jq  (OSV_API=https://api.osv.dev configurable)
#
set -uo pipefail

REGISTRY="${1:-docs/security/accepted-advisories.md}"
OSV_API="${OSV_API:-https://api.osv.dev}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

die() { echo "❌ $*" >&2; exit 1; }

[ -f "$REGISTRY" ] || die "no existe el registro de advisories aceptados: $REGISTRY"

REGISTRY_JSON="$(awk '/^```json accepted-advisories$/{f=1;next} f && /^```$/{f=0} f' "$REGISTRY")"
[ -n "$REGISTRY_JSON" ] || die "no se encontró el bloque de registro (json accepted-advisories) en $REGISTRY"
printf '%s' "$REGISTRY_JSON" | jq -e . >/dev/null 2>&1 || die "el bloque json del registro no es JSON válido"

ECOSYSTEM="$(printf '%s' "$REGISTRY_JSON" | jq -r '.ecosystem // ""')"
[ -n "$ECOSYSTEM" ] || die "el registro debe declarar \"ecosystem\""

TOTAL="$(printf '%s' "$REGISTRY_JSON" | jq -r '.advisories | length')"
echo "🔎 Advisories aceptados en el registro: $TOTAL (ecosystem: $ECOSYSTEM)"
echo

FAILS=0
OFFLINE=0

# --- Consistencia con las reglas de Grype --------------------------------
# Cada `ignore` declarado en .grype.yaml debe tener una entrada con el mismo
# id en el registro. Un silencio en Grype sin registro es una excepción no
# auditada y hace fallar la revisión.
GRYPE_CONFIG="${GRYPE_CONFIG:-.grype.yaml}"
if [ -f "$GRYPE_CONFIG" ]; then
  GRYPE_IDS="$(awk '
    /^ignore:[[:space:]]*\[\][[:space:]]*$/ { exit }
    /^[[:space:]]*-[[:space:]]*vulnerability:[[:space:]]*/ {
      sub(/^[[:space:]]*-[[:space:]]*vulnerability:[[:space:]]*/, "")
      gsub(/["\047]/, "")
      print
    }
  ' "$GRYPE_CONFIG")"
  while IFS= read -r GID; do
    [ -n "$GID" ] || continue
    if ! printf '%s' "$REGISTRY_JSON" | jq -e --arg id "$GID" \
      '[.advisories[]? | select(.id == $id)] | length > 0' >/dev/null 2>&1; then
      echo "❌ $GID: regla de Grype en $GRYPE_CONFIG sin entrada en $REGISTRY."
      FAILS=$((FAILS + 1))
    fi
  done <<< "$GRYPE_IDS"
fi


# --- Consistencia con el baseline de CVE Lite CLI ------------------------
# Cada entrada de .cve-lite/baseline.json debe llevar reason y expires, no
# estar caducada, no tener ya un parche publicado en OSV y estar espejada en
# docs/security/accepted-advisories.md (y a la inversa).
BASELINE="${CVE_LITE_BASELINE:-.cve-lite/baseline.json}"
BASELINE_COUNT=0
if [ ! -f "$BASELINE" ]; then
  echo "❌ Falta el baseline de CVE Lite: $BASELINE"
  FAILS=$((FAILS + 1))
elif ! jq -e . "$BASELINE" >/dev/null 2>&1; then
  echo "❌ $BASELINE no es JSON válido."
  FAILS=$((FAILS + 1))
else
  BASELINE_COUNT="$(jq -r '.findings | length' "$BASELINE")"
  echo "🛡️  Entradas en el baseline de CVE Lite: $BASELINE_COUNT"
  TODAY="$(date -u +%F)"
  TODAY_EPOCH="$(date -u -d "$TODAY" +%s)"

  while IFS=$'\t' read -r BNAME BVER BIDS BREASON BEXPIRES; do
    [ -n "$BNAME" ] || continue
    if [ -z "$BREASON" ]; then
      echo "❌ baseline $BNAME@$BVER: falta reason en .cve-lite/baseline.json."
      FAILS=$((FAILS + 1))
    fi
    if [ -z "$BEXPIRES" ]; then
      echo "❌ baseline $BNAME@$BVER: falta expires en .cve-lite/baseline.json."
      FAILS=$((FAILS + 1))
    else
      if ! EXP_EPOCH="$(date -u -d "$BEXPIRES" +%s 2>/dev/null)"; then
        echo "❌ baseline $BNAME@$BVER: expires inválido ($BEXPIRES); usa YYYY-MM-DD."
        FAILS=$((FAILS + 1))
      else
        DAYS_LEFT=$(( (EXP_EPOCH - TODAY_EPOCH) / 86400 ))
        if [ "$EXP_EPOCH" -lt "$TODAY_EPOCH" ]; then
          echo "❌ baseline $BNAME@$BVER: expires $BEXPIRES ya venció (hoy $TODAY)."
          FAILS=$((FAILS + 1))
        elif [ "$DAYS_LEFT" -le 14 ]; then
          echo "⚠️  baseline $BNAME@$BVER: expires $BEXPIRES vence en $DAYS_LEFT día(s). Revisar la aceptación."
        fi
      fi
    fi

    OLD_IFS="$IFS"
    IFS=','
    for BID in $BIDS; do
      IFS="$OLD_IFS"
      [ -n "$BID" ] || continue
      if ! printf '%s' "$REGISTRY_JSON" | jq -e --arg id "$BID" --arg pkg "$BNAME" \
        '[.advisories[]? | select(.id == $id and (.package // "") == $pkg)] | length > 0' >/dev/null 2>&1; then
        echo "❌ $BID ($BNAME@$BVER): entrada del baseline sin registrar en $REGISTRY."
        FAILS=$((FAILS + 1))
      fi

      HTTPB="$(curl -sS -o "$TMP/base-adv.json" -w '%{http_code}' "$OSV_API/v1/vulns/$BID" 2>/dev/null)"
      RCB=$?
      if [ "$RCB" -ne 0 ]; then
        OFFLINE=1
        IFS=','
        continue
      fi
      if [ "$HTTPB" != "200" ]; then
        echo "❌ $BID ($BNAME@$BVER): OSV no devuelve el advisory del baseline."
        FAILS=$((FAILS + 1))
        IFS=','
        continue
      fi
      FIXEDB="$(jq -r --arg pkg "$BNAME" --arg eco "$ECOSYSTEM" \
        '[.affected[]? | select(.package.name == $pkg and .package.ecosystem == $eco) | .ranges[]?.events[]?.fixed? // empty] | unique | join(", ")' "$TMP/base-adv.json")"
      if [ -n "$FIXEDB" ]; then
        echo "❌ $BID ($BNAME@$BVER): el baseline acepta un advisory que YA TIENE PARCHE publicado → $FIXEDB"
        FAILS=$((FAILS + 1))
      fi
      IFS=','
    done
    IFS="$OLD_IFS"
  done < <(jq -r '.findings[]? | [.name, .version, ((.advisoryIds // []) | join(",")), (.reason // ""), (.expires // "")] | @tsv' "$BASELINE")

  # Sentido inverso: cada advisory del registro debe existir en el baseline.
  while IFS=$'\t' read -r RID RPKG RVER; do
    [ -n "$RID" ] || continue
    if ! jq -e --arg id "$RID" --arg pkg "$RPKG" \
      '[.findings[]? | select(.name == $pkg) | (.advisoryIds // [])[] | select(. == $id)] | length > 0' "$BASELINE" >/dev/null 2>&1; then
      echo "❌ $RID ($RPKG@$RVER): entrada en $REGISTRY sin equivalencia en $BASELINE."
      FAILS=$((FAILS + 1))
    fi
  done < <(printf '%s' "$REGISTRY_JSON" | jq -r '.advisories[]? | [.id, .package, (.version // "-")] | @tsv')
  echo
fi

if [ "$TOTAL" -eq 0 ]; then
  if [ "$FAILS" -gt 0 ]; then
    echo "❌ $FAILS problema(s) en el baseline/registro de advisories aceptados."
    exit 1
  fi
  if [ "$OFFLINE" -eq 1 ]; then
    echo "⚠️  No se pudo consultar OSV (¿sin red?). Revisión de advisories del baseline omitida."
    exit 0
  fi
  echo "✅ No hay advisories aceptados ni entradas de baseline que revisar."
  exit 0
fi

while IFS=$'\t' read -r ID PKG VER ROUTE; do
  ADV=""

  # 1) Advisory por id (GHSA / OSV / CVE)
  HTTP="$(curl -sS -o "$TMP/adv.json" -w '%{http_code}' "$OSV_API/v1/vulns/$ID" 2>/dev/null)"
  RC=$?
  if [ "$RC" -eq 0 ] && [ "$HTTP" = "200" ]; then
    ADV="$(cat "$TMP/adv.json")"
  elif [ "$RC" -ne 0 ]; then
    OFFLINE=1
    break
  fi

  # 2) Fallback / comprobación de alcance: consulta por paquete+versión y cruce de id o alias
  QUERY_PAYLOAD="$(jq -nc --arg n "$PKG" --arg e "$ECOSYSTEM" --arg v "$VER" \
    '{package:{name:$n,ecosystem:$e},version:$v}')"
  HTTPQ="$(curl -sS -o "$TMP/query.json" -w '%{http_code}' -X POST "$OSV_API/v1/query" \
    -H 'Content-Type: application/json' -d "$QUERY_PAYLOAD" 2>/dev/null)"
  RCQ=$?
  if [ "$RCQ" -ne 0 ] || [ "$HTTPQ" != "200" ]; then
    OFFLINE=1
    break
  fi

  if [ -z "$ADV" ]; then
    ADV="$(jq -c --arg id "$ID" \
      '[.vulns[]? | select(.id == $id or ((.aliases // []) | index($id)))] | first // empty' "$TMP/query.json")"
  fi

  if [ -z "$ADV" ] || [ "$ADV" = "null" ]; then
    echo "❌ $ID ($PKG@$VER): OSV no devuelve ese advisory. Revisa el id del registro."
    FAILS=$((FAILS + 1))
    continue
  fi

  # ¿Hay ya una versión parcheada publicada para NUESTRO paquete/ecosistema?
  FIXED="$(printf '%s' "$ADV" | jq -r --arg pkg "$PKG" --arg eco "$ECOSYSTEM" \
    '[.affected[]? | select(.package.name == $pkg and .package.ecosystem == $eco) | .ranges[]?.events[]?.fixed? // empty] | unique | join(", ")')"

  if [ -n "$FIXED" ]; then
    echo "❌ $ID ($PKG@$VER): YA HAY PARCHE publicado → $FIXED"
    echo "   Acción: sube $PKG (override), retira el silencio y borra la entrada de $REGISTRY."
    FAILS=$((FAILS + 1))
    continue
  fi

  # ¿El advisory sigue afectando a la versión registrada? (si no, el registro está obsoleto)
  STILL="$(jq -r --arg id "$ID" \
    '[.vulns[]? | select(.id == $id or ((.aliases // []) | index($id)))] | length' "$TMP/query.json")"

  if [ "$STILL" = "0" ]; then
    echo "⚠️  $ID ($PKG@$VER): OSV ya no lo asocia a esa versión. Revisa el registro (¿dependencia actualizada?)."
    FAILS=$((FAILS + 1))
  else
    echo "✅ $ID ($PKG@$VER): sigue sin parche publicado. Ruta: $ROUTE"
  fi
done < <(printf '%s' "$REGISTRY_JSON" | jq -r '.advisories[] | [.id, .package, .version, (.route // "-")] | @tsv')

echo
if [ "$OFFLINE" -eq 1 ]; then
  echo "⚠️  No se pudo consultar OSV (¿sin red?). Revisión de advisories aceptados omitida."
  echo "::warning::check-accepted-advisories: OSV no accesible, revisión omitida"
  exit 0
fi

if [ "$FAILS" -gt 0 ]; then
  echo "❌ $FAILS advisory(ies) aceptado(s) requieren acción (ver arriba)."
  echo "   Regla: docs/security/accepted-advisories.md"
  exit 1
fi

echo "✅ Todos los advisories aceptados siguen sin parche publicado."
