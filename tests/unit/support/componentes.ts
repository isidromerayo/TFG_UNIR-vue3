import { mount, type MountingOptions } from '@vue/test-utils'
import type { Component } from 'vue'
import { TOKEN, USER } from '@/utils/constants'

/** Stubs estándar de RouterLink: renderiza un <a> real con el slot. */
export const stubsRouter = {
  'router-link': { template: '<a><slot /></a>' },
  RouterLink: { template: '<a><slot /></a>' },
}

/** Monta un componente aplicando los stubs estándar (permite sobrescribirlos). */
export function montar<C extends Component>(
  componente: C,
  opciones: MountingOptions<any> = {},
) {
  const { global: opcionesGlobales, ...resto } = opciones
  return mount(componente, {
    ...resto,
    global: {
      ...opcionesGlobales,
      stubs: {
        ...stubsRouter,
        ...(opcionesGlobales?.stubs ?? {}),
      },
    },
  })
}

/** Siembra token y usuario en localStorage (JSON) para los tests con sesión. */
export function conSesion(usuario: Record<string, unknown> = { id: 5 }): void {
  localStorage.setItem(TOKEN, 'fake-token')
  localStorage.setItem(USER, JSON.stringify(usuario))
}
