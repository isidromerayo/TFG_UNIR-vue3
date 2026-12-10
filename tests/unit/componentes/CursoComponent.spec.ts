import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import CursoComponent from '@/components/CursoComponent.vue'
import axios from 'axios'
import Swal from 'sweetalert2'
import { createTestingPinia } from '@pinia/testing'
import { useAppStore } from '@/stores/app'
import { useRoute } from 'vue-router'
import { setActivePinia } from 'pinia'
vi.mock('sweetalert2', () => ({
  default: { fire: vi.fn() }
}))
vi.mock('vue-router', () => ({
  useRoute: vi.fn(),
  RouterLink: { template: '<a><slot /></a>' }
}))

describe('CursoComponent', () => {
  let wrapper: any
  let store: any

  const mockCurso = {
    id: 1,
    titulo: 'Curso Test',
    descripcion: 'Desc Test',
    valoracionMedia: 4.8,
    precio: 100,
    fechaCreacion: '2023-01-01',
    fechaActualizacion: '2023-02-01',
    instructor: {
      nombre: 'Instructor',
      apellidos: 'Test',
      descripcion: 'Expert'
    }
  }

  beforeEach(() => {
    vi.clearAllMocks()
      ; (useRoute as any).mockReturnValue({
        params: { id: '1' }
      })

      ; (axios.get as any).mockResolvedValue({ data: mockCurso })
  })

  it('renders course details correctly', async () => {
    const pinia = createTestingPinia({
      stubActions: false
    })
    setActivePinia(pinia)

    wrapper = mount(CursoComponent, {
      global: {
        plugins: [pinia]
      }
    })
    store = useAppStore()

    await new Promise(resolve => setTimeout(resolve, 0))
    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain('Curso Test')
    expect(wrapper.text()).toContain('Desc Test')
    expect(wrapper.text()).toContain('Instructor Test')
    expect(wrapper.text()).toContain('Expert')
  })

  it('adds course to cart and shows alert', async () => {
    const pinia = createTestingPinia({
      stubActions: false
    })
    setActivePinia(pinia)

    wrapper = mount(CursoComponent, {
      global: {
        plugins: [pinia]
      }
    })
    store = useAppStore()

    await new Promise(resolve => setTimeout(resolve, 0))
    await wrapper.vm.$nextTick()

    const button = wrapper.find('button')
    await button.trigger('click')

    expect(store.addCursoCarrito).toHaveBeenCalled()
    expect(store.addCursoCarrito).toHaveBeenCalledWith({
      curso: expect.objectContaining({ id: 1 }),
      precio: 100
    })

    expect(Swal.fire).toHaveBeenCalledWith({ title: 'Curso añadido al carrito' })
  })

  it('muestra estado de error y no queda en "Cargando" si el fetch falla', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    ;(axios.get as any).mockRejectedValue(new Error('fallo de red'))
    const pinia = createTestingPinia({ stubActions: false })
    setActivePinia(pinia)

    wrapper = mount(CursoComponent, { global: { plugins: [pinia] } })

    await vi.waitFor(() => {
      expect(wrapper.text()).toContain('No se ha podido cargar el curso.')
    })
    expect(wrapper.text()).not.toContain('Cargando')
    expect(wrapper.text()).not.toContain('undefined')
    consoleSpy.mockRestore()
  })

  it('no pinta el detalle con huecos mientras carga (F6)', async () => {
    ;(axios.get as any).mockReturnValue(new Promise(() => undefined))
    const pinia = createTestingPinia({ stubActions: false })
    setActivePinia(pinia)
    ;(useRoute as any).mockReturnValue({ params: { id: '1' } })

    const w = mount(CursoComponent, { global: { plugins: [pinia] } })

    expect(w.find('[role="status"]').text()).toBe('Cargando…')
    expect(w.find('section.detalle-curso').exists()).toBe(false)
  })
})
