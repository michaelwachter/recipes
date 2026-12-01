import {describe, expect, it} from 'vitest'
import type {Step} from '@/openapi'
import {stepTimeTotals} from '@/utils/step_times'

const step = (time?: number, waitingTime?: number) => ({time, waitingTime} as unknown as Step)

describe('stepTimeTotals', () => {
    it('adds working and waiting time separately', () => {
        expect(stepTimeTotals([step(10, 0), step(5, 30), step(undefined, 15)])).toEqual({working: 15, waiting: 45})
    })

    it('is zero without steps', () => {
        expect(stepTimeTotals(undefined)).toEqual({working: 0, waiting: 0})
    })
})
