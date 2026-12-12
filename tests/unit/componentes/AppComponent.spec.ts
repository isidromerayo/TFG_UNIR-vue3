import { shallowMount } from '@vue/test-utils'
import App from '@/App.vue'
import { describe, it, expect, vi } from 'vitest'

// Mock minimal para que la importación en App.vue no falle
vi.mock('vue-router', () => ({
    RouterView: { template: '<div></div>' },
    RouterLink: { template: '<a></a>' }
}))

describe('App.vue', () => {
    it('se renderiza correctamente', () => {
        const wrapper = shallowMount(App, {
            global: {
                stubs: {
                    HeaderComponent: true,
                    FooterComponent: true,
                    RouterView: true
                }
            }
        })
        expect(wrapper.exists()).toBe(true)
    })

    it('expone skip-link como primer enfocable hacia #main (F2.7)', () => {
        const wrapper = shallowMount(App, {
            global: {
                stubs: {
                    HeaderComponent: true,
                    FooterComponent: true,
                    RouterView: true
                }
            }
        })
        const skip = wrapper.find('a.skip-link')
        expect(skip.exists()).toBe(true)
        expect(skip.text()).toBe('Saltar al contenido')
        expect(skip.attributes('href')).toBe('#main')
        // el destino existe y es un landmark main que envuelve la vista
        const main = wrapper.find('main#main')
        expect(main.exists()).toBe(true)
        // El skip-link precede en orden de DOM al header y al contenido
        const focusables = wrapper.findAll('a[href], button, input')
        expect(focusables.at(0)!.classes()).toContain('skip-link')
    })
})
