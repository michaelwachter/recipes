import {describe, expect, it} from 'vitest'
import {drawRecipes, redraw} from '@/utils/recipe_raffle'

const r = (id: number) => ({id})

describe('drawRecipes', () => {
    it('draws the first unique recipes and keeps the rest for redraws', () => {
        const pool = drawRecipes([r(1), r(2), r(1), r(3), r(4)], 2)
        expect(pool.picks.map(p => p.id)).toEqual([1, 2])
        expect(pool.rest.map(p => p.id)).toEqual([3, 4])
    })
})

describe('redraw', () => {
    it('swaps one pick for the next replacement and queues the old one', () => {
        const pool = redraw({picks: [r(1), r(2)], rest: [r(3), r(4)]}, 1)
        expect(pool.picks.map(p => p.id)).toEqual([1, 3])
        expect(pool.rest.map(p => p.id)).toEqual([4, 2])
    })

    it('keeps the pool without replacements', () => {
        const pool = {picks: [r(1)], rest: []}
        expect(redraw(pool, 0)).toBe(pool)
    })
})
