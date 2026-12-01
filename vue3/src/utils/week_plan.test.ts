import {describe, expect, it} from 'vitest'
import {DateTime} from 'luxon'
import type {MealPlan} from '@/openapi'
import {groupPlansByDay} from '@/utils/week_plan'

const start = DateTime.fromISO('2026-12-01')
const plan = (id: number, from: string, to?: string, order = 0) => ({
    id, fromDate: new Date(from + 'T12:00:00'), toDate: to ? new Date(to + 'T12:00:00') : undefined, mealType: {order},
} as unknown as MealPlan)

describe('groupPlansByDay', () => {
    it('groups by day, skips empty days and sorts by meal type', () => {
        const days = groupPlansByDay([plan(1, '2026-12-01', undefined, 2), plan(2, '2026-12-01', undefined, 1), plan(3, '2026-12-03')], start)
        expect(days.map(d => d.date.toISODate())).toEqual(['2026-12-01', '2026-12-03'])
        expect(days[0].entries.map(e => e.id)).toEqual([2, 1])
    })

    it('repeats an entry over its date range and ignores days outside the window', () => {
        const days = groupPlansByDay([plan(1, '2026-12-06', '2026-12-09')], start)
        expect(days.map(d => d.date.toISODate())).toEqual(['2026-12-06', '2026-12-07'])
    })
})
