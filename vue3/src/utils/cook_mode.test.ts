import {describe, expect, it} from 'vitest'
import type {Step} from '@/openapi'
import {addTimer, allIngredients, clampPage, cookPageCount} from '@/utils/cook_mode'

const step = (ids: number[]) => ({ingredients: ids.map(id => ({id}))} as unknown as Step)

describe('cook mode', () => {
    it('has a page for the ingredients, each step and the finish', () => {
        expect(cookPageCount([step([1]), step([2])])).toBe(4)
        expect(cookPageCount(undefined)).toBe(2)
    })

    it('lists the ingredients of all steps in order', () => {
        expect(allIngredients([step([1, 2]), step([3])]).map(i => i.id)).toEqual([1, 2, 3])
    })

    it('does not start the same timer twice or an empty one', () => {
        const one = addTimer([], {key: 's1-work', label: 'Schritt 1', seconds: 600})
        expect(addTimer(one, {key: 's1-work', label: 'Schritt 1', seconds: 600})).toHaveLength(1)
        expect(addTimer(one, {key: 's2-work', label: 'Schritt 2', seconds: 0})).toHaveLength(1)
        expect(addTimer(one, {key: 's1-wait', label: 'Schritt 1', seconds: 60})).toHaveLength(2)
    })

    it('keeps the page inside the range', () => {
        expect(clampPage(-1, 4)).toBe(0)
        expect(clampPage(9, 4)).toBe(3)
    })
})
