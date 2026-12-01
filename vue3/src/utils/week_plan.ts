import type {MealPlan} from "@/openapi";
import {DateTime} from "luxon";

export type WeekPlanDay = {
    date: DateTime,
    entries: MealPlan[],
}

/**
 * group meal plan entries into the given number of days starting at `start`, skipping empty days.
 * An entry spanning several days (fromDate..toDate) shows up on each of them.
 * @param plans meal plan entries
 * @param start first day
 * @param days number of days
 */
export function groupPlansByDay(plans: MealPlan[], start: DateTime, days: number = 7): WeekPlanDay[] {
    const result: WeekPlanDay[] = []
    for (let i = 0; i < days; i++) {
        const day = start.plus({days: i}).startOf('day')
        const entries = plans.filter(p => {
            const from = DateTime.fromJSDate(p.fromDate).startOf('day')
            const to = DateTime.fromJSDate(p.toDate ?? p.fromDate).startOf('day')
            return from <= day && to >= day
        }).sort((a, b) => (a.mealType?.order ?? 0) - (b.mealType?.order ?? 0))
        if (entries.length > 0) {
            result.push({date: day, entries})
        }
    }
    return result
}
