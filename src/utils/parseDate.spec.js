import { createExistingDate, parseDateText } from './parseDate'

describe('parseDate', () => {
    it('creates a date only if the day exists', () => {
        expect(createExistingDate('2020', '2', '29', 12)).toEqual(new Date(2020, 1, 29, 12))
        expect(createExistingDate(2021, 2, 29)).toBeNull()
        expect(createExistingDate(2020, 13, 1)).toBeNull()
        expect(createExistingDate(2020, 0, 1)).toBeNull()
    })

    it('reads a date without a time in the local time zone', () => {
        expect(parseDateText('2020-04-05')).toEqual(new Date(2020, 3, 5))
    })

    it.each([
        ['2020-04-30 09:30', new Date(2020, 3, 30, 9, 30)],
        // Not the day of the month
        ['3/1/2020 10:30', new Date(2020, 2, 1, 10, 30)],
        ['3/1/30', new Date(2030, 2, 1)],
        ['Tue, 31 Mar 2020 23:30:00 GMT-1200', new Date(Date.UTC(2020, 3, 1, 11, 30))],
        // The zone may move it to the next month
        ['2020-03-31T22:00:00Z', new Date(Date.UTC(2020, 2, 31, 22))]
    ])('reads %s', (text, expected) => {
        expect(parseDateText(text)).toEqual(expected)
    })

    it.each(['2/30/2020', '4/31/2020', '31 Apr 2020', '2020-02-30 10:00', 'abc', ''])(
        'does not read "%s"', (text) => {
            expect(parseDateText(text).getTime()).toBeNaN()
        }
    )
})
