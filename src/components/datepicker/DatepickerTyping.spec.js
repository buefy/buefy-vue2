import { mount } from '@vue/test-utils'
import BDatepicker from '@components/datepicker/Datepicker'

const day = (month, date, year = 2020) => new Date(year, month - 1, date)

describe('Datepicker typing', () => {
    let wrapper

    const type = async (text, propsData) => {
        wrapper = mount(BDatepicker, {
            propsData: {
                locale: 'en-US',
                editable: true,
                mobileNative: false,
                dateCreator: () => day(1, 15),
                ...propsData
            },
            // The synchronous mode leaves nested components stale
            sync: false
        })
        wrapper.vm.$on('input', (value) => wrapper.setProps({ value }))
        const input = wrapper.find('input')
        input.element.value = text
        input.trigger('input')
        input.trigger('change')
        await wrapper.vm.$nextTick()
        await wrapper.vm.$nextTick()
    }
    const getValue = () => {
        const events = wrapper.emitted().input
        return events[events.length - 1][0]
    }
    const getDays = () => [].concat(getValue()).map((date) => date.toDateString())
    const toDays = (dates) => dates.map((date) => date.toDateString())
    const getText = () => wrapper.find('input').element.value
    const expectCleared = () => {
        expect(getValue()).toBeNull()
        expect(getText()).toBe('')
    }

    afterEach(() => {
        wrapper.destroy()
    })

    it.each([
        ['en-US', '4/5/2020'],
        ['en-US', '4/5/20'],
        ['en-US', 'April 5, 2020'],
        ['en-US', '2020-04-05'],
        ['en-GB', '05/04/2020'],
        ['de', '5.4.2020'],
        ['de', '2020-04-05']
    ])('reads a date typed in %s: %s', async (locale, text) => {
        await type(text, { locale })
        expect(getDays()).toEqual(toDays([day(4, 5)]))
    })

    it('reads the last day of a month', async () => {
        await type('2/29/2020')
        expect(getDays()).toEqual(toDays([day(2, 29)]))
        wrapper.destroy()
        await type('Mar 31, 2020')
        expect(getDays()).toEqual(toDays([day(3, 31)]))
    })

    it.each([
        ['en-US', '2/31/2020'],
        ['en-US', '2/29/2021'],
        ['en-US', '0/5/2020'],
        ['en-US', '4/0/2020'],
        ['en-US', 'Feb 30 2020'],
        ['en-US', '2020-02-30'],
        // Not a date in this language, but in the fallback
        ['en-GB', '2/30/2020']
    ])('clears a date that does not exist in %s: %s', async (locale, text) => {
        await type(text, { locale })
        expectCleared()
    })

    it.each([
        ['min-date', { minDate: day(4, 6) }],
        ['max-date', { maxDate: day(4, 4) }],
        ['unselectable-dates', { unselectableDates: [day(4, 5)] }],
        ['an unselectable-dates function', { unselectableDates: () => true }],
        ['unselectable-days-of-week', { unselectableDaysOfWeek: [0] }],
        ['selectable-dates', { selectableDates: [day(4, 6)] }]
    ])('clears a date that cannot be selected because of %s', async (name, props) => {
        await type('4/5/2020', props)
        expectCleared()
    })

    it('accepts the limits themselves', async () => {
        await type('4/5/2020', { minDate: day(4, 5), maxDate: day(4, 5) })
        expect(getDays()).toEqual(toDays([day(4, 5)]))
    })

    it('applies the limits to a custom parser', async () => {
        await type('Easter', { dateParser: () => day(4, 12), minDate: day(5, 1) })
        expectCleared()
    })

    describe('range', () => {
        it('reads both dates and shows the first', async () => {
            await type('4/5/2020 - 5/9/2020', { range: true })
            expect(getDays()).toEqual(toDays([day(4, 5), day(5, 9)]))
            expect(getText()).toBe('4/5/2020 - 5/9/2020')
            expect(wrapper.vm.focusedDateData).toEqual({ day: 5, month: 3, year: 2020 })
        })

        it('sorts the dates', async () => {
            await type('5/9/2020 - 4/5/2020', { range: true })
            expect(getDays()).toEqual(toDays([day(4, 5), day(5, 9)]))
        })

        it('reads dates that contain dashes', async () => {
            await type('5-4-2020 - 9-5-2020', { range: true, locale: 'nl' })
            expect(getDays()).toEqual(toDays([day(4, 5), day(5, 9)]))
        })

        it.each([
            '4/5/2020',
            '4/5/2020 - 2/31/2020',
            '4/5/2020 - 4/6/2020 - 4/7/2020',
            '4/5/2020 - 4/6/2020; 4/7/2020'
        ])('clears an incomplete or wrong range: %s', async (text) => {
            await type(text, { range: true })
            expectCleared()
        })

        it('clears a range that ends after max-date', async () => {
            await type('4/5/2020 - 5/9/2020', { range: true, maxDate: day(5, 8) })
            expectCleared()
        })
    })

    describe('multiple', () => {
        it('reads all dates', async () => {
            await type('4/5/2020, 4/9/2020, 5/1/2020', { multiple: true })
            expect(getDays()).toEqual(toDays([day(4, 5), day(4, 9), day(5, 1)]))
        })

        it('reads the dates of a custom parser', async () => {
            const dates = [day(4, 5), day(4, 9), day(5, 1)]
            await type('Holidays', { multiple: true, dateParser: () => dates })
            expect(getValue()).toEqual(dates)
        })

        it('reads a single date as a list', async () => {
            await type('4/5/2020', { multiple: true })
            expect(getValue()).toHaveLength(1)
        })

        it.each(['4/5/2020, 2/31/2020', '4/5/2020; 4/6/2020', 'April 5, 2020', ''])('clears "%s"', async (text) => {
            await type(text, { multiple: true })
            expectCleared()
        })
    })

    describe('months', () => {
        it.each([
            ['en-US', '4/2020'],
            ['en-US', '2020/04'],
            ['fr-CA', '04/2020']
        ])('reads a month typed in %s: %s', async (locale, text) => {
            await type(text, { locale, type: 'month' })
            expect(getDays()).toEqual(toDays([day(4, 1)]))
        })

        it.each(['0/2020', '13/2020', '04/20', 'April'])('clears "%s"', async (text) => {
            await type(text, { type: 'month' })
            expectCleared()
        })

        it('clears a month before min-date', async () => {
            await type('4/2020', { type: 'month', minDate: day(5, 1) })
            expectCleared()
        })
    })
})
