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

describe('BTimepicker selection', () => {
    const at = (...time) => new Date(2020, 0, 15, ...time)
    const getTime = (date) => date && [date.getHours(), date.getMinutes(), date.getSeconds()]
    let wrapper

    const mountPicker = (propsData) => {
        wrapper = mount(BTimepicker, {
            propsData: { locale: 'en-US', hourFormat: '24', timeCreator: () => at(0, 0), ...propsData }
        })
        wrapper.vm.$on('input', (value) => wrapper.setProps({ value }))
    }
    // The selects are: hours, minutes, seconds (if enabled), AM/PM (if 12 hours)
    const select = (index, value) => {
        const element = wrapper.findAll('select').at(index)
        element.element.value = value
        element.trigger('change')
    }
    const getEnabled = (index) => Array.from(wrapper.findAll('select').at(index).element.options)
        .filter((option) => !option.disabled && option.value !== '')
        .map((option) => parseInt(option.value, 10))
    const getValue = () => getTime(wrapper.vm.computedValue)

    afterEach(() => wrapper.destroy())

    it('emits a time when hours and minutes are selected', () => {
        mountPicker()
        select(0, 14)
        expect(wrapper.emitted().input).toBeUndefined()
        select(1, 30)
        expect(getValue()).toEqual([14, 30, 0])
    })

    it('keeps the date of the value', () => {
        mountPicker({ value: new Date(2001, 1, 3, 4, 5) })
        select(0, 6)
        expect(wrapper.vm.computedValue).toEqual(new Date(2001, 1, 3, 6, 5, 0))
    })

    it('needs the seconds only with enable-seconds', () => {
        mountPicker({ enableSeconds: true, value: at(1, 2, 3) })
        select(2, 45)
        expect(getValue()).toEqual([1, 2, 45])
        select(1, 10)
        expect(getValue()).toEqual([1, 10, 45])
    })

    it('uses default-minutes and default-seconds after the hours are selected', () => {
        mountPicker({ enableSeconds: true, defaultMinutes: 15, defaultSeconds: 20 })
        select(0, 9)
        expect(getValue()).toEqual([9, 15, 20])
    })

    it('switches between AM and PM', () => {
        mountPicker({ hourFormat: '12', value: at(9, 30) })
        select(2, 'PM')
        expect(getValue()).toEqual([21, 30, 0])
        select(2, 'AM')
        expect(getValue()).toEqual([9, 30, 0])
    })

    it('clears the time when switching AM and PM with reset-on-meridian-change', () => {
        mountPicker({ hourFormat: '12', value: at(9, 30), resetOnMeridianChange: true })
        select(2, 'PM')
        expect(wrapper.vm.computedValue).toBeNull()
        expect(wrapper.vm.hoursSelected).toBeNull()
    })

    it('offers the hours of the selected half of the day', () => {
        mountPicker({ hourFormat: '12', value: at(9, 30) })
        const getHours = () => wrapper.vm.hours.map(({ label, value }) => [label, value])
        expect(getHours()[0]).toEqual([1, 1])
        expect(getHours()[11]).toEqual([12, 0])
        wrapper.setProps({ value: at(21, 30) })
        expect(getHours()[0]).toEqual([1, 13])
        expect(getHours()[11]).toEqual([12, 12])
    })

    it('offers steps with the increment props', () => {
        mountPicker({
            enableSeconds: true,
            incrementHours: 6,
            incrementMinutes: 20,
            incrementSeconds: 30
        })
        expect([0, 1, 2].map(getEnabled)).toEqual([[0, 6, 12, 18], [0, 20, 40], [0, 30]])
    })

    it('disables the times outside min-time and max-time', () => {
        mountPicker({
            enableSeconds: true,
            incrementMinutes: 10,
            incrementSeconds: 10,
            minTime: at(9, 20, 30),
            maxTime: at(11, 40, 20),
            value: at(9, 20, 30)
        })
        expect(getEnabled(0)).toEqual([9, 10, 11])
        expect(getEnabled(1)).toEqual([20, 30, 40, 50])
        expect(getEnabled(2)).toEqual([30, 40, 50])

        wrapper.setProps({ value: at(11, 40, 0) })
        expect(getEnabled(1)).toEqual([0, 10, 20, 30, 40])
        expect(getEnabled(2)).toEqual([0, 10, 20])

        wrapper.setProps({ value: at(10, 20, 0) })
        expect(getEnabled(1)).toHaveLength(6)
        expect(getEnabled(2)).toHaveLength(6)
    })

    it('disables the unselectable-times', () => {
        mountPicker({
            incrementHours: 6,
            incrementMinutes: 30,
            // 12 has no minutes left
            unselectableTimes: [at(6, 30), at(12, 0), at(12, 30)]
        })
        expect(getEnabled(0)).toEqual([0, 6, 18])
        wrapper.setProps({ value: at(6, 0) })
        expect(getEnabled(1)).toEqual([0])
        wrapper.setProps({ value: at(0, 30) })
        expect(getEnabled(0)).toEqual([0, 18])
        expect(getEnabled(1)).toEqual([0, 30])
    })

    it('disables the seconds of unselectable-times with enable-seconds', () => {
        mountPicker({
            enableSeconds: true,
            incrementSeconds: 20,
            unselectableTimes: [at(6, 30, 20)],
            value: at(6, 30, 0)
        })
        expect(getEnabled(2)).toEqual([0, 40])
        expect(getEnabled(0)).toContain(6)
        wrapper.setProps({ value: at(6, 0, 20) })
        expect(getEnabled(1)).not.toContain(30)
    })

    describe('typing a time', () => {
        const type = (value) => {
            const input = wrapper.find('input')
            input.element.value = value
            input.trigger('change')
        }

        it.each([
            ['24', '14:30', [14, 30, 0]],
            ['24', '14:00', [14, 0, 0]],
            ['24', '00:15', [0, 15, 0]],
            ['24', '24:00', null],
            ['24', '12:60', null],
            ['24', 'abc', null],
            ['24', '', null],
            ['12', '2:30 PM', [14, 30, 0]],
            ['12', '2:30 pm', [14, 30, 0]],
            ['12', '2:00 PM', [14, 0, 0]],
            ['12', '9:15 AM', [9, 15, 0]],
            ['12', '12:00 AM', [0, 0, 0]],
            ['12', '12:00 PM', [12, 0, 0]],
            ['12', '12:30 AM', [0, 30, 0]],
            ['12', '10:59 PM', [22, 59, 0]],
            ['12', '2:00', [2, 0, 0]],
            ['12', '14:00', [14, 0, 0]],
            // Without hour-format, the locale decides
            [undefined, '2:00 PM', [14, 0, 0]],
            [undefined, '10:59 pm', [22, 59, 0]],
            [undefined, '12:00 AM', [0, 0, 0]],
            [undefined, '12:30 AM', [0, 30, 0]],
            [undefined, '12:30 PM', [12, 30, 0]],
            // Non-breaking space
            [undefined, '2:30\u202fPM', [14, 30, 0]],
            // With dots
            [undefined, '2:30 p.m.', [14, 30, 0]],
            [undefined, '2:30 P.M.', [14, 30, 0]],
            [undefined, '2:30 p. m.', [14, 30, 0]],
            [undefined, '2:30p.m', [14, 30, 0]],
            [undefined, '12:30 a.m.', [0, 30, 0]],
            ['12', '2:30 p.m.', [14, 30, 0]],
            ['12', '12:30 a.m.', [0, 30, 0]]
        ])('with hour-format %s reads "%s"', (hourFormat, text, expected) => {
            mountPicker({ hourFormat, editable: true, value: at(1, 1) })
            type(text)
            expect(getValue()).toEqual(expected)
        })

        it.each([
            ['es-MX', '2:30 pm', [14, 30, 0]],
            ['es-MX', '2:30 p.m.', [14, 30, 0]],
            ['es-MX', '12:30 am', [0, 30, 0]],
            // Shown as "μ.μ."
            ['el', '2:30 μμ', [14, 30, 0]]
        ])('reads AM and PM with or without dots in %s: %s', (locale, text, expected) => {
            mountPicker({ locale, hourFormat: undefined })
            expect(getTime(wrapper.vm.timeParser(text, wrapper.vm))).toEqual(expected)
        })

        it.each(['en-US', 'en-GB', 'de', 'fi', 'es-MX', 'ko', 'zh-TW'])('reads the times it shows in %s', (locale) => {
            [undefined, '12'].forEach((hourFormat) => {
                mountPicker({ locale, hourFormat })
                const { formatValue, timeParser } = wrapper.vm
                const hours = [0, 1, 11, 12, 13, 23]
                hours.forEach((hour) => [0, 1, 30, 59].forEach((minute) => {
                    const text = formatValue(at(hour, minute))
                    expect([text, getTime(timeParser(text, wrapper.vm))])
                        .toEqual([text, [hour, minute, 0]])
                }))
            })
        })

        it('reads the seconds with enable-seconds', () => {
            mountPicker({ editable: true, enableSeconds: true })
            type('14:30:15')
            expect(getValue()).toEqual([14, 30, 15])
        })

        it('uses time-parser and time-formatter', () => {
            mountPicker({
                editable: true,
                timeParser: (text) => at(parseInt(text, 10)),
                timeFormatter: (date) => `${date.getHours()} h`
            })
            type('7 h')
            expect(getValue()).toEqual([7, 0, 0])
            expect(wrapper.find('input').element.value).toBe('7 h')
        })
    })

    it('opens on focus with open-on-focus, and closes with Escape', () => {
        mountPicker({ openOnFocus: true })
        const { dropdown } = wrapper.vm.$refs
        wrapper.find('input').trigger('focus')
        expect(dropdown.isActive).toBe(true)
        document.dispatchEvent(new KeyboardEvent('keyup', { key: 'Escape' }))
        expect(dropdown.isActive).toBe(false)
        expect(wrapper.emitted().blur).toHaveLength(1)
    })
})
