import { escapeRegExpChars } from './helpers'

// AM and PM are written with or without dots and spaces: "PM", "p.m.", "p. m."
const getDayPeriodLetters = (text) => text.replace(/[.\s]/g, '').toLowerCase()

/**
 * Pattern for the fixed text between the parts of a formatted time. Its spaces may be
 * non-breaking, depending on the browser. Not escaped on purpose: where the separator is
 * a dot, other separators are accepted too.
 */
export const getLiteralPattern = (text) => text.replace(/\s/g, '\\s?')

/**
 * Pattern for AM or PM, which may be missing. Must have a single capturing group,
 * because `matchWithGroups` counts them.
 */
export const getDayPeriodPattern = (dayPeriods) => {
    const patterns = dayPeriods.map((dayPeriod) => getDayPeriodLetters(dayPeriod)
        .split('')
        .map(escapeRegExpChars)
        .join('\\.?\\s?'))
    return `((?!=<dayPeriod>)(?:(?:${patterns.join('|')})\\.?)?)`
}

/**
 * Convert the hour of a 12-hour time. Other hours, and those without AM or PM, are kept.
 */
export const to24Hours = (hour, dayPeriod, pmStrings) => {
    if (!dayPeriod) return hour
    const letters = getDayPeriodLetters(dayPeriod)
    const isPm = pmStrings.some((pmString) => getDayPeriodLetters(pmString) === letters)
    if (hour === 12) return isPm ? 12 : 0
    return isPm && hour < 12 ? hour + 12 : hour
}
