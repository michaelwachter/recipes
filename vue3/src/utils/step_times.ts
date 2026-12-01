import type {Step} from "@/openapi";

export type StepTimeTotals = {
    working: number,
    waiting: number,
}

/**
 * sum the working time (`time`) and waiting time of all steps, in minutes
 * @param steps the recipe's steps
 */
export function stepTimeTotals(steps: Step[] | undefined): StepTimeTotals {
    return (steps ?? []).reduce((totals, step) => ({
        working: totals.working + Math.max(0, step.time ?? 0),
        waiting: totals.waiting + Math.max(0, step.waitingTime ?? 0),
    }), {working: 0, waiting: 0})
}
