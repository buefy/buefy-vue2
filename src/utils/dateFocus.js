// Ten years of days. Without a limit, the search would never end when nothing is selectable.
const MAX_STEPS = 3660

/**
 * Find the date that an arrow key moves to: `increment` days or months away, or the next
 * selectable one in that direction.
 *
 * @param {Date} from
 * @param {number} increment Negative to go back
 * @param {Object} options
 * @param {Function} options.add Returns a new date, the given number of days or months later
 * @param {Function} options.isSelectable
 * @param {Date} [options.minDate]
 * @param {Date} [options.maxDate]
 * @returns {Date|null} null if there is none
 */
export const findFocusableDate = (from, increment, { add, isSelectable, minDate, maxDate }) => {
    const step = Math.sign(increment)
    let date = add(from, increment)
    for (let i = 0; i < MAX_STEPS; i++) {
        if (isSelectable(date)) return date
        if (step < 0 ? minDate && date < minDate : maxDate && date > maxDate) return null
        date = add(date, step)
    }
    return null
}
