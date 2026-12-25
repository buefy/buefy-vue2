import { escapeRegExpChars } from './helpers'

// Spaces between and in the parts of a time may be non-breaking, depending on the browser
const normalizeSpaces = (text) => text.replace(/\s/g, ' ')

/**
 * Pattern for the fixed text between the parts of a formatted time. Not escaped on
 * purpose: where the separator is a dot, other separators are accepted too.
 */
export const getLiteralPattern = (text) => text.replace(/\s/g, '\\s?')

/**
 * Pattern for AM or PM, which may be missing. Must have a single capturing group,
 * because `matchWithGroups` counts them.
 */
export const getDayPeriodPattern = (dayPeriods) => {
    const patterns = dayPeriods.map((dayPeriod) =>
        escapeRegExpChars(normalizeSpaces(dayPeriod)).replace(/ /g, '\\s'))
    return `((?!=<dayPeriod>)(?:${patterns.join('|')})?)`
}

/**
 * Convert the hour of a 12-hour time. Other hours, and those without AM or PM, are kept.
 */
export const to24Hours = (hour, dayPeriod, pmStrings) => {
    if (!dayPeriod) return hour
    const normalize = (text) => normalizeSpaces(text).toLowerCase()
    const isPm = pmStrings.some((pmString) => normalize(pmString) === normalize(dayPeriod))
    if (hour === 12) return isPm ? 12 : 0
    return isPm && hour < 12 ? hour + 12 : hour
}
