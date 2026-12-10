import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import CategoriasComponent from '@/components/CategoriasComponent.vue'
import axios from 'axios'
describe('CategoriasComponent', () => {
  const mockCategorias = [
    { id: 1, nombre: 'Programación', descripcion: 'Cursos de código' },
    { id: 2, nombre: 'Diseño', descripcion: 'Cursos de arte' }
  ]

  beforeEach(() => {
    vi.clearAllMocks()
    ;(axios.get as any).mockResolvedValue({
      data: { _embedded: { categorias: mockCategorias } }
    })
  })

  it('renders categories list correctly', async () => {
    const wrapper = mount(CategoriasComponent, {
      global: {
        stubs: {
          RouterLink: { template: '<a><slot /></a>' }
        }
      }
    })

    await new Promise(resolve => setTimeout(resolve, 0))
    await wrapper.vm.$nextTick()

    expect(wrapper.find('h1').text()).toBe('Categorías de nuestros cursos')
    const categoryItems = wrapper.findAll('.listado-categorias')
    expect(categoryItems).toHaveLength(2)
    expect(wrapper.text()).toContain('Programación')
    expect(wrapper.text()).toContain('Diseño')
  })

  it('muestra el estado vacío cuando no hay categorías (F2.13)', async () => {
    ;(axios.get as any).mockResolvedValue({ data: { _embedded: { categorias: [] } } })

    const wrapper = mount(CategoriasComponent, {
      global: { stubs: { RouterLink: { template: '<a><slot /></a>' } } }
    })

    await vi.waitFor(() => {
      expect(wrapper.text()).toContain('Sin categorías por ahora.')
    })
  })

  it('muestra el estado de error con acción de reintento (F2.13)', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    ;(axios.get as any).mockRejectedValue(new Error('API Error'))

    const wrapper = mount(CategoriasComponent, {
      global: { stubs: { RouterLink: { template: '<a><slot /></a>' } } }
    })

    await vi.waitFor(() => {
      expect(wrapper.text()).toContain('No se han podido cargar las categorías.')
    })
    expect(wrapper.text()).toContain('Reintentar')
    consoleSpy.mockRestore()
  })

  it('anuncia el estado de carga con role="status" (F2.8)', () => {
    ;(axios.get as any).mockReturnValue(new Promise(() => undefined))

    const wrapper = mount(CategoriasComponent, {
      global: { stubs: { RouterLink: { template: '<a><slot /></a>' } } }
    })

    const status = wrapper.find('[role="status"]')
    expect(status.exists()).toBe(true)
    expect(status.text()).toBe('Cargando…')
  })

  it('handles API error', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    ;(axios.get as any).mockRejectedValue(new Error('API Error'))

    mount(CategoriasComponent, {
      global: {
        stubs: { RouterLink: true }
      }
    })

    await new Promise(resolve => setTimeout(resolve, 0))
    expect(consoleSpy).toHaveBeenCalled()
  })
})
