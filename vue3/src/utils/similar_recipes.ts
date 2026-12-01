import type {Recipe, RecipeOverview} from "@/openapi";

export type SimilarRecipe = {
    recipe: RecipeOverview,
    shared: string[],
}

/**
 * rank candidates by the number of keywords they share with the given recipe, most shared first.
 * The recipe itself and candidates without a shared keyword are left out, ties keep the server order.
 * @param recipe the recipe to find matches for
 * @param candidates recipes to rank (e.g. a search result for the recipe's keywords)
 */
export function rankBySharedKeywords(recipe: Recipe | RecipeOverview, candidates: RecipeOverview[]): SimilarRecipe[] {
    const own = new Map((recipe.keywords ?? []).map(k => [k.id, k.label ?? k.name]))
    return candidates
        .filter(c => c.id !== recipe.id)
        .map((c, index) => ({
            recipe: c,
            index,
            shared: (c.keywords ?? []).filter(k => own.has(k.id)).map(k => (own.get(k.id) ?? '') as string),
        }))
        .filter(c => c.shared.length > 0)
        .sort((a, b) => b.shared.length - a.shared.length || a.index - b.index)
        .map(({recipe, shared}) => ({recipe, shared}))
}
