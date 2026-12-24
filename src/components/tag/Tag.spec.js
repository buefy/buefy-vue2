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

    it('closes with the keyboard', () => {
        [false, true].forEach((attached) => {
            const wrapper = shallowMount(BTag, { propsData: { closable: true, attached } })
            const button = wrapper.find('a[role=button]')
            const press = (key, options) => {
                const event = new KeyboardEvent('keydown', { key, cancelable: true, ...options })
                button.element.dispatchEvent(event)
                return event
            }

            // prevents the default so that Space does not scroll the page
            expect(press('Enter').defaultPrevented).toBe(true)
            expect(press(' ').defaultPrevented).toBe(true)
            expect(wrapper.emitted('close')).toHaveLength(2)

            button.trigger('keyup.delete')
            expect(wrapper.emitted('close')).toHaveLength(3)

            // other keys and held keys do not close
            expect(press('Tab').defaultPrevented).toBe(false)
            expect(press('Enter', { repeat: true }).defaultPrevented).toBe(true)
            expect(press(' ', { repeat: true }).defaultPrevented).toBe(true)
            expect(wrapper.emitted('close')).toHaveLength(3)

            wrapper.setProps({ disabled: true })
            press('Enter')
            press(' ')
            expect(wrapper.emitted('close')).toHaveLength(3)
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
