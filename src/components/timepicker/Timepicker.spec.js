import { shallowMount, mount } from '@vue/test-utils'
import BTimepicker from '@components/timepicker/Timepicker'

let wrapper

describe('BTimepicker', () => {
    beforeEach(() => {
        wrapper = shallowMount(BTimepicker, {
            propsData: {
                // fixes the locale, and hour format to make outputs predictable
                locale: 'en-US',
                hourFormat: '24'
            }
        })
    })

    it('is called', () => {
        expect(wrapper.name()).toBe('BTimepicker')
        expect(wrapper.isVueInstance()).toBeTruthy()
    })

    it('render correctly', () => {
        expect(wrapper.html()).toMatchSnapshot()
    })

    it('returns "1" for nativeStep is enableSeconds is true', () => {
        expect(wrapper.vm.nativeStep).toBeUndefined()
        wrapper.setProps({ enableSeconds: true })
        expect(wrapper.vm.nativeStep).toBe('1')
    })

    it('disables hour if no selectable minutes available', () => {
        wrapper.setProps({
            'minTime': new Date(2019, 8, 22, 11, 55),
            'incrementMinutes': 10
        })
        expect(wrapper.find('option[value="11"]').attributes()['disabled']).toBe('disabled')
        expect(wrapper.find('option[value="12"]').attributes()['disabled']).not.toBe('disabled')
    })
})

describe('BTimepicker native mobile input', () => {
    const userAgent = window.navigator.userAgent
    const setUserAgent = (value) => {
        Object.defineProperty(window.navigator, 'userAgent', { value, configurable: true })
    }

    beforeEach(() => {
        setUserAgent('Mozilla/5.0 (Linux; Android 10) Mobile')
    })

    afterEach(() => {
        setUserAgent(userAgent)
    })

    const changeNative = (wrapper, value) => {
        const input = wrapper.find('input[type="time"]')
        input.element.value = value
        input.trigger('change')
        const emitted = wrapper.emitted().input
        return emitted[emitted.length - 1][0]
    }

    it('keeps the 24h native value when hour-format is 12', () => {
        const wrapper = mount(BTimepicker, {
            propsData: { locale: 'en-US', hourFormat: '12' }
        })
        expect(wrapper.find('input[type="time"]').exists()).toBe(true)

        let time = changeNative(wrapper, '14:00')
        expect([time.getHours(), time.getMinutes()]).toEqual([14, 0])

        time = changeNative(wrapper, '09:00')
        expect([time.getHours(), time.getMinutes()]).toEqual([9, 0])

        time = changeNative(wrapper, '00:30')
        expect([time.getHours(), time.getMinutes()]).toEqual([0, 30])
    })

    it('keeps the native value when hour-format is 24', () => {
        const wrapper = mount(BTimepicker, {
            propsData: { locale: 'en-US', hourFormat: '24' }
        })
        const time = changeNative(wrapper, '13:59')
        expect([time.getHours(), time.getMinutes()]).toEqual([13, 59])
    })

    it('emits null when the native input is cleared', () => {
        const wrapper = mount(BTimepicker, {
            propsData: { locale: 'en-US', hourFormat: '12' }
        })
        changeNative(wrapper, '14:00')
        expect(changeNative(wrapper, '')).toBeNull()
    })
})
