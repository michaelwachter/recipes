/**
 * fork: route names that can be hidden from the menus, settings stay reachable on purpose
 */
export const HIDEABLE_NAVIGATION = ['SearchPage', 'MealPlanPage', 'ShoppingListPage', 'RecipeImportPage', 'PantryPage', 'BooksPage', 'DatabasePage']

/**
 * whether a menu entry is shown
 * @param key route name of the entry, entries without one are always shown
 * @param hidden route names the device turned off
 */
export function isVisibleNavigationKey(key: string | undefined, hidden: string[] | undefined) {
    if (!key || !HIDEABLE_NAVIGATION.includes(key)) return true
    return !(hidden ?? []).includes(key)
}
