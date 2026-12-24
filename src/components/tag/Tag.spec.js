import { shallowMount } from '@vue/test-utils'
import BTag from '@components/tag/Tag'

let wrapper

describe('BTag', () => {
    beforeEach(() => {
        wrapper = shallowMount(BTag)
    })

    it('is called', () => {
        expect(wrapper.name()).toBe('BTag')
        expect(wrapper.isVueInstance()).toBeTruthy()
    })

    it('render correctly', () => {
        expect(wrapper.html()).toMatchSnapshot()
    })

    it('names the delete button for screen readers', () => {
        const label = (propsData) => shallowMount(BTag, { propsData })
            .find('a[role=button]')
            .attributes('aria-label')

        ;[false, true].forEach((attached) => {
            expect(label({ closable: true, attached })).toBe('Remove')
            expect(label({ closable: true, attached, ariaCloseLabel: 'Custom label' }))
                .toBe('Custom label')
        })
    })

    it('emit close event when closing if not disabled', () => {
        wrapper.setProps({ disabled: false })

        const close = jest.fn()
        wrapper.vm.$on('close', close)
        wrapper.vm.close()

        wrapper.setProps({ disabled: true })
        wrapper.vm.close()

        expect(close).toHaveBeenCalledTimes(1)
    })
})
