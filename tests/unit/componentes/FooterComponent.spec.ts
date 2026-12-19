import { shallowMount } from '@vue/test-utils'
import FooterComponent from '@/components/FooterComponent.vue'
import packageJson from '../../../package.json'
import { beforeAll, describe, it, expect, vi } from 'vitest'

describe('FooterComponent.vue', () => {
    beforeAll(() => {
        // En build, Vite sustituye __APP_VERSION__ via define; en Vitest se
        // expone como global con el mismo valor de package.json.
        vi.stubGlobal('__APP_VERSION__', packageJson.version)
    })

    it('se renderiza correctamente', () => {
        const wrapper = shallowMount(FooterComponent)
        expect(wrapper.exists()).toBe(true)
        expect(wrapper.text()).toContain('UNIR TFG')
    })

    it('muestra la versión desplegada de package.json en el pie', () => {
        const wrapper = shallowMount(FooterComponent)
        expect(wrapper.find('.app-version').text()).toBe(`Versión v${packageJson.version}`)
    })
})
