/**
 * fork: helpers for "Rezepte auslosen", drawing recipes from a shuffled pool and replacing single picks
 */

export type RafflePool<T extends { id?: number }> = {
    picks: T[],
    rest: T[],
}

/**
 * take the first `count` candidates as picks, keep the others as replacements, dropping duplicate ids
 * @param candidates recipes in random order (e.g. a random search result)
 * @param count number of recipes to draw
 */
export function drawRecipes<T extends { id?: number }>(candidates: T[], count: number): RafflePool<T> {
    const seen = new Set<number | undefined>()
    const unique = candidates.filter(c => {
        if (seen.has(c.id)) return false
        seen.add(c.id)
        return true
    })
    return {picks: unique.slice(0, count), rest: unique.slice(count)}
}

/**
 * replace the pick at `index` with the next recipe from the rest, the replaced recipe goes to the end of the rest
 * so it can come back once everything else was shown. Without replacements the pool stays unchanged.
 * @param pool current picks and replacements
 * @param index position of the pick to replace
 */
export function redraw<T extends { id?: number }>(pool: RafflePool<T>, index: number): RafflePool<T> {
    if (pool.rest.length == 0 || index < 0 || index >= pool.picks.length) return pool
    const [next, ...rest] = pool.rest
    const picks = [...pool.picks]
    const old = picks[index]
    picks[index] = next
    return {picks, rest: [...rest, old]}
}
