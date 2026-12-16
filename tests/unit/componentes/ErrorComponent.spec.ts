import { describe, it, expect } from 'vitest'
import { montar } from '../support/componentes'
import ErrorComponent from '@/components/ErrorComponent.vue'

describe('ErrorComponent', () => {
  it('renders error message correctly', () => {
    const wrapper = montar(ErrorComponent)
    expect(wrapper.text()).toContain('Página no encontrada')
    expect(wrapper.text()).toContain('Error 404')
    // F2.9: sin <pre> para mensajes y con acción de retorno
    expect(wrapper.find('pre').exists()).toBe(false)
    expect(wrapper.find('img').exists()).toBe(true)
    expect(wrapper.text()).toContain('Volver al inicio')
  })
})
