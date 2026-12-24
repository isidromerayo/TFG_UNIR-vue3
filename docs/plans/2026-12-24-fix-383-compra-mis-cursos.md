# 2026-12-24 — Fix Vue #383: registrar la compra de cursos

**Fecha:** 2026-12-24
**Herramienta / modelo:** OpenCode (DeepSeek V4.1 Flash 1214)
**Origen:** revisión de la incidencia `TFG_UNIR-vue3#383` tras corregir el mismo flujo en Angular y React.

## Estado

**done** — implementado en la rama `fix/383-compra-mis-cursos` (pendiente de PR).

## Diagnóstico

`CarritoComponent.vue` mostraba "Compra procesada correctamente", vaciaba el carrito de Pinia y navegaba a `/mis-cursos`, pero no llamaba a `POST /api/usuarios/{id}/misCursosComprados`. El componente `MisCursosComponent.vue` ya consumía correctamente el array plano de `GET /api/usuarios/{id}/cursos`.

## Cambio

| Archivo | Cambio |
|---------|--------|
| `src/components/CarritoComponent.vue` | Parsea el usuario de sesión, envía la compra con una URI por línea y `Content-Type: text/uri-list`, deduplica cursos repetidos, limpia y navega solo tras éxito, conserva el carrito y muestra error si falla, y deshabilita el botón durante el envío. |
| `tests/unit/componentes/CarritoComponent.spec.ts` | Tests de petición de compra, deduplicación, cancelación, sesión/usuario ausente, error del backend, doble envío y rechazo del diálogo. |

## Verificación

- `pnpm lint`: OK (2 warnings preexistentes).
- `pnpm type-check`: OK.
- `pnpm test-headless`: 24 archivos, 155 tests OK.
- `pnpm test-headless-cc`: cobertura 94,56 % statements / 88,44 % branches.
- `pnpm cypress:component --browser chrome`: 5 tests OK.
- `pnpm build`: OK.
- `pnpm a11y` con backend en `:8080` y Vite en `:5173`: 8/8 URLs, 0 errores.
- Backend Podman y servidor Vite detenidos tras la verificación.

## Resultado

Corrección preparada para PR en `fix/383-compra-mis-cursos`; la issue #383 queda pendiente de enlazar/cerrar con la PR.
