import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import { createTestingPinia } from '@pinia/testing'
import { useAppStore } from '@/stores/app'
import CarritoComponent from '@/components/CarritoComponent.vue'
import { getToken, getUserId } from '@/services/session'
import { API_URL } from '@/utils/constants'
import axios from 'axios'
import Swal from 'sweetalert2'
import { setActivePinia } from 'pinia'

const mockPush = vi.fn()
vi.mock('vue-router', () => ({
  useRouter: () => ({ push: mockPush })
}))

vi.mock('sweetalert2', () => ({
  default: { fire: vi.fn() }
}))

vi.mock('@/services/session', () => ({
  getToken: vi.fn(),
  getUserId: vi.fn()
}))

const item = (id: number) => ({
  curso: { id, titulo: `Curso ${id}` },
  precio: 100 * id
})

const confirmar = (isConfirmed = true) =>
  vi.mocked(Swal.fire).mockResolvedValue({ isConfirmed } as any)

const montarCarrito = (carrito = [item(1), item(2)], totalCarrito = 300) => {
  const pinia = createTestingPinia({
    initialState: { app: { carrito, totalCarrito } },
    stubActions: false,
  })
  setActivePinia(pinia)
  return {
    pinia,
    wrapper: mount(CarritoComponent, { global: { plugins: [pinia] } })
  }
}

describe('CarritoComponent', () => {
  let wrapper: any
  let store: any

  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(getToken).mockReturnValue('fake-token')
    vi.mocked(getUserId).mockReturnValue(5)
    confirmar()
    const montado = montarCarrito()
    wrapper = montado.wrapper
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
    store.carrito = [item(1), item(1)]

    await wrapper.vm.comprar()

    expect(axios.post).toHaveBeenCalledWith(
      'usuarios/5/misCursosComprados',
      `${API_URL}cursos/1`,
      { headers: { 'Content-Type': 'text/uri-list' } }
    )
  })

  it('no compra si el usuario cancela la confirmación', async () => {
    confirmar(false)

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
    vi.mocked(getUserId).mockReturnValue(null)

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

  it('gestiona el rechazo del diálogo de confirmación sin comprar', async () => {
    vi.mocked(Swal.fire)
      .mockRejectedValueOnce(new Error('dialog closed'))
      .mockResolvedValueOnce({} as any)

    await wrapper.vm.comprar()

    expect(axios.post).not.toHaveBeenCalled()
    expect(Swal.fire).toHaveBeenLastCalledWith('Compra', 'No se ha podido procesar la compra', 'error')
  })

  it('muestra mensaje cuando el carrito está vacío', () => {
    wrapper = montarCarrito([], 0).wrapper

    expect(wrapper.text()).toContain('No hay productos en el carrito')
  })

  it('no muta el store hasta confirmar la baja (F2.12)', async () => {
    const producto = item(1)

    const promesa = wrapper.vm.borrarProducto(producto)

    // Antes de resolver la confirmación, el store no cambia
    expect(store.removeCursoCarrito).not.toHaveBeenCalled()

    await promesa
    expect(store.removeCursoCarrito).toHaveBeenCalledWith(producto)
  })

  it('cancelar la confirmación deja el producto en el carrito (F2.12)', async () => {
    confirmar(false)

    await wrapper.vm.borrarProducto(item(1))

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
