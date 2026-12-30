# TFG UNIR - Vue3

[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=isidromerayo_TFG_UNIR-vue3&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=isidromerayo_TFG_UNIR-vue3)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=isidromerayo_TFG_UNIR-vue3&metric=coverage)](https://sonarcloud.io/summary/new_code?id=isidromerayo_TFG_UNIR-vue3)
[![Bugs](https://sonarcloud.io/api/project_badges/measure?project=isidromerayo_TFG_UNIR-vue3&metric=bugs)](https://sonarcloud.io/summary/new_code?id=isidromerayo_TFG_UNIR-vue3)
[![Code Smells](https://sonarcloud.io/api/project_badges/measure?project=isidromerayo_TFG_UNIR-vue3&metric=code_smells)](https://sonarcloud.io/summary/new_code?id=isidromerayo_TFG_UNIR-vue3)
[![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=isidromerayo_TFG_UNIR-vue3&metric=security_rating)](https://sonarcloud.io/summary/new_code?id=isidromerayo_TFG_UNIR-vue3)
[![Maintainability Rating](https://sonarcloud.io/api/project_badges/measure?project=isidromerayo_TFG_UNIR-vue3&metric=sqale_rating)](https://sonarcloud.io/summary/new_code?id=isidromerayo_TFG_UNIR-vue3)

# Universidad Internacional de La Rioja

## Escuela Superior de Ingeniería y Tecnología 

### Grado en Ingeniería Informática

#### TFG: Frameworks frontend JavaScript: Análisis y estudio práctico

##### Vue3

## 📅 Ciclo de Vida del Framework Vue

Actualmente, el ecosistema Vue se encuentra en una fase de madurez centrada en la versión 3.x, mientras que la versión 2.x ha llegado al final de su ciclo de vida.

### Estado de las Versiones

| Versión | Estado | Fecha de Lanzamiento | Fin de Soporte (EOL) |
|---------|--------|----------------------|----------------------|
| **Vue 3** | **Estable / Actual** | 18 de Septiembre 2020 | - |
| **Vue 2** | **End of Life (EOL)** | - | 31 de Diciembre 2023 |

> ⚠️ **Vue 2 EOL**: Desde el 31 de diciembre de 2023, Vue 2 ya no recibe nuevas funcionalidades, correcciones de errores ni parches de seguridad. Se recomienda encarecidamente migrar a Vue 3.

### Política de Lanzamientos

- **Versiones Menores**: Se lanzan aproximadamente cada 3-6 meses e incluyen nuevas funcionalidades no disruptivas.
- **Soporte LTS (Long Term Support)**: La última versión menor de una versión mayor (ej. 3.x) entra en soporte LTS por 18 meses (solo correcciones de seguridad) una vez que se lanza la siguiente versión mayor.

### Cronología

```mermaid
timeline
    title Historia Reciente de Vue
    2020-09 : Vue 3.0 "One Piece" Released
    2022-02 : Vue 3 se convierte en la versión por defecto
    2023-12 : Vue 2 llega a End of Life (EOL)
    2024-Presente : Vue 3 Ecosistema Maduro (Vite, Pinia/Vuex, Vitest)
```

## 🚀 Descripción

Aplicación web frontend desarrollada en Vue 3 con Vite para un sistema de gestión de cursos online.

> 📊 **Estado de Cobertura**: El proyecto mantiene un objetivo de cobertura superior al **80% en código nuevo**, validado a través de SonarQube, utilizando una combinación de Vitest para lógica/estructura y Cypress para componentes críticos.

## 🚀 Tecnologías

- **Framework**: Vue 3.5.48
- **Build Tool**: Vite 8.4.4
- **Language**: TypeScript 5.9.3 (Strict Mode)
- **Package Manager**: pnpm
- **Router**: Vue Router 5.7.6
- **State Management**: Pinia 4.1.1
- **HTTP Client**: Axios 1.22.0 (instancia compartida en `src/utils/api.ts` — timeout, interceptors y retry para métodos idempotentes)
- **UI/Alerts**: SweetAlert2 11.26.28
- **Testing**: Vitest + Testing Library, Cypress (E2E & Component Testing)

## 📦 Instalación

### Prerequisitos

- Node.js 24.24.0 (LTS Krypton)
- pnpm 10.34.9 (fijada en `packageManager`, resuelta con corepack)

### Instalar pnpm

```bash
npm install -g pnpm
```

### Instalar Dependencias

```bash
pnpm install
```

## 🛠️ Desarrollo

### Servidor de Desarrollo

```bash
pnpm dev
```

Abre [http://localhost:5173](http://localhost:5173) en tu navegador.

### Build de Producción

```bash
pnpm build
```

### Preview del Build

```bash
pnpm preview
```

### Imagen Docker y despliegue

La imagen de producción se construye con `Dockerfile` (build de Vite con pnpm y
runtime `nginx-unprivileged`, puerto `8080`, usuario `nginx`):

```bash
docker build -t isidromerayo/frontend-vue-tfg:0.3.1 .
docker run --rm -p 8080:8080 isidromerayo/frontend-vue-tfg:0.3.1
```

El workflow `Release` publica `isidromerayo/frontend-vue-tfg:<version>` y `:latest`
en Docker Hub, crea el tag y la GitHub Release. El workflow `Deploy to Coolify`
(`.github/workflows/deploy.yml`) conecta por Tailscale, actualiza el tag de la
aplicación y lanza el despliegue en Coolify (`https://tfg-vue.estilolibre.eu`). Si faltan
los secretos de Tailscale o Coolify, el poller de la LAN sigue como respaldo. La URL de
la API se hornea en la build (`src/utils/constants.ts`).

### Type Checking

```bash
pnpm type-check
```

### Linter

```bash
pnpm lint
```

### Formatter

```bash
pnpm format
```

## 🧪 Testing

### Tests Unitarios

```bash
# Con watch mode
pnpm test:unit

# Headless (CI/CD)
pnpm test-headless

# Con coverage
pnpm test-headless-cc
```

### Tests E2E (Cypress)

```bash
# Interactivo
pnpm cypress:open

# Headless
pnpm cypress:run

### Tests de Componentes (Cypress)

```bash
# Interactivo
pnpm cypress:component:open

# Headless
pnpm cypress:component
```

## ♿ a11y: Auditoría de accesibilidad (pa11y)

Audita la app en marcha contra **WCAG 2.2 AA** (`standard: WCAG2AA` en `.pa11yci`) con los dos runners de pa11y (`htmlcs` + `axe` — axe es el que detecta contraste de color, como las extensiones de navegador).

```bash
pnpm dev                # 1. servidor en http://localhost:5173
pnpm a11y               # 2. audita las rutas públicas listas en .pa11yci
```

- Stack: `pa11y@10` + `pa11y-ci@5` + `pa11y-ci-reporter-html@9`. Node ≥ 22.13 requerido (engines del paquete).
- Informes: `reports/a11y/` (gitignored) — resumen `index.html` + un HTML por URL + `report.json`.
- URLs auditadas: `/home`, `/categorias`, `/categoria/2`, `/curso/12`, `/carrito`, `/acceso`, `/registro` y `/ruta-inexistente`.
- `/categorias`, `/categoria/:id` y `/curso/:id` necesitan el backend Spring Boot en `:8080` para pintar datos reales; `/categoria/2` y `/curso/12` asumen las filas del dataset semilla local (`recursos/db/postgresql/` en el workspace). Ajusta `.pa11yci` si tu dataset difiere.
- Chrome: el ejecutable de puppeteer no se descarga en este proyecto, así que `.pa11yci` apunta `chromeLaunchConfig.executablePath` a `/usr/bin/google-chrome-stable`. Para una ejecución puntual `pnpm exec pa11y <url>`, exporta `PUPPETEER_EXECUTABLE_PATH=/usr/bin/google-chrome-stable` (la CLI de pa11y no lee `.pa11yci`).
- El overlay de devtools de Vue queda fuera del audit vía `hideElements: #__vue-devtools-container__`.
- Los informes HTML los genera `pa11y-ci-reporter-html` (el reporter compatible con pa11y-ci). Ojo: `pa11y-reporter-html`, con nombre parecido, es un reporter de **pa11y** y **no** funciona dentro de `reporters` de pa11y-ci (pa11y-ci descarta los valores de retorno). La única validación fiable de la compatibilidad reporter↔pa11y-ci es ejecutar `pnpm a11y`: ningún check del pipeline de PR corre pa11y (el workflow `a11y.yml` es semanal/dispatch, no gate).
- El código de salida es distinto de cero si hay errores WCAG: es **informativo** (no hay gate de a11y en el pipeline de merge). El workflow `a11y.yml` corre la auditoría semanalmente + bajo demanda con el backend y la imagen PostgreSQL del proyecto en contenedor (PoC: la BD arranca sin los datos semilla hasta que publiquemos una imagen de BD con dataset — en CI las rutas dinámicas se auditan en estado "sin datos"; el audit completo con datos reales es el local), sube `reports/a11y/` como artifact y publica el resumen en el Step Summary; solo se pone rojo si falla el toolchain, no si hay issues.
- Referencia completa (opciones de `.pa11yci`, política de upgrade del árbol pa11y): [docs/accessibility.md](./docs/accessibility.md).

## 📁 Estructura del Proyecto

```
TFG_UNIR-vue3/
├── src/
│   ├── assets/          # Recursos estáticos
│   ├── components/      # Componentes Vue
│   ├── router/         # Configuración de rutas
│   ├── services/       # Servicios API
│   ├── stores/         # Pinia store
│   ├── types/          # Tipos & Interfaces TypeScript
│   ├── utils/          # Utilidades
│   ├── views/          # Vistas/Páginas
│   ├── App.vue         # Componente raíz
│   └── main.ts         # Punto de entrada
├── tests/              # Tests unitarios
├── cypress/            # Tests E2E
└── public/             # Assets públicos
```

## 🔧 Scripts Disponibles

| Script | Descripción |
|--------|-------------|
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | Build de producción |
| `pnpm preview` | Preview del build |
| `pnpm type-check` | Verificación de tipos |
| `pnpm test:unit` | Tests con watch mode |
| `pnpm test-headless` | Tests headless |
| `pnpm test-headless-cc` | Tests con coverage |
| `pnpm lint` | Linter con autofix |
| `pnpm format` | Formatter |
| `pnpm a11y` | Auditoría de accesibilidad pa11y (htmlcs+axe, WCAG2AA) — requiere dev server en :5173 |

## 📚 Documentación

- **[AGENTS.md](./AGENTS.md)** - Contexto completo del proyecto para agentes IA
- **[docs/accessibility.md](./docs/accessibility.md)** - Guía de uso de pa11y (auditoría de accesibilidad, política de upgrade, job CI)

## 🔒 Seguridad y Mantenimiento

### Auditoría de Seguridad

```bash
# Verificar vulnerabilidades
pnpm audit

# Auditoría con detalles en JSON
pnpm audit --json

# Auditoría con nivel específico
pnpm audit --audit-level=moderate
```

**Estado actual**: ✅ 0 vulnerabilidades accionables (`pnpm audit` y `pnpm audit --prod` limpios)

- Sweep de 2026-10-31 (issue #237): resueltos los 5 advisories dev/toolchain que el audit reportaba —
  `systeminformation` (`GHSA-3f7j-7jwc-fxfj` high + `GHSA-4vjg-vx72-qq4g` low) y `qs` (`GHSA-6pq8-jhm2-2vcw`)
  subiendo los suelos de sus overrides; `minimatch` (`GHSA-g3hv-75wg-m249`) y `glob` (`GHSA-3g3m-2fjr-6pw4`)
  con overrides acotados por rango (`minimatch@<4` y `minimatch@>=9 <11.0.1` a `^11.0.3`,
  `glob@>=9 <14.0.2` a `^14.0.3`, `test-exclude@<8` a `^8.0.0`), ya que no hay parche por línea menor.
- Alertas de Dependabot históricas ya cerradas: `shell-quote` (`GHSA-pqg4-j6r4-53mv`), `source-map-js` (`GHSA-68fv-2mgg-jv7q`), `braces` (`GHSA-vfj7-8cjw-p6xm`, retirado).

Los pins de dependencias transitivas afectadas por CVEs viven en los `overrides` de [`pnpm-workspace.yaml`](./pnpm-workspace.yaml); el lock no se edita a mano. Tras cambiar un override hay que regenerarlo:

```bash
pnpm install --lockfile-only
```

⚠️ **Importante**: `pnpm audit` solo consulta la npm Advisory Database. Para una seguridad completa, usa el script multi-herramienta:

```bash
pnpm security
```

### Verificar Dependencias Desactualizadas

```bash
# Ver todas las dependencias desactualizadas
pnpm outdated

# Ver solo dependencias de producción
pnpm outdated --prod

# Ver en formato JSON
pnpm outdated --json
```

### Actualizar Dependencias

```bash
# Actualizar todas (respetando semver en package.json)
pnpm update

# Actualizar a últimas versiones (ignora semver)
pnpm update --latest

# Actualizar una dependencia específica
pnpm update <package>

# Actualizar dependencias interactivamente
pnpm update --interactive
```

**Después de actualizar, siempre verificar**:
```bash
pnpm type-check
pnpm lint
pnpm test-headless
pnpm build
```

## 🚀 CI/CD

### GitHub Actions

El proyecto incluye workflows de CI/CD configurados en `.github/workflows/`:

Todos los workflows usan **Node.js 24.24.0** (vía `actions/setup-node@v7`) y `pnpm` 10.x, y fijan las actions a commits SHA completos para garantizar builds inmutables.

#### Pipeline de Tests (tests.yml)

Se ejecuta automáticamente en:
- Push a `main`, `develop`
- Pull requests a `main`, `develop`

**Pasos**:
1. **Unit Tests (Vitest)**: Ejecuta tests unitarios con cobertura.
2. **Component Tests (Cypress)**: Ejecuta tests de componentes en aislamiento.
3. **E2E Tests (Cypress)**: Ejecuta tests de extremo a extremo sobre el build de producción.
4. **Coverage Report**: Fusiona los reportes de Vitest y Cypress para un reporte unificado (umbral ≥ 80%).

#### Pipeline Principal (node.js.yml)

**Pasos**:
1. **Checkout** - Descarga el código
2. **Setup Node.js** - Configura Node.js 24.24.0
3. **Install pnpm** - Instala pnpm 10.x
4. **Cache** - Cachea el store de pnpm
5. **Install** - Instala dependencias con `--frozen-lockfile`
6. **Type Check** - Verifica tipos TypeScript
7. **Build** - Compila el proyecto
8. **Test** - Ejecuta tests con coverage
9. **Audit** - Verifica vulnerabilidades
10. **SonarQube** - Análisis de calidad de código (SonarCloud, gate de cobertura ≥ 80%)

#### CodeQL (codeql.yml)

Análisis estático de seguridad en push a `main` y PRs:
- `github/codeql-action/init@<sha>` + `analyze@<sha>` con el análisis `javascript-typescript` y SARIF subido al tab **Security → Code Scanning**.

#### Notify Monorepo (notify-monorepo.yml)

Envía un evento `repository_dispatch` (`submodule-updated`) al monorepo en cada push a `main` para actualizar su puntero de submódulo. Requiere el secreto `MONOREPO_DISPATCH_TOKEN` con permiso de escritura sobre `isidromerayo/TFG_UNIR-monorepo`.

#### Security Workflow (security.yml)

Auditoría de seguridad multi-herramienta:
- Ejecución diaria automática (2 AM UTC), push a `main` y PRs a `main`
- Herramientas: pnpm audit, npm audit, outdated check, Snyk (opcional vía `SNYK_TOKEN`), OSV Scanner (`google/osv-scanner-action/osv-scanner-action@<sha>`, versión v2.8.1)
- Sube reportes como artifacts y crea issues/comentarios automáticos en caso de vulnerabilidades (permisos `issues: write` y `pull-requests: write`)
- Pasos con secretos (`SNYK_TOKEN`) protegidos con `if: env.X != ''` (los secretos no son válidos en condiciones `if:`)

**Beneficios**:
- ✅ Builds reproducibles con lockfile congelado
- ✅ Instalación rápida con caché de pnpm
- ✅ Verificación automática de calidad de código
- ✅ Detección temprana de errores y vulnerabilidades

## 🔄 Migración a pnpm

Este proyecto ha sido migrado de npm a pnpm.

### Ejecutar Migración

```bash
chmod +x migrate-to-pnpm.sh
./migrate-to-pnpm.sh
```

### Comandos Equivalentes

| npm | pnpm |
|-----|------|
| `npm install` | `pnpm install` |
| `npm install <pkg>` | `pnpm add <pkg>` |
| `npm install -D <pkg>` | `pnpm add -D <pkg>` |
| `npm uninstall <pkg>` | `pnpm remove <pkg>` |
| `npm run <script>` | `pnpm <script>` |
| `npm update` | `pnpm update` |
| `npm audit` | `pnpm audit` |

## 🤝 Contribución

### Workflow de Desarrollo

1. Crear rama para tu feature
2. Hacer cambios
3. Ejecutar type check: `pnpm type-check`
4. Ejecutar linter: `pnpm lint`
5. Ejecutar tests: `pnpm test-headless`
6. Verificar build: `pnpm build`
7. Commit y push
8. Crear Pull Request

### Checklist Pre-Commit

- [ ] ✅ Type check pasa: `pnpm type-check`
- [ ] ✅ Linter pasa: `pnpm lint`
- [ ] ✅ Tests pasan: `pnpm test-headless`
- [ ] ✅ Build exitoso: `pnpm build`
- [ ] ✅ Sin vulnerabilidades: `pnpm audit`

## 💡 IDE Setup Recomendado

### VSCode

**Extensiones**:
- [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) - Vue 3 support
- [TypeScript Vue Plugin](https://marketplace.visualstudio.com/items?itemName=Vue.vscode-typescript-vue-plugin)
- [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)
- [Prettier](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)

**Nota**: Desactiva Vetur si lo tienes instalado (incompatible con Volar)

### Type Support para `.vue` en TypeScript

TypeScript no puede manejar información de tipos para imports `.vue` por defecto. Usamos `vue-tsc` para type checking. En editores, necesitas Volar para que el servicio de lenguaje TypeScript reconozca los tipos `.vue`.

## 📖 Recursos

- [Vue 3 Documentation](https://vuejs.org/)
- [Vite Documentation](https://vitejs.dev/)
- [Vue Router Documentation](https://router.vuejs.org/)
- [Pinia Documentation](https://pinia.vuejs.org/)
- [Vitest Documentation](https://vitest.dev/)
- [pnpm Documentation](https://pnpm.io/)

## 📄 Licencia

Este proyecto es parte del TFG de UNIR - Frameworks frontend JavaScript: Análisis y estudio práctico.

---

**Versión**: 0.3.1  
**Node.js**: 24.24.0  
**Package Manager**: pnpm
