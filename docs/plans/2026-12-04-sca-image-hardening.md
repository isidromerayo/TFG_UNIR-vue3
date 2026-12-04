# 2026-12-04 — SCA: limpiar los hallazgos de la imagen publicada

**Fecha:** 2026-12-04
**Herramienta / modelo:** OpenCode (DeepSeek V4.1 Flash)
**Origen:** cron `SCA (Syft + Grype)` fallando en el job *Imagen publicada*
(run 47271274287). El job del repositorio ya pasaba: los hallazgos eran de la
imagen Docker, no de las dependencias declaradas.

## Estado

**done** (PR #328, release v0.3.1).

## Qué fallaba

`isidromerayo/frontend-vue-tfg:latest` se construyó con
`nginx-unprivileged:1.30-alpine@sha256:f5116ed4…`, cuyo árbol Alpine quedó por
detrás de los parches publicados: 21 `CRITICAL` + 73 `HIGH` con parche
(`curl`, `libcurl`, `libssl3`, `libcrypto3`, `libxml2`, `nginx`, `libexpat`,
`libxslt`, `zlib`). El cron escanea la imagen ya publicada, así que seguía
fallando cada día aunque el repo estuviera limpio.

## Cambios

| Archivo | Cambio |
|---------|--------|
| `Dockerfile` | Runtime a `nginx-unprivileged:1.31-alpine` (PR de Dependabot #324) + `RUN apk upgrade --no-cache` antes de `USER nginx`. El tag fijado por digest puede ser anterior a los parches de los repos Alpine. |
| `docs/security/sca-tooling.md` | Nota sobre el `apk upgrade` del runtime y por qué es necesario. |

## Verificación

- `podman build` de la imagen final: OK.
- `grype podman:localhost/<imagen> --config .grype.yaml --only-fixed --fail-on high`
  → exit 0 (0 hallazgos con parche).
- Smoke test: el contenedor responde HTTP 200 en `:8080`.

## Decisiones

- No se añaden excepciones a `.grype.yaml`: todos los hallazgos tienen parche.
- `apk upgrade` en build (no digest nuevo) porque incluso la 1.31-alpine actual
  sigue por detrás de Alpine; con el upgrade el runtime queda limpio.

## Resultado

PR fusionada (squash) y release v0.3.1 publicada: `latest` y `0.3.1` comparten
digest. `sca.yml` por `workflow_dispatch` sobre `main` → job *Imagen publicada*
en **success** (antes: 21 `CRITICAL` + 73 `HIGH`).
