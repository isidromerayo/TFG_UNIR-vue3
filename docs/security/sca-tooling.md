# SCA: Syft + Grype

## Versiones

`.sca-tools.env` declara `SYFT_VERSION` y `GRYPE_VERSION`. El workflow
`.github/workflows/sca.yml` las pasa como `syft-version` y `grype-version`, y
`scripts/security-check.sh` comprueba que las versiones locales coinciden.

## Imágenes base fijadas

`Dockerfile` usa `FROM imagen:<versión>@sha256:<digest>` en las etapas de build y runtime.
`.github/dependabot.yml` declara el ecosistema `docker`, que abre un PR semanal cuando se publica
una nueva versión o digest. No se usan etiquetas mutables.

El digest fijado puede ser anterior a los parches publicados en los repos Alpine (OpenSSL, curl,
libxml2…). Por eso la etapa runtime ejecuta `apk upgrade --no-cache`: sin él, el escaneo de la
imagen falla en `CRITICAL`/`HIGH` con parche aunque Dependabot esté al día.

## SBOM

`sca.yml` genera con Syft un SBOM CycloneDX JSON:

- artefacto de CI `TFG_UNIR-vue3-sbom.cdx.json`, retención 30 días;
- asset del GitHub Release (job `release-sbom`).

Syft lee `pnpm-lock.yaml` sin instalar dependencias, así que el SBOM incluye las transitivas
declaradas sin arrastrar `node_modules`.

## Gate

Grype escanea el SBOM con `severity-cutoff: high`, `only-fixed: true` y `fail-build: true`: falla
con `CRITICAL`/`HIGH` que tengan parche. Las vulnerabilidades sin parche no bloquean y deben
registrarse como excepción.

Frontera con el resto del SCA:

| Superficie | Herramienta |
|---|---|
| Dependencias declaradas del repo | `pnpm audit --prod` + OSV Scanner (sin cambios) |
| Filesystem del monorepo | Trivy `fs` (sin cambios) |
| Imagen publicada y procedencia | Syft + Grype (nuevo) |

No se escanea la misma superficie con dos herramientas.

## Vigilancia diaria

El cron `0 4 * * *` escanea `isidromerayo/frontend-vue-tfg:latest` ya publicado y falla si
aparece un `CRITICAL`/`HIGH` con parche posterior al release.

## Uso local

```bash
./scripts/security-check.sh

# Equivalente directo:
syft dir:. -o cyclonedx-json --exclude './node_modules/**' > sbom.cdx.json
grype sbom:sbom.cdx.json --config .grype.yaml --only-fixed --fail-on high
```

Las excepciones viven en `.grype.yaml` y **siempre** se registran en
`docs/security/accepted-advisories.md`; `scripts/check-accepted-advisories.sh` falla si falta la
entrada o si ya existe parche.
