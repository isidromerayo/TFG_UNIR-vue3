# SAST: CodeQL (`javascript-typescript` + `actions`)

## Cobertura

`.github/workflows/codeql.yml` ("CodeQL Advanced") analiza:

- `javascript-typescript` (`build-mode: none`): código de la aplicación Vue 3.
- `actions` (`build-mode: none`): workflow YAML de `.github/workflows` (inyección de scripts en
  `run:` y acciones sin fijar).

Disparadores: `push` y `pull_request` sobre `main` y `schedule` semanal (`cron: '24 23 * * 3'`).
Permisos: `security-events: write`, `packages: read`, `actions: read`, `contents: read`; toda la
matriz usa el set de consultas `default`.

Una sola versión de `github/codeql-action` en el repositorio, fijada a SHA completo:
`init` y `analyze` en `codeql.yml` y `upload-sarif` en `security.yml` usan
`536ab0cf61cdc964bbc218ac93b5274e7c297b2c # v4.39.7`. `actions/checkout` está fijada a
`3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1`.

## Evidencia y comprobación

- Resultados en *Security → Code scanning* con categorías `/language:javascript-typescript` y
  `/language:actions`.
- Checks por PR: `Analyze (javascript-typescript)` y `Analyze (actions)`.

```bash
gh api repos/isidromerayo/TFG_UNIR-vue3/code-scanning/alerts?per_page=100
gh api repos/isidromerayo/TFG_UNIR-vue3/code-scanning/analyses?per_page=20
```

## Inventario (2026-12-23, PR #372)

| Herramienta / categoría | Resultados | Reglas | Alertas abiertas |
|---|---|---|---|
| CodeQL `/language:javascript-typescript` | 0 | 87 | 0 |
| CodeQL `/language:actions` | 0 | 17 | 0 |

`Analyze (actions)` no reportó hallazgos en el análisis del PR. El primer análisis de `main` tras el
merge (2026-12-23) detectó 7 alertas `actions/missing-workflow-permissions` (medium) en
`node.js.yml` y `tests.yml`; se corrigieron añadiendo `permissions: contents: read` a nivel de
workflow en ambos (`coverage-report` conserva `pull-requests: write`) y `contents: read` +
`pull-requests: read` en el job `sonarqube`.

Alertas abiertas tras la corrección: 0.

### Alertas CodeQL históricas (cerradas, anteriores a este cambio)

| Alerta | Estado | Regla | Severidad | Ruta | Decisión |
|---|---|---|---|---|---|
| #1 | dismissed (false positive) | `js/xss-through-exception` | medium | `src/assets/vendor/php-email-form/validate.js:81` | Asset PHP no usado; descartada el 2025-08-08 |

## Triaje de hallazgos

- **Hallazgo real**: se corrige en la misma rama o se abre una incidencia de seguridad antes de
  fusionar el PR.
- **Falso positivo**: dismissal en *Code scanning* con motivo y alcance, registrado en la tabla de
  dismissals de este documento.
- No se desactivan reglas ni lenguajes completos para ocultar hallazgos.

### Dismissals de este change

| Alerta | Regla | Severidad | Ruta | Motivo | Alcance | Fecha / PR |
|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — |

## Frontera con el resto de la seguridad

CodeQL cubre código propio y workflows; las dependencias del lockfile las cubren CVE Lite CLI,
OSV Scanner, Trivy y Grype (`docs/security/cve-lite-cli.md`), y SonarCloud/Codacy aportan su propio
análisis estático.
