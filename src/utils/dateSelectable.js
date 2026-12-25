export const isSameMonth = (a, b) => a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth()

export const isSameDay = (a, b) => isSameMonth(a, b) && a.getDate() === b.getDate()

/**
 * Check a day, or the first day of a month, against the limits of the Datepicker.
 * The `selectableDates` take precedence over all others.
 *
 * @param {Date} date At midnight
 * @param {Object} limits The Datepicker, or a component with the same props
 * @param {Function} isSame How to compare with the dates in lists: `isSameDay` or `isSameMonth`
 * @param {boolean} isShown False for a date outside of the shown month or year, which can only
 *     be selected if it is one of the `selectableDates`
 * @returns {boolean}
 */
export const isDateSelectable = (date, limits, isSame, isShown = true) => {
    const {
        minDate, maxDate, selectableDates, unselectableDates, unselectableDaysOfWeek
    } = limits

    if (typeof selectableDates === 'function') return !!selectableDates(date)
    if (selectableDates && selectableDates.length) {
        return selectableDates.some((selectable) => isSame(date, selectable))
    }

    if (!isShown) return false
    if (minDate && date < minDate) return false
    if (maxDate && date > maxDate) return false
    if (typeof unselectableDates === 'function') {
        if (unselectableDates(date)) return false
    } else if (unselectableDates &&
        unselectableDates.some((unselectable) => isSame(date, unselectable))) {
        return false
    }
    return !unselectableDaysOfWeek || unselectableDaysOfWeek.indexOf(date.getDay()) < 0
}
