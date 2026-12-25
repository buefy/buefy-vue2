const INVALID_DATE = NaN

/**
 * Create a date at the given time of the day.
 *
 * @param {number|string} year With four digits
 * @param {number|string} month From 1 to 12
 * @param {number|string} day
 * @param {...number|string} time Hours, minutes, seconds
 * @returns {Date|null} null if the day does not exist, e.g. February 30, for which `Date`
 *     would continue in the next month
 */
export const createExistingDate = (year, month, day, ...time) => {
    const date = new Date(year, month - 1, day, ...time)
    // Compared without the time, which may move an hour when the clocks change
    return date.getFullYear() === Number(year) &&
        date.getMonth() === month - 1 &&
        date.getDate() === Number(day)
        ? date : null
}

/**
 * `Date.parse` for typed text. Unlike the original, it does not move days that do not exist to
 * the next month, and reads a date without a time, e.g. "2020-04-05", in the local time zone.
 *
 * @param {string} text
 * @returns {Date} May be an invalid date
 */
export const parseDateText = (text) => {
    const iso = text.match(/^\s*(\d{4})-(\d{1,2})-(\d{1,2})(?!\d)(.*)$/)
    if (iso) {
        const [, year, month, day, rest] = iso
        const date = createExistingDate(year, month, day)
        if (!date) return new Date(INVALID_DATE)
        return rest.trim() ? new Date(Date.parse(text)) : date
    }

    const date = new Date(Date.parse(text))
    // With a time zone, e.g. "23:30 GMT", the local date may correctly be in the next month
    if (/:\d{2}.*(?:Z|GMT|UTC|[+-]\d{2}:?\d{2})/i.test(text)) return date
    // All months have 28 days, so with that day the text is in the month that was meant
    const sameMonth = text.replace(/(^|\D)(?:29|30|31)(?!\d)/g, (match, before) => `${before}28`)
    return new Date(Date.parse(sameMonth)).getMonth() === date.getMonth()
        ? date : new Date(INVALID_DATE)
}
