import { shallowMount } from '@vue/test-utils'
import BMessage from '@components/message/Message'

let wrapper

describe('BMessage', () => {
    beforeEach(() => {
        wrapper = shallowMount(BMessage)
    })

    it('is called', () => {
        expect(wrapper.name()).toBe('BMessage')
        expect(wrapper.isVueInstance()).toBeTruthy()
    })

    it('render correctly', () => {
        expect(wrapper.html()).toMatchSnapshot()
    })

    it('names the close button for screen readers', () => {
        wrapper.setProps({ title: 'Title' })
        const label = () => wrapper.find('.message-header .delete').attributes('aria-label')

        expect(label()).toBe('Close')
        wrapper.setProps({ ariaCloseLabel: 'Custom label' })
        expect(label()).toBe('Custom label')
    })

    it('custom header contains html element', () => {
        wrapper = shallowMount(BMessage, {
            slots: {
                header: 'Custom header with <a>link</a>'
            }
        })
        expect(wrapper.find('a').exists()).toBeTruthy()
    })
})
