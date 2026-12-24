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

    it('names the close button for screen readers', () => {
        const label = () => wrapper.find('.delete').attributes('aria-label')

        expect(label()).toBe('Close')
        wrapper.setProps({ ariaCloseLabel: 'Custom label' })
        expect(label()).toBe('Custom label')
    })

    it('renders the icon with has-icon and a compound type', () => {
        wrapper = shallowMount(BNotification, {
            propsData: { type: 'is-danger is-light', hasIcon: true, message: 'x' }
        })
        expect(wrapper.find('.media-left').exists()).toBe(true)
        expect(wrapper.vm.computedIcon).toBe('alert-circle')
    })
})

describe('BNotification progress bar timer', () => {
    // In an app every component shares one $buefy object
    const $buefy = {}
    const mountActive = (propsData) => {
        const w = shallowMount(BNotification, {
            propsData: { autoClose: false, progressBar: true, active: false, ...propsData },
            mocks: { $buefy }
        })
        w.setProps({ active: true })
        return w
    }

    beforeEach(() => {
        jest.useFakeTimers()
    })

    afterEach(() => {
        jest.useRealTimers()
    })

    it('stops its progress interval when destroyed', () => {
        const w = mountActive({ duration: 5000 })
        jest.advanceTimersByTime(1000)
        expect(w.vm.remainingTime).toBe(4)

        w.destroy()
        jest.advanceTimersByTime(3000)
        expect(w.vm.remainingTime).toBe(4)
    })

    it('stops its progress interval when the duration is not a whole number of seconds', () => {
        const w = mountActive({ duration: 2500 })
        jest.advanceTimersByTime(20000)
        // counted down past zero once, then reset and stopped
        expect(w.vm.remainingTime).toBe(2.5)
    })

    it('closing one notification does not stop the progress of another', () => {
        const first = mountActive({ duration: 10000 })
        const second = mountActive({ duration: 10000 })

        first.vm.close()
        jest.advanceTimersByTime(3000)

        expect(second.vm.remainingTime).toBe(7)
    })

    it('hides the countdown bar from screen readers', () => {
        const wrapper = shallowMount(BNotification, {
            propsData: { autoClose: true, progressBar: true },
            stubs: ['b-progress']
        })

        expect(wrapper.find('.auto-close-progress').attributes('aria-hidden')).toBe('true')
        wrapper.destroy()
    })
})
