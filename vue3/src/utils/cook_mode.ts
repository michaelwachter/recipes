import type {Ingredient, Step} from "@/openapi";

/**
 * fork: helpers for the cook mode, one page per step plus an ingredient page before and a finish page after
 */

export type CookTimer = {
    /** unique per step and kind, a second tap on the same button does not start a second timer */
    key: string,
    label: string,
    seconds: number,
}

/** total number of pages: ingredients, every step, finish */
export function cookPageCount(steps: Step[] | undefined) {
    return (steps?.length ?? 0) + 2
}

/**
 * all ingredients of the recipe in step order, headers included, for the first page
 * @param steps the recipe's steps
 */
export function allIngredients(steps: Step[] | undefined): Ingredient[] {
    return (steps ?? []).flatMap(s => s.ingredients ?? [])
}

/**
 * start a timer unless the same one is already running, returns the new list
 */
export function addTimer(timers: CookTimer[], timer: CookTimer): CookTimer[] {
    if (timer.seconds <= 0 || timers.some(t => t.key == timer.key)) return timers
    return [...timers, timer]
}

/**
 * next page index for a swipe or key press, kept inside the pages
 */
export function clampPage(page: number, pageCount: number) {
    return Math.min(Math.max(page, 0), Math.max(pageCount - 1, 0))
}
