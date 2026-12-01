import {describe, expect, it} from 'vitest'
import {ingredientToString, isSingularAmount, pluralString} from '@/utils/model_utils'
import type {Food, Ingredient, Unit} from '@/openapi'

const food = {name: 'Tomate', pluralName: 'Tomaten'} as Food
const unit = {name: 'Dose', pluralName: 'Dosen'} as Unit

describe('isSingularAmount', () => {
    it('treats 1 and floating point noise as singular', () => {
        expect(isSingularAmount(1)).toBe(true)
        expect(isSingularAmount(0.1 + 0.2 + 0.7)).toBe(true)
        expect(isSingularAmount(2)).toBe(false)
        expect(isSingularAmount(0.5)).toBe(false)
    })
})

describe('pluralString', () => {
    it('uses the plural name for amounts other than one', () => {
        expect(pluralString(food, 2)).toBe('Tomaten')
        expect(pluralString(food, 1)).toBe('Tomate')
    })

    it('uses the singular when no amount is shown or no plural exists', () => {
        expect(pluralString(food, 2, true)).toBe('Tomate')
        expect(pluralString({name: 'Salz'} as Food, 5)).toBe('Salz')
    })
})

describe('ingredientToString', () => {
    it('joins amount, unit, food and note', () => {
        const ingredient = {amount: 2, unit, food, note: 'gehackt', noAmount: false} as Ingredient
        expect(ingredientToString(ingredient)).toBe('2 Dosen Tomaten (gehackt)')
    })

    it('omits a zero amount and missing parts', () => {
        // an amount of 0 is not singular, so the plural name is used
        const ingredient = {amount: 0, food, noAmount: false} as Ingredient
        expect(ingredientToString(ingredient)).toBe('Tomaten')
    })

    it('returns an empty string for undefined', () => {
        expect(ingredientToString(undefined as unknown as Ingredient)).toBe('')
    })
})
