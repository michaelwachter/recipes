import {describe, expect, it} from 'vitest'
import {DateTime} from 'luxon'
import type {MealPlan} from '@/openapi'
import {buildAgendaDays} from '@/utils/mealplan_agenda'

const at = (iso: string) => DateTime.fromISO(iso).toJSDate()
const lunch = {id: 1, name: 'Mittag', order: 0, color: '#ff0000'}
const dinner = {id: 2, name: 'Abend', order: 1, color: '#0000ff'}

function plan(id: number, from: string, to: string | null, mealType: any, title: string): MealPlan {
    return {id, fromDate: at(from), toDate: to ? at(to) : undefined, mealType, title, servings: 2} as unknown as MealPlan
}

describe('buildAgendaDays', () => {
    it('lists every day of the window, empty ones too, and marks today', () => {
        const days = buildAgendaDays([], at('2026-12-01'), 3, at('2026-12-02T10:00'))
        expect(days.map(d => d.key)).toEqual(['2026-12-01', '2026-12-02', '2026-12-03'])
        expect(days.map(d => d.isToday)).toEqual([false, true, false])
    })

    it('orders a day by meal type, lunch before dinner', () => {
        const days = buildAgendaDays([plan(1, '2026-12-01T19:00', null, dinner, 'Curry'), plan(2, '2026-12-01T12:00', null, lunch, 'Reste')],
            at('2026-12-01'), 1)
        expect(days[0].entries.map(e => e.title)).toEqual(['Reste', 'Curry'])
    })

    it('repeats an entry spanning several days on each day', () => {
        const days = buildAgendaDays([plan(1, '2026-12-01T12:00', '2026-12-02T12:00', lunch, 'Dal')], at('2026-12-01'), 3)
        expect(days.map(d => d.entries.length)).toEqual([1, 1, 0])
        expect(days[0].entries[0].range).not.toBeNull()
    })
})
