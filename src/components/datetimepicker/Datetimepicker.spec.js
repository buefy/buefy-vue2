import { shallowMount, mount } from '@vue/test-utils'
import Datetimepicker from '@components/datetimepicker/Datetimepicker'

let wrapper

describe('Datetimepicker', () => {
    beforeEach(() => {
        wrapper = shallowMount(Datetimepicker, {
            propsData: {
                locale: 'en-US'
            }
        })
    })

    it('is called', () => {
        expect(wrapper.name()).toBe('BDatetimepicker')
        expect(wrapper.isVueInstance()).toBeTruthy()
    })

    it('react accordingly when setting a new value', async () => {
        const date = new Date()
        wrapper.setProps({ value: date })
        await wrapper.vm.$nextTick()

        expect(wrapper.vm.newValue).toEqual(date)
    })

    it('react accordingly when setting computedValue', async () => {
        const date = new Date()
        wrapper.vm.computedValue = date
        const valueEmitted = wrapper.emitted()['input'][0]
        expect(valueEmitted).toContainEqual(date)
    })

    it('react accordingly when handling native picker', () => {
        const date = new Date(2020, 0, 1, 12, 30, 0)
        wrapper.vm.onChangeNativePicker({ target: { value: '2020-01-01T12:30' } })
        expect(wrapper.emitted()['input']).toEqual([[date]])
    })

    it('react accordingly when handling native picker clear', () => {
        wrapper.vm.onChangeNativePicker({ target: { value: '' } })
        expect(wrapper.emitted()['input']).toEqual([[null]])
    })

    it('react accordingly when setting minDateTime prop and computedValue', () => {
        const min = new Date(2019, 9, 20, 8, 0, 0, 0)
        const date = new Date(2019, 9, 18, 0, 0, 0, 0)
        wrapper.setProps({
            minDatetime: min
        })
        wrapper.vm.computedValue = date
        const valueEmitted = wrapper.emitted()['input'][0]
        expect(valueEmitted).toContainEqual(min)
    })

    it('react accordingly when setting maxDateTime prop and computedValue', () => {
        const max = new Date(2019, 9, 18, 0, 0, 0, 0)
        const date = new Date(2019, 9, 20, 8, 0, 0, 0)
        wrapper.setProps({
            maxDatetime: max
        })
        wrapper.vm.computedValue = date
        const valueEmitted = wrapper.emitted()['input'][0]
        expect(valueEmitted).toContainEqual(max)
    })

    it('should format date time', () => {
        const datetimeToFormat = new Date(2019, 9, 1, 8, 30, 0, 0)
        wrapper = mount(Datetimepicker, {
            propsData: {
                locale: 'en-US', // makes outputs predictable
                value: datetimeToFormat
            },
            stubs: {
                transition: false
            }
        })
        const datepicker = wrapper.find({ ref: 'datepicker' })

        expect(datepicker.vm.formattedValue).toEqual('10/1/2019, 8:30 AM')

        wrapper.setProps({
            datetimeFormatter: (date) => `${date.getFullYear()}`
        })
        expect(datepicker.vm.formattedValue).toEqual('2019')
    })

    it('should format date time with seconds', () => {
        wrapper = mount(Datetimepicker, {
            propsData: {
                locale: 'en-US', // makes outputs predictable
                timepicker: {
                    enableSeconds: true
                }
            },
            stubs: {
                transition: false
            }
        })
        const datetimeToFormat = new Date(2019, 9, 1, 8, 30, 0, 0)
        const formattedDatetime = wrapper.vm.defaultDatetimeFormatter(datetimeToFormat)
        expect(formattedDatetime).toEqual('10/1/2019, 8:30:00 AM')
    })

    it('should format date time according init value', async () => {
        const date = new Date(2019, 9, 1, 8, 30, 0, 0)
        wrapper = mount(Datetimepicker, {
            propsData: {
                locale: 'en-US', // makes outputs predictable
                value: date
            },
            stubs: {
                transition: false
            },
            sync: false
        })
        await wrapper.vm.$nextTick()
        expect(wrapper.find('input').element.value).toEqual('10/1/2019, 8:30 AM')
    })

    it('should parse date time', async () => {
        wrapper = mount(Datetimepicker, {
            propsData: {
                locale: 'en-US' // makes outputs predictable
            },
            stubs: {
                transition: false
            }
        })
        const datepicker = wrapper.find({ ref: 'datepicker' })

        let expectedDatetime = new Date(2019, 9, 1, 9, 30, 0, 0)
        datepicker.vm.onChange('2019-10-1 09:30')
        expect(wrapper.vm.computedValue).toEqual(expectedDatetime)

        expectedDatetime = new Date(2019, 9, 1, 9, 30, 0, 0)
        wrapper.setProps({
            datetimeParser: () => expectedDatetime
        })
        datepicker.vm.onChange('Whatever!')
        expect(datepicker.vm.computedValue).toEqual(expectedDatetime)
    })

    it.each([
        ['en-US', '1/15/2020, 2:30 PM', [2020, 0, 15, 14, 30]],
        ['en-US', '1/15/2020 2:30 pm', [2020, 0, 15, 14, 30]],
        ['en-US', '1/15/2020, 2:30 p.m.', [2020, 0, 15, 14, 30]],
        ['en-US', '1/15/2020, 12:30 a.m.', [2020, 0, 15, 0, 30]],
        ['en-US', '1/15/2020, 12:30 AM', [2020, 0, 15, 0, 30]],
        ['en-US', '1/15/2020, 12:30 PM', [2020, 0, 15, 12, 30]],
        ['en-US', '1/15/2020, 14:30', [2020, 0, 15, 14, 30]],
        ['de', '5.1.2020, 14:30', [2020, 0, 5, 14, 30]],
        // Day first, also with the separators of another language
        ['de', '5/1/2020, 14:30', [2020, 0, 5, 14, 30]]
    ])('reads a time typed in %s: %s', (locale, text, expected) => {
        wrapper = mount(Datetimepicker, { propsData: { locale } })
        wrapper.find({ ref: 'datepicker' }).vm.onChange(text)
        expect(wrapper.vm.computedValue).toEqual(new Date(...expected))
    })

    it.each(['2/31/2020, 10:00 AM', '2020-02-30 10:00'])('clears a date that does not exist: %s', (text) => {
        wrapper = mount(Datetimepicker, {
            propsData: { locale: 'en-US', value: new Date(2020, 0, 15) }
        })
        wrapper.find({ ref: 'datepicker' }).vm.onChange(text)
        expect(wrapper.vm.computedValue).toBeNull()
    })

    it('clears a typed date that the datepicker options exclude', () => {
        wrapper = mount(Datetimepicker, {
            propsData: {
                locale: 'en-US',
                value: new Date(2020, 0, 15),
                datepicker: { unselectableDaysOfWeek: [0] }
            }
        })
        wrapper.find({ ref: 'datepicker' }).vm.onChange('4/5/2020, 10:00 AM')
        expect(wrapper.vm.computedValue).toBeNull()
    })

    it('limits a typed date with a time zone offset', () => {
        const minDatetime = new Date(2020, 3, 10, 9)
        wrapper = mount(Datetimepicker, {
            propsData: { locale: 'en-US', minDatetime, tzOffset: 120 }
        })
        wrapper.find({ ref: 'datepicker' }).vm.onChange('4/5/2020, 10:00 AM')
        expect(wrapper.emitted().input[0][0]).toEqual(minDatetime)
    })

    it('moves a typed date to the nearest limit', () => {
        const minDatetime = new Date(2020, 3, 10, 9)
        const maxDatetime = new Date(2020, 3, 20, 17)
        wrapper = mount(Datetimepicker, {
            propsData: { locale: 'en-US', minDatetime, maxDatetime }
        })
        const datepicker = wrapper.find({ ref: 'datepicker' })
        datepicker.vm.onChange('4/5/2020, 10:00 AM')
        expect(wrapper.vm.computedValue).toEqual(minDatetime)
        datepicker.vm.onChange('4/25/2020, 10:00 AM')
        expect(wrapper.vm.computedValue).toEqual(maxDatetime)
    })

    it.each(['en-US', 'de', 'es-MX', 'ko', 'zh-TW'])('reads the times it shows in %s', (locale) => {
        wrapper = mount(Datetimepicker, { propsData: { locale } });
        [0, 9, 12, 21].forEach((hour) => {
            const date = new Date(2020, 0, 15, hour, 5)
            const text = wrapper.vm.defaultDatetimeFormatter(date)
            expect(wrapper.vm.defaultDatetimeParser(text)).toEqual(date)
        })
    })
})
