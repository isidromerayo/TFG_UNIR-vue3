import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import istanbul from 'vite-plugin-istanbul'

// Version del build leida de package.json en tiempo de build: el workflow
// Release actualiza package.json.version antes de construir la imagen, por
// lo que coincide con el tag vX.Y.Z desplegado.
const { version: appVersion } = JSON.parse(
  readFileSync(new URL('./package.json', import.meta.url), 'utf8')
) as { version: string }

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
    // Add Istanbul instrumentation for coverage when CYPRESS_COVERAGE is enabled
    ...(process.env.CYPRESS_COVERAGE === 'true' ? [
      istanbul({
        include: 'src/*',
        exclude: [
          'node_modules',
          'cypress',
          'coverage',
          'dist',
          '**/*.config.{js,ts}',
          '**/*.d.ts',
          'src/main.ts',
          '**/*.test.{js,ts,vue}',
          '**/*.spec.{js,ts,vue}',
          '**/*.cy.{js,ts,vue}'
        ],
        extension: ['.js', '.ts', '.vue']
      })
    ] : [])
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  define: {
    // Enable coverage instrumentation in development and test environments
    __COVERAGE__: process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test' || process.env.CYPRESS_COVERAGE === 'true',
    __APP_VERSION__: JSON.stringify(appVersion)
  },
  build: {
    // Enable source maps for coverage
    sourcemap: process.env.CYPRESS_COVERAGE === 'true' || process.env.NODE_ENV === 'development'
  },
  // Vitest configuration
  test: {
    globals: true,
    environment: 'jsdom',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'html'],
      exclude: [
        'node_modules/',
        'cypress/',
        'coverage/',
        'dist/',
        '**/*.config.{js,ts}',
        '**/*.d.ts',
        'src/main.ts'
      ]
    }
  }
})
