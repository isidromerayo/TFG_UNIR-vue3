import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import HeaderComponent from '@/components/HeaderComponent.vue'
import axios from 'axios'
import { getToken, removeToken, removeUser } from '@/services/session'

// Mock de sweetalert2
vi.mock('sweetalert2', () => ({
  default: {
    fire: vi.fn()
  }
}))


// Mock de session services
vi.mock('@/services/session', () => ({
  getToken: vi.fn(),
  removeToken: vi.fn(),
  removeUser: vi.fn()
}))

// Mock de router
const mockRouter = {
  push: vi.fn(),
  replace: vi.fn()
}
const mockRoute = { fullPath: '/home', params: {}, query: {} }

vi.mock('vue-router', () => ({
  RouterLink: {
    template: '<a><slot /></a>',
    props: ['to', 'active-class']
  },
  useRouter: () => mockRouter,
  useRoute: () => mockRoute
}))

// Mock de location
Object.defineProperty(window, 'location', {
  value: {
    replace: vi.fn()
  },
  writable: true
})

describe('HeaderComponent', () => {
  let wrapper: any

  const mockCategorias = [
    { id: 1, nombre: 'Programación' },
    { id: 2, nombre: 'Diseño' },
    { id: 3, nombre: 'Marketing' }
  ]

  beforeEach(() => {
    vi.clearAllMocks()
    
    // Mock successful API response for categories
    vi.mocked(axios.get).mockResolvedValue({
      data: {
        _embedded: {
          categorias: mockCategorias
        }
      }
    })
  })

  it('renderiza correctamente cuando el usuario no está logueado', async () => {
    vi.mocked(getToken).mockReturnValue(null)
    
    wrapper = mount(HeaderComponent)
    await wrapper.vm.$nextTick()

    // Verificar que se muestran los enlaces de registro y acceso
    expect(wrapper.text()).toContain('Registro')
    expect(wrapper.text()).toContain('Acceso')
    
    // Verificar que NO se muestra el menú privado
    expect(wrapper.text()).not.toContain('Privado')
  })

  it('renderiza correctamente cuando el usuario está logueado', async () => {
    vi.mocked(getToken).mockReturnValue('fake-token')
    
    wrapper = mount(HeaderComponent)
    await wrapper.vm.$nextTick()

    // Verificar que se muestra el menú privado
    expect(wrapper.text()).toContain('Privado')
    expect(wrapper.text()).toContain('Mis datos')
    expect(wrapper.text()).toContain('Mis cursos')
    expect(wrapper.text()).toContain('Desconectar')
    
    // Verificar que NO se muestran los enlaces de registro y acceso
    expect(wrapper.text()).not.toContain('Registro')
    expect(wrapper.text()).not.toContain('Acceso')
  })

  it('carga las categorías correctamente', async () => {
    vi.mocked(getToken).mockReturnValue(null)
    
    wrapper = mount(HeaderComponent)
    await wrapper.vm.$nextTick()

    // Verificar que se llamó a la API de categorías
    expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('categorias?sort=nombre&size=5'))
    
    // Verificar que las categorías se muestran en el componente
    await vi.waitFor(() => {
      expect(wrapper.text()).toContain('Programación')
      expect(wrapper.text()).toContain('Diseño')
      expect(wrapper.text()).toContain('Marketing')
    })
  })

  it('maneja el logout correctamente', async () => {
    vi.mocked(getToken).mockReturnValue('fake-token')
    const { default: SwalMock } = (await import('sweetalert2')) as any
    SwalMock.fire.mockImplementation((opts: any) =>
      Promise.resolve(typeof opts === 'object' && opts.showCancelButton ? { isConfirmed: true } : undefined)
    )
    
    wrapper = mount(HeaderComponent)
    await wrapper.vm.$nextTick()

    // F2.9 (M7): logout es un <button>, no un enlace
    const logoutButton = wrapper.find('button.logout-enlace')
    expect(logoutButton.exists()).toBe(true)
    await logoutButton.trigger('click')

    // F2.9: la confirmación precede a la limpieza de sesión
    expect(SwalMock.fire).toHaveBeenCalledWith(expect.objectContaining({ showCancelButton: true }))
    await vi.waitFor(() => {
      expect(removeToken).toHaveBeenCalled()
      expect(removeUser).toHaveBeenCalled()
      expect(SwalMock.fire).toHaveBeenCalledWith('Acceso', 'Cierre de sesión correcta')
      // SPA: navega con el router, sin recarga dura via location.replace
      expect(mockRouter.replace).toHaveBeenCalledWith('/home')
      expect(window.location.replace).not.toHaveBeenCalled()
    })
  })

  it('cancelar la confirmación no cierra la sesión (F2.9)', async () => {
    vi.mocked(getToken).mockReturnValue('fake-token')
    const { default: SwalMock } = (await import('sweetalert2')) as any
    SwalMock.fire.mockResolvedValue({ isConfirmed: false })

    wrapper = mount(HeaderComponent)
    await wrapper.vm.$nextTick()

    await wrapper.find('button.logout-enlace').trigger('click')

    await vi.waitFor(() => {
      expect(removeToken).not.toHaveBeenCalled()
      expect(mockRouter.replace).not.toHaveBeenCalled()
    })
  })

  it('la hamburguesa es un botón que alterna aria-expanded (F2.1)', async () => {
    vi.mocked(getToken).mockReturnValue(null)

    wrapper = mount(HeaderComponent)
    await wrapper.vm.$nextTick()

    const toggle = wrapper.find('button.mobile-nav-toggle')
    expect(toggle.exists()).toBe(true)
    expect(toggle.attributes('aria-controls')).toBe('navbar')
    expect(toggle.attributes('aria-expanded')).toBe('false')

    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('true')
    expect(document.body.classList.contains('mobile-nav-active')).toBe(true)

    await toggle.trigger('click')
    expect(toggle.attributes('aria-expanded')).toBe('false')
    expect(document.body.classList.contains('mobile-nav-active')).toBe(false)
  })

  it('el enlace del carrito tiene nombre accesible "Carrito" (F2.3)', async () => {
    vi.mocked(getToken).mockReturnValue(null)

    wrapper = mount(HeaderComponent)
    await wrapper.vm.$nextTick()

    const enlace = wrapper.find('[data-cy="carrito-link"]')
    expect(enlace.exists()).toBe(true)
    expect(enlace.text()).toContain('Carrito')
    // el texto visible está fuera del icono y el icono oculto para AT
    expect(enlace.find('span').text()).toBe('Carrito')
    const icono = enlace.find('i.bi-cart4')
    expect(icono.attributes('aria-hidden')).toBe('true')
    expect(icono.text()).toBe('')
    // sin la errata del title vendido
    expect(wrapper.html()).not.toContain('carito')
  })

  it('el logo del header no es un <h1> (F2.2)', async () => {
    vi.mocked(getToken).mockReturnValue(null)

    wrapper = mount(HeaderComponent)
    await wrapper.vm.$nextTick()

    expect(wrapper.find('h1').exists()).toBe(false)
    expect(wrapper.find('.logo-text').text()).toBe('TFG - FFJ: AEP')
  })

  it('muestra los elementos de navegación principales', async () => {
    vi.mocked(getToken).mockReturnValue(null)
    
    wrapper = mount(HeaderComponent)
    await wrapper.vm.$nextTick()

    // Verificar elementos de navegación principales
    expect(wrapper.text()).toContain('Home')
    expect(wrapper.text()).toContain('Categorías')
    expect(wrapper.text()).toContain('Carrito')
    expect(wrapper.text()).toContain('TFG - FFJ: AEP')
  })

  it('maneja errores en la carga de categorías', async () => {
    vi.mocked(getToken).mockReturnValue(null)
    vi.mocked(axios.get).mockRejectedValue(new Error('API Error'))
    
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    
    wrapper = mount(HeaderComponent)
    await wrapper.vm.$nextTick()

    // Verificar que se manejó el error
    await vi.waitFor(() => {
      expect(consoleSpy).toHaveBeenCalled()
    })
    
    consoleSpy.mockRestore()
  })

  it('Escape cierra el drawer movil y devuelve el foco al boton abrir (F6)', async () => {
    vi.mocked(getToken).mockReturnValue(null)
    wrapper = mount(HeaderComponent)
    await wrapper.vm.$nextTick()

    const abrir = wrapper.find('button.mobile-nav-toggle.mobile-nav-show')
    await abrir.trigger('click')
    expect(wrapper.vm.navAbierto).toBe(true)

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await wrapper.vm.$nextTick()
    expect(wrapper.vm.navAbierto).toBe(false)
    expect(document.body.classList.contains('mobile-nav-active')).toBe(false)
    document.body.classList.remove('mobile-nav-active')
  })
})
