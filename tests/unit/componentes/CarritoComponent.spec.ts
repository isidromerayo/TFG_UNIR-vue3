import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { useAppStore } from '@/stores/app'
import CarritoComponent from '@/components/CarritoComponent.vue'
import { getToken, getUser } from '@/services/session'
import { API_URL } from '@/utils/constants'
import axios from 'axios'
import Swal from 'sweetalert2'
import { setActivePinia } from 'pinia'

// Mock de vue-router
const mockPush = vi.fn()
vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: mockPush
  })
}))

// Mock de sweetalert2
vi.mock('sweetalert2', () => ({
  default: {
    fire: vi.fn()
  }
}))

// Mock de session
vi.mock('@/services/session', () => ({
  getToken: vi.fn(),
  getUser: vi.fn()
}))

describe('CarritoComponent', () => {
  let wrapper: any
  let store: any

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(getToken).mockReturnValue('fake-token')
    vi.mocked(getUser).mockReturnValue(JSON.stringify({ id: 5 }))
    vi.mocked(Swal.fire).mockResolvedValue({ isConfirmed: true, isDenied: false, isDismissed: false } as any)

    const pinia = createTestingPinia({
      initialState: {
        app: {
          carrito: [
            { curso: { id: 1, titulo: 'Curso 1' }, precio: 100 },
            { curso: { id: 2, titulo: 'Curso 2' }, precio: 200 }
          ],
          totalCarrito: 300
        }
      },
      stubActions: false,
    })
    setActivePinia(pinia)

    wrapper = mount(CarritoComponent, {
      global: {
        plugins: [pinia],
      }
    })

    store = useAppStore()
  })

  it('registra la compra en el backend, limpia el carrito y navega', async () => {
    await wrapper.vm.comprar()

    expect(axios.post).toHaveBeenCalledWith(
      'usuarios/5/misCursosComprados',
      `${API_URL}cursos/1\n${API_URL}cursos/2`,
      { headers: { 'Content-Type': 'text/uri-list' } }
    )
    expect(store.cleanCarrito).toHaveBeenCalled()
    expect(mockPush).toHaveBeenCalledWith('/mis-cursos')
    expect(Swal.fire).toHaveBeenCalledWith('Compra', 'Procesada la compra correctamente')
  })

  it('envía una sola URI por curso aunque esté repetido en el carrito', async () => {
    store.carrito = [
      { curso: { id: 1, titulo: 'Curso 1' }, precio: 100 },
      { curso: { id: 1, titulo: 'Curso 1' }, precio: 100 }
    ]

    await wrapper.vm.comprar()

    expect(axios.post).toHaveBeenCalledWith(
      'usuarios/5/misCursosComprados',
      `${API_URL}cursos/1`,
      { headers: { 'Content-Type': 'text/uri-list' } }
    )
  })

  it('no compra si el usuario cancela la confirmación', async () => {
    vi.mocked(Swal.fire).mockResolvedValue({ isConfirmed: false } as any)

    await wrapper.vm.comprar()

    expect(axios.post).not.toHaveBeenCalled()
    expect(store.cleanCarrito).not.toHaveBeenCalled()
    expect(mockPush).not.toHaveBeenCalled()
  })

  it('redirige a acceso cuando no hay token', async () => {
    vi.mocked(getToken).mockReturnValue(null)

    await wrapper.vm.comprar()

    expect(Swal.fire).toHaveBeenCalledWith({ title: 'Debe tener iniciada sesión para comprar' })
    expect(mockPush).toHaveBeenCalledWith('/acceso')
    expect(axios.post).not.toHaveBeenCalled()
  })

  it('no compra si no se puede identificar el usuario', async () => {
    vi.mocked(getUser).mockReturnValue('')

    await wrapper.vm.comprar()

    expect(Swal.fire).toHaveBeenCalledWith({ title: 'Debe tener iniciada sesión para comprar' })
    expect(mockPush).toHaveBeenCalledWith('/acceso')
    expect(axios.post).not.toHaveBeenCalled()
  })

  it('si falla el backend conserva el carrito, no navega y avisa', async () => {
    vi.mocked(axios.post).mockRejectedValue(new Error('500'))

    await wrapper.vm.comprar()

    expect(store.cleanCarrito).not.toHaveBeenCalled()
    expect(mockPush).not.toHaveBeenCalled()
    expect(Swal.fire).toHaveBeenLastCalledWith('Compra', 'No se ha podido procesar la compra', 'error')
    expect(wrapper.vm.enviando).toBe(false)
  })

  it('bloquea un segundo envío mientras la compra está en curso', async () => {
    let resolver: (value: unknown) => void = () => undefined
    const pendiente = new Promise((resolve) => {
      resolver = resolve
    })
    vi.mocked(axios.post).mockReturnValue(pendiente as any)

    const primera = wrapper.vm.comprar()
    await vi.waitFor(() => {
      expect(axios.post).toHaveBeenCalledTimes(1)
    })
    await wrapper.vm.comprar()

    expect(axios.post).toHaveBeenCalledTimes(1)
    expect(wrapper.find('button.btn-primary').attributes('disabled')).toBeDefined()

    resolver({ data: {} })
    await primera
  })

  it('ignora el rechazo del diálogo de confirmación sin comprar', async () => {
    vi.mocked(Swal.fire).mockRejectedValue(new Error('dialog closed'))

    await wrapper.vm.comprar()

    expect(axios.post).not.toHaveBeenCalled()
  })

  it('muestra mensaje cuando el carrito está vacío', () => {
    const pinia = createTestingPinia({
      initialState: {
        app: {
          carrito: [],
          totalCarrito: 0
        }
      }
    })
    setActivePinia(pinia)

    wrapper = mount(CarritoComponent, {
      global: {
        plugins: [pinia],
      }
    })

    expect(wrapper.text()).toContain('No hay productos en el carrito')
  })

  it('no muta el store hasta confirmar la baja (F2.12)', async () => {
    vi.mocked(Swal.fire).mockResolvedValue({ isConfirmed: true } as any)
    const item = { curso: { id: 1, titulo: 'Curso 1' }, precio: 100 }

    const promesa = wrapper.vm.borrarProducto(item)

    // Antes de resolver la confirmación, el store no cambia
    expect(store.removeCursoCarrito).not.toHaveBeenCalled()

    await promesa
    expect(store.removeCursoCarrito).toHaveBeenCalledWith(item)
  })

  it('cancelar la confirmación deja el producto en el carrito (F2.12)', async () => {
    vi.mocked(Swal.fire).mockResolvedValue({ isConfirmed: false } as any)
    const item = { curso: { id: 1, titulo: 'Curso 1' }, precio: 100 }

    await wrapper.vm.borrarProducto(item)

    expect(store.removeCursoCarrito).not.toHaveBeenCalled()
  })

  it('el botón de baja anuncia qué producto quita (F2.12)', () => {
    const boton = wrapper.find('button.borrar-curso-carrito')
    expect(boton.attributes('aria-label')).toBe('Quitar del carrito Curso 1')
  })

  it('muestra el total correcto del carrito', () => {
    expect(wrapper.text()).toContain('300')
    expect(wrapper.find('.total-carrito').text()).toContain('300')
  })

  it('ejecuta setup correctamente', () => {
    expect(wrapper.vm.carrito).toHaveLength(2)
    expect(wrapper.vm.totalCompra).toBe(300)
  })
})
