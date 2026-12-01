import {beforeEach, describe, expect, it, vi} from 'vitest'

const userSettings: { ingredientDecimals?: number } = {ingredientDecimals: 2}
vi.mock('@/stores/UserPreferenceStore.ts', () => ({
    useUserPreferenceStore: () => ({userSettings}),
}))

import {calculateFoodAmount, frac, roundDecimals} from '@/utils/number_utils'

describe('roundDecimals', () => {
    beforeEach(() => {
        userSettings.ingredientDecimals = 2
    })

    it('rounds to the configured number of decimals', () => {
        expect(roundDecimals(1.23456)).toBe(1.23)
        userSettings.ingredientDecimals = 0
        expect(roundDecimals(1.6)).toBe(2)
    })

    it('defaults to 2 decimals when the preference is missing', () => {
        userSettings.ingredientDecimals = undefined
        expect(roundDecimals(3.14159)).toBe(3.14)
    })

    it('returns falsy values unchanged', () => {
        expect(roundDecimals(0)).toBe(0)
    })
})

describe('frac', () => {
    it('approximates mixed fractions', () => {
        expect(frac(2.5, 16, true)).toEqual([2, 1, 2])
        expect(frac(0.75, 16, true)).toEqual([0, 3, 4])
    })

    it('returns improper fractions when mixed is false', () => {
        expect(frac(2.5, 16, false)).toEqual([0, 5, 2])
    })

    it('handles whole numbers', () => {
        expect(frac(3, 16, true)).toEqual([3, 0, 1])
    })
})

describe('calculateFoodAmount', () => {
    it('scales amounts by the factor', () => {
        expect(calculateFoodAmount(100, 1.5)).toBe(150)
        expect(calculateFoodAmount(1, 1 / 3)).toBe(0.33)
    })

    it('renders fractions as html when requested', () => {
        expect(calculateFoodAmount(1, 0.5, true)).toBe(' <sup>1</sup>&frasl;<sub>2</sub>')
        expect(calculateFoodAmount(3, 0.5, true)).toBe('1 <sup>1</sup>&frasl;<sub>2</sub>')
    })

    it('renders whole numbers without a fraction part', () => {
        expect(calculateFoodAmount(2, 1, true)).toBe('2')
    })

    it('falls back to a rounded decimal for zero', () => {
        expect(calculateFoodAmount(0, 1, true)).toBe(0)
    })
})
