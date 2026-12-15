import { shallowMount } from '@vue/test-utils'
import BNotification from '@components/notification/Notification'

let wrapper

describe('BNotification', () => {
    beforeEach(() => {
        wrapper = shallowMount(BNotification)
    })

    it('is called', () => {
        expect(wrapper.name()).toBe('BNotification')
        expect(wrapper.isVueInstance()).toBeTruthy()
    })

    it('render correctly', () => {
        expect(wrapper.html()).toMatchSnapshot()
    })

    it('renders the icon with has-icon and a compound type', () => {
        wrapper = shallowMount(BNotification, {
            propsData: { type: 'is-danger is-light', hasIcon: true, message: 'x' }
        })
        expect(wrapper.find('.media-left').exists()).toBe(true)
        expect(wrapper.vm.computedIcon).toBe('alert-circle')
    })
})
