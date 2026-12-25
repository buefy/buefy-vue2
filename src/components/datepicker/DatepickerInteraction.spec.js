import { mount } from '@vue/test-utils'
import { isMobile } from '@utils/helpers'
import BDatepicker from '@components/datepicker/Datepicker'

const APRIL = 3
const day = (date, month = APRIL, year = 2020) => new Date(year, month, date)

describe('Datepicker interaction', () => {
    let wrapper

    const mountPicker = (propsData) => {
        wrapper = mount(BDatepicker, {
            propsData: {
                inline: true,
                locale: 'en-US',
                dateCreator: () => day(15),
                mobileNative: false,
                ...propsData
            },
            attachToDocument: true,
            // The synchronous mode leaves nested components stale
            sync: false
        })
        wrapper.vm.$on('input', (value) => wrapper.setProps({ value }))
    }
    // Focus moves in the next tick, and again when the month has changed
    const settle = async () => {
        await wrapper.vm.$nextTick()
        await wrapper.vm.$nextTick()
    }
    const getCells = () => wrapper.findAll('.datepicker-body .datepicker-cell:not(.is-week-number)')
        .wrappers.filter((cell) => !cell.classes('is-nearby'))
    const getCell = (text) => getCells().find((cell) =>
        cell.text().split(/\s/)[0] === String(text) && !cell.classes('is-invisible'))
    const getTabStop = () => wrapper.find('.datepicker-body a[role="button"]:not([tabindex="-1"])')
    const getTexts = (className) => getCells()
        .filter((cell) => cell.classes(className) && !cell.classes('is-invisible'))
        .map((cell) => cell.text().trim())
    const getLast = (name) => {
        const events = wrapper.emitted()[name]
        return events && events[events.length - 1][0]
    }
    const press = async (key) => {
        const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
        document.activeElement.dispatchEvent(event)
        await settle()
        return event
    }
    const getFocused = () => document.activeElement.textContent.trim()
    const getShown = () => wrapper.findAll('.datepicker-header select').wrappers
        .map(({ element }) => Number(element.value))

    afterEach(() => {
        wrapper.destroy()
        jest.restoreAllMocks()
    })

    describe('days', () => {
        it('selects a day with a click', async () => {
            mountPicker()
            getCell(9).trigger('click')
            await settle()

            expect(getLast('input')).toEqual(day(9))
            expect(getTexts('is-selected')).toEqual(['9'])
        })

        it.each([
            ['ArrowLeft', '14', [3, 2020]],
            ['ArrowRight', '16', [3, 2020]],
            ['ArrowUp', '8', [3, 2020]],
            ['ArrowDown', '22', [3, 2020]]
        ])('moves the focus with %s', async (key, expected, shown) => {
            mountPicker({ value: day(15) })
            getCell(15).element.focus()
            const event = await press(key)

            expect(getFocused()).toBe(expected)
            expect(getShown()).toEqual(shown)
            // Or the page would scroll
            expect(event.defaultPrevented).toBe(true)
        })

        it('moves to the next and previous month with the arrow keys', async () => {
            mountPicker({ value: day(30), nearbySelectableMonthDays: true })
            getCell(30).element.focus()
            await press('ArrowRight')
            expect([getFocused(), getShown()]).toEqual(['1', [4, 2020]])
            expect(getLast('change-month')).toBe(4)

            await press('ArrowUp')
            expect([getFocused(), getShown()]).toEqual(['24', [3, 2020]])
        })

        it.each([
            // The days of other months are visible, but cannot be selected by default
            ['ArrowRight', 30, '1', [4, 2020]],
            ['ArrowDown', 28, '5', [4, 2020]],
            ['ArrowLeft', 1, '31', [2, 2020]],
            ['ArrowUp', 3, '27', [2, 2020]]
        ])('moves to the nearest month with %s on day %s', async (key, date, expected, shown) => {
            mountPicker({ value: day(date) })
            getTabStop().element.focus()
            await press(key)

            expect([getFocused(), getShown()]).toEqual([expected, shown])
        })

        it.each([
            ['ArrowLeft', 1, { minDate: day(1) }],
            ['ArrowUp', 3, { minDate: day(1) }],
            ['ArrowRight', 30, { maxDate: day(30) }],
            ['ArrowDown', 28, { maxDate: day(30) }],
            // Searched forever
            ['ArrowRight', 4, { selectableDates: [day(3), day(4)] }]
        ])('keeps the focus with %s on day %s if no day follows', async (key, date, props) => {
            mountPicker({ value: day(date), ...props })
            getTabStop().element.focus()
            await press(key)

            expect([getFocused(), getShown()]).toEqual([String(date), [3, 2020]])
            expect(document.activeElement.tabIndex).toBe(0)
        })

        it('moves to the same day of another month', async () => {
            mountPicker({ value: day(1), selectableDates: [day(1), day(1, 4)] })
            getCell(1).element.focus()
            await press('ArrowRight')

            expect(getShown()).toEqual([4, 2020])
            expect(document.activeElement).toBe(getTabStop().element)
        })

        it('skips days that cannot be selected', async () => {
            mountPicker({ value: day(17), unselectableDaysOfWeek: [0, 6] })
            // From Friday to Monday
            getCell(17).element.focus()
            await press('ArrowRight')
            expect(getFocused()).toBe('20')

            await press('ArrowLeft')
            expect(getFocused()).toBe('17')
        })

        it.each(['Enter', ' '])('selects the focused day with "%s"', async (key) => {
            mountPicker({ value: day(15) })
            getCell(15).element.focus()
            await press('ArrowRight')
            await press(key)

            expect(getLast('input')).toEqual(day(16))
        })

        it('lets Tab leave the days', async () => {
            mountPicker({ value: day(15), trapFocus: false })
            getCell(15).element.focus()

            expect((await press('Tab')).defaultPrevented).toBe(false)
        })

        it('has the first selectable day in the Tab order if the focused one is not', async () => {
            mountPicker({ focusedDate: day(3), minDate: day(10) })
            await settle()

            const tabbable = getCells().filter(({ element }) => element.tabIndex === 0)
            expect(tabbable.map((cell) => cell.text())).toEqual(['10'])
        })

        it('does not select days outside of the limits', async () => {
            mountPicker({ minDate: day(10), maxDate: day(20) })
            expect(getTexts('is-selectable')).toHaveLength(11)

            getCell(9).trigger('click')
            await settle()
            getCell(21).trigger('click')
            await settle()
            expect(getLast('input')).toBeUndefined()
        })

        it.each([
            ['a list of selectable dates', { selectableDates: [day(3), day(4)] }, ['3', '4']],
            ['a function for selectable dates', {
                selectableDates: (date) => date.getMonth() === APRIL && date.getDate() % 10 === 0
            }, ['10', '20', '30']],
            ['a list of unselectable dates', {
                minDate: day(1), maxDate: day(5), unselectableDates: [day(2), day(3)]
            }, ['1', '4', '5']],
            ['a function for unselectable dates', {
                minDate: day(1), maxDate: day(5), unselectableDates: (date) => date.getDate() < 5
            }, ['5']]
        ])('takes %s', async (name, props, expected) => {
            mountPicker(props)
            expect(getTexts('is-selectable')).toEqual(expected)
        })

        it('starts the week with the chosen day', async () => {
            mountPicker({ firstDayOfWeek: 1, dayNames: ['Su', 'M', 'Tu', 'W', 'Th', 'F', 'S'] })

            const names = wrapper.findAll('.datepicker-table .datepicker-header span').wrappers
            expect(names.map((name) => name.text())).toEqual(['M', 'Tu', 'W', 'Th', 'F', 'S', 'Su'])
            // April 1, 2020 was a Wednesday
            expect(getCells().findIndex((cell) => cell.element === getCell(1).element)).toBe(2)
        })

        it('shows events on their day', async () => {
            mountPicker({ events: [day(6), { date: day(6), type: 'is-danger' }, day(7, APRIL + 1)] })

            const events = wrapper.findAll('.event').wrappers
            expect(events.map((event) => event.classes())).toEqual([
                ['event', 'is-primary'],
                ['event', 'is-danger']
            ])
            expect(getCell(6).classes()).toContain('has-event')
        })

        it('reports clicks on a week number', async () => {
            mountPicker({
                showWeekNumber: true,
                weekNumberClickable: true,
                firstDayOfWeek: 1,
                focusedDate: day(1, 0, 2021)
            })
            const numbers = wrapper.findAll('.is-week-number')
            expect(numbers.wrappers.slice(0, 3).map((number) => number.text())).toEqual(['53', '1', '2'])

            numbers.at(0).trigger('click')
            await settle()
            numbers.at(1).trigger('click')
            await settle()
            expect(wrapper.emitted()['week-number-click']).toEqual([[53, 2020], [1, 2021]])
        })
    })

    describe('range', () => {
        it('is selected with two clicks, in either order', async () => {
            mountPicker({ range: true })
            getCell(20).trigger('click')
            await settle()
            expect(getLast('range-start')).toEqual(day(20))
            expect(getLast('input')).toBeUndefined()

            getCell(17).trigger('click')
            await settle()
            expect(getLast('range-end')).toEqual(day(17))
            expect(getLast('input')).toEqual([day(17), day(20)])
            expect(getTexts('is-selected')).toEqual(['17', '18', '19', '20'])

            // The next click starts over
            getCell(5).trigger('click')
            await settle()
            getCell(6).trigger('click')
            await settle()
            expect(getLast('input')).toEqual([day(5), day(6)])
        })

        it('shows the days up to the hovered or focused one', async () => {
            mountPicker({ range: true, focusedDate: day(10) })
            getCell(10).trigger('click')
            await settle()
            getCell(12).trigger('mouseenter')
            await settle()
            expect(getTexts('is-within-hovered-range')).toEqual(['10', '11', '12'])

            getCell(10).element.focus()
            await press('ArrowRight')
            expect(getTexts('is-within-hovered-range')).toEqual(['10', '11'])
        })
    })

    it('adds and removes days with multiple, without closing', async () => {
        mountPicker({ multiple: true })
        getCell(20).trigger('click')
        await settle()
        getCell(10).trigger('click')
        await settle()
        expect(getLast('input')).toEqual([day(20), day(10)])
        expect(getTexts('is-selected')).toEqual(['10', '20'])

        getCell(20).trigger('click')
        await settle()
        expect(getLast('input')).toEqual([day(10)])
    })

    describe('months', () => {
        const mountMonths = (propsData) => mountPicker({ type: 'month', ...propsData })

        it('selects a month with a click', async () => {
            mountMonths()
            getCell('June').trigger('click')
            await settle()

            expect(getLast('input')).toEqual(day(1, 5))
            expect(getTexts('is-selected')).toEqual(['June'])
        })

        it.each([
            ['ArrowLeft', 'March'],
            ['ArrowRight', 'May'],
            ['ArrowUp', 'January'],
            ['ArrowDown', 'July']
        ])('moves the focus with %s', async (key, expected) => {
            mountMonths({ value: day(1) })
            getCell('April').element.focus()
            await press(key)

            expect(getFocused()).toBe(expected)
        })

        it('moves to the next year with the arrow keys', async () => {
            mountMonths({ value: day(1, 11) })
            getCell('December').element.focus()
            await press('ArrowRight')

            expect([getFocused(), getShown()]).toEqual(['January', [2021]])
            expect(getLast('change-year')).toBe(2021)
        })

        it('keeps the focus if no month follows', async () => {
            mountMonths({ value: day(1), minDate: day(1) })
            getCell('April').element.focus()
            await press('ArrowLeft')

            expect(getFocused()).toBe('April')
            expect(document.activeElement.tabIndex).toBe(0)
        })

        it('skips months that cannot be selected', async () => {
            mountMonths({ value: day(1), selectableDates: [day(1), day(1, 8)] })
            getCell('April').element.focus()
            await press('ArrowRight')

            expect(getFocused()).toBe('September')
        })

        it.each(['Enter', ' '])('selects the focused month with "%s"', async (key) => {
            mountMonths({ value: day(1) })
            getCell('April').element.focus()
            await press('ArrowRight')
            await press(key)

            expect(getLast('input')).toEqual(day(1, 4))
        })

        it('selects a range with two clicks, in either order', async () => {
            mountMonths({ range: true })
            getCell('June').trigger('click')
            await settle()
            getCell('May').trigger('mouseenter')
            await settle()
            expect(getTexts('is-within-hovered-range')).toEqual(['May', 'June'])

            getCell('April').trigger('click')
            await settle()
            expect(getLast('range-start')).toEqual(day(1, 5))
            expect(getLast('range-end')).toEqual(day(1))
            expect(getLast('input')).toEqual([day(1), day(1, 5)])
            expect(getTexts('is-selected')).toEqual(['April', 'May', 'June'])
        })

        it('does not select months outside of the limits', async () => {
            mountMonths({ minDate: day(1), maxDate: day(1, 5) })
            expect(getTexts('is-selectable')).toEqual(['April', 'May', 'June'])

            getCell('March').trigger('click')
            await settle()
            expect(getLast('input')).toBeUndefined()
        })

        it('has buttons for the previous and next year within the limits', async () => {
            mountMonths({ minDate: day(1, 0, 2019), maxDate: day(1, 0, 2021) })
            const isShown = (name) => wrapper.find(`.pagination-${name}`).element.style.display !== 'none'
            expect([isShown('previous'), isShown('next')]).toEqual([true, true])

            wrapper.find('.pagination-next').trigger('click')
            await settle()
            expect(getShown()).toEqual([2021])
            expect([isShown('previous'), isShown('next')]).toEqual([true, false])
        })
    })

    describe('header', () => {
        it('changes the month and year with the buttons', async () => {
            mountPicker({ focusedDate: day(1, 11) })
            wrapper.find('.pagination-next').trigger('click')
            await settle()
            expect(getShown()).toEqual([0, 2021])
            expect([getLast('change-month'), getLast('change-year')]).toEqual([0, 2021])

            wrapper.find('.pagination-previous').trigger('keydown.enter')
            await settle()
            expect(getShown()).toEqual([11, 2020])
        })

        it('changes the month and year with the lists', async () => {
            mountPicker()
            const lists = wrapper.findAll('.datepicker-header select')
            lists.at(0).findAll('option').at(1).setSelected()
            await settle()
            expect(getLast('change-month')).toBe(1)
            // 2020 is a leap year
            expect(getTexts('is-selectable')).toHaveLength(29)
        })

        it('hides the buttons at the limits', async () => {
            mountPicker({ minDate: day(1), maxDate: day(30) })
            const buttons = ['previous', 'next'].map((name) => wrapper.find(`.pagination-${name}`))
            expect(buttons.map(({ element }) => element.style.display)).toEqual(['none', 'none'])
        })
    })

    describe('dropdown', () => {
        const isOpen = () => wrapper.vm.$refs.dropdown.isActive
        const open = async () => {
            wrapper.vm.toggle()
            await settle()
            expect(isOpen()).toBe(true)
        }

        beforeEach(() => mountPicker({ inline: false, editable: true, value: day(15) }))

        it('closes after a day is selected', async () => {
            await open()
            getCell(9).trigger('click')
            await settle()

            expect(isOpen()).toBe(false)
            expect(wrapper.emitted()['active-change']).toEqual([[true], [false]])
            expect(wrapper.emitted().blur).toHaveLength(1)
        })

        it('stays open after a selection without close-on-click', async () => {
            wrapper.setProps({ closeOnClick: false })
            await settle()
            await open()
            getCell(9).trigger('click')
            await settle()

            expect(isOpen()).toBe(true)
        })

        it.each(['Escape', 'Esc'])('closes with %s', async (key) => {
            await open()
            document.dispatchEvent(new KeyboardEvent('keyup', { key }))
            await settle()

            expect(isOpen()).toBe(false)
        })

        it('opens with Enter in the input, and stays open when the input is clicked', async () => {
            wrapper.find('input').trigger('keyup.enter')
            await settle()

            expect(isOpen()).toBe(true)

            wrapper.find('input').trigger('click')
            await settle()

            expect(isOpen()).toBe(true)
        })

        it('opens on focus only with open-on-focus', async () => {
            wrapper.find('input').trigger('focus')
            await settle()

            expect(isOpen()).toBe(false)

            wrapper.setProps({ openOnFocus: true })
            await settle()
            wrapper.find('input').trigger('focus')
            await settle()

            expect(isOpen()).toBe(true)
        })
    })

    describe('typing a date', () => {
        const type = async (text) => {
            wrapper.find('input').element.value = text
            wrapper.find('input').trigger('change')
            await settle()
        }

        it.each([
            ['en-US', undefined, '4/9/2020', day(9)],
            // Day first
            ['en-GB', undefined, '09/04/2020', day(9)],
            ['de', undefined, '9.4.2020', day(9)],
            ['en-US', 'month', '5/2020', day(1, 4)]
        ])('reads %s dates (type %s): %s', async (locale, dateType, text, expected) => {
            mountPicker({ inline: false, editable: true, locale, type: dateType })
            await type(text)

            const value = getLast('input')
            expect([value.getFullYear(), value.getMonth(), value.getDate()])
                .toEqual([expected.getFullYear(), expected.getMonth(), expected.getDate()])
        })

        it('empties the input when the text is no date', async () => {
            mountPicker({ inline: false, editable: true, value: day(9) })
            await type('no date')

            expect(getLast('input')).toBeNull()
            expect(wrapper.find('input').element.value).toBe('')
        })
    })

    describe('native picker', () => {
        beforeEach(() => {
            jest.spyOn(isMobile, 'any').mockImplementation(() => true)
        })

        it.each([
            [undefined, 'date', '2020-04-09', '2020-04-01'],
            ['month', 'month', '2020-04', '2020-04']
        ])('is used on mobile (type %s)', async (type, inputType, value, min) => {
            mountPicker({ inline: false, mobileNative: true, value: day(9), minDate: day(1), type })
            const { element } = wrapper.find('input')

            expect(wrapper.find('.dropdown').exists()).toBe(false)
            expect([element.type, element.getAttribute('value') || element.value, element.min])
                .toEqual([inputType, value, min])
        })

        it('is focused by toggle()', async () => {
            mountPicker({ inline: false, mobileNative: true })
            wrapper.vm.toggle()

            expect(document.activeElement).toBe(wrapper.find('input').element)
        })
    })
})
