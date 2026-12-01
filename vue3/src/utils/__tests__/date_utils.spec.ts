import {describe, expect, it} from 'vitest'
import {adjustDateRangeLength, shiftDateRange} from '@/utils/date_utils'

const d = (iso: string) => new Date(`${iso}T12:00:00`)
const iso = (dates: Date[]) => dates.map(x => x.toISOString().slice(0, 10))

describe('shiftDateRange', () => {
    it('shifts every date by the given number of days', () => {
        expect(iso(shiftDateRange([d('2026-12-01'), d('2026-12-02')], 7))).toEqual(['2026-12-08', '2026-12-09'])
        expect(iso(shiftDateRange([d('2026-03-01')], -1))).toEqual(['2026-02-28'])
    })
})

describe('adjustDateRangeLength', () => {
    it('appends days after the last date', () => {
        expect(iso(adjustDateRangeLength([d('2026-12-01')], 2))).toEqual(['2026-12-01', '2026-12-02', '2026-12-03'])
    })

    it('removes days from the end but never empties the range', () => {
        expect(iso(adjustDateRangeLength([d('2026-12-01'), d('2026-12-02'), d('2026-12-03')], -2))).toEqual(['2026-12-01'])
        expect(adjustDateRangeLength([d('2026-12-01')], -1)).toHaveLength(1)
    })

    it('sorts the range before adjusting', () => {
        expect(iso(adjustDateRangeLength([d('2026-12-03'), d('2026-12-01')], 1))).toEqual(['2026-12-01', '2026-12-03', '2026-12-04'])
    })

    it('starts with today when the range is empty', () => {
        expect(adjustDateRangeLength([], 1)).toHaveLength(1)
    })
})
