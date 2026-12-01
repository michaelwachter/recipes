import {describe, expect, it} from 'vitest'
import type {RecipeOverview} from '@/openapi'
import {rankBySharedKeywords} from '@/utils/similar_recipes'

const kw = (id: number, name: string) => ({id, name, label: name})
const recipe = (id: number, keywords: any[]) => ({id, name: `R${id}`, keywords} as unknown as RecipeOverview)

describe('rankBySharedKeywords', () => {
    const veg = kw(1, 'Vegetarisch'), quick = kw(2, 'Schnell'), dip = kw(3, 'Dip')
    const current = recipe(10, [veg, quick])

    it('puts the recipe with the most shared keywords first and drops the recipe itself', () => {
        const ranked = rankBySharedKeywords(current, [recipe(10, [veg, quick]), recipe(1, [veg]), recipe(2, [veg, quick, dip])])
        expect(ranked.map(r => r.recipe.id)).toEqual([2, 1])
        expect(ranked[0].shared).toEqual(['Vegetarisch', 'Schnell'])
    })

    it('leaves out recipes without a shared keyword', () => {
        expect(rankBySharedKeywords(current, [recipe(3, [dip])])).toEqual([])
    })
})
