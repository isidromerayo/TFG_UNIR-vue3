import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import MisCursosComponent from '@/components/MisCursosComponent.vue'
import axios from 'axios'
import { TOKEN, USER } from '@/utils/constants'

describe('MisCursosComponent', () => {
  const mockCursos = [
    { id: 101, titulo: 'Vue 3 Avanzado', descripcion: 'SPA con Vue 3' }
  ]

  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  afterEach(() => {
    localStorage.clear()
  })

  it('sin sesión muestra la invitación de acceso y no llama a la API', () => {
    const wrapper = mount(MisCursosComponent, { global: { stubs: { 'router-link': { template: '<a><slot /></a>' }, RouterLink: { template: '<a><slot /></a>' } } } })

    expect(wrapper.text()).toContain('No has iniciado sesión.')
    expect(wrapper.text()).toContain('Accede a tu cuenta para ver tus cursos')
    expect(axios.get).not.toHaveBeenCalled()
  })

  it('con sesión y sin cursos muestra el empty state', async () => {
    localStorage.setItem(TOKEN, 'fake-token')
    localStorage.setItem(USER, JSON.stringify({ id: 5, fullname: 'Ana', username: 'ana@example.com' }))
    ;(axios.get as any).mockResolvedValue({ data: [] })

    const wrapper = mount(MisCursosComponent, { global: { stubs: { 'router-link': { template: '<a><slot /></a>' }, RouterLink: { template: '<a><slot /></a>' } } } })

    await vi.waitFor(() => {
      expect(wrapper.text()).toContain('No tienes cursos matriculados.')
    })
    expect(axios.get).toHaveBeenCalledWith('usuarios/5/cursos')
  })

  it('con sesión y cursos lista los cursos del usuario', async () => {
    localStorage.setItem(TOKEN, 'fake-token')
    localStorage.setItem(USER, JSON.stringify({ id: 5 }))
    ;(axios.get as any).mockResolvedValue({ data: mockCursos })

    const wrapper = mount(MisCursosComponent, { global: { stubs: { 'router-link': { template: '<a><slot /></a>' }, RouterLink: { template: '<a><slot /></a>' } } } })

    await vi.waitFor(() => {
      expect(wrapper.text()).toContain('Vue 3 Avanzado')
      expect(wrapper.text()).toContain('SPA con Vue 3')
    })
    expect(wrapper.text()).not.toContain('No tienes cursos matriculados.')
    expect(wrapper.text()).not.toContain('No has iniciado sesión.')
  })

  it('usuario persistido corrupto no lanza y muestra empty state sin llamar a la API', async () => {
    localStorage.setItem(TOKEN, 'fake-token')
    localStorage.setItem(USER, 'no-es-json')

    const wrapper = mount(MisCursosComponent, { global: { stubs: { 'router-link': { template: '<a><slot /></a>' }, RouterLink: { template: '<a><slot /></a>' } } } })

    await vi.waitFor(() => {
      expect(wrapper.text()).toContain('No tienes cursos matriculados.')
    })
    expect(axios.get).not.toHaveBeenCalled()
  })
})
