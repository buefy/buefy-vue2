import { shallowMount } from '@vue/test-utils'
import BAutocomplete from '@components/autocomplete/Autocomplete'

describe('BAutocomplete teardown', () => {
    it('removes the body element even if append-to-body was turned off after mount', () => {
        const wrapper = shallowMount(BAutocomplete, { propsData: { appendToBody: true } })
        const bodyEl = wrapper.vm.$data._bodyEl
        expect(document.body.contains(bodyEl)).toBe(true)

        wrapper.setProps({ appendToBody: false })
        wrapper.destroy()

        expect(document.body.contains(bodyEl)).toBe(false)
    })

    it('removes the resize listener even if dropdown-position changed after mount', () => {
        const wrapper = shallowMount(BAutocomplete, { propsData: { dropdownPosition: 'auto' } })
        const handler = wrapper.vm.calcDropdownInViewportVertical
        const remove = jest.spyOn(window, 'removeEventListener')

        wrapper.setProps({ dropdownPosition: 'bottom' })
        wrapper.destroy()

        expect(remove).toHaveBeenCalledWith('resize', handler)
        remove.mockRestore()
    })
})
