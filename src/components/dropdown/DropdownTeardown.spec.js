import { shallowMount } from '@vue/test-utils'
import BDropdown from '@components/dropdown/Dropdown'

describe('BDropdown teardown', () => {
    it('removes the body element even if append-to-body was turned off after mount', () => {
        const wrapper = shallowMount(BDropdown, { propsData: { appendToBody: true } })
        const bodyEl = wrapper.vm.$data._bodyEl
        expect(document.body.contains(bodyEl)).toBe(true)

        wrapper.setProps({ appendToBody: false })
        wrapper.destroy()

        expect(document.body.contains(bodyEl)).toBe(false)
    })
})
