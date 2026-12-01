import {describe, expect, it, vi} from 'vitest'

vi.mock('@/stores/UserPreferenceStore.ts', () => ({
    useUserPreferenceStore: () => ({}),
}))

import {isDelayed, isEntryVisible} from '@/utils/logic_utils'
import type {ShoppingListEntry} from '@/openapi'
import type {DeviceSettings} from '@/types/settings'

const settings = (overrides: Partial<DeviceSettings> = {}) => ({
    shopping_show_checked_entries: false,
    shopping_show_delayed_entries: false,
    shopping_selected_shopping_lists: [],
    ...overrides,
} as unknown as DeviceSettings)

const entry = (overrides: Partial<ShoppingListEntry> = {}) => ({
    checked: false,
    delayUntil: undefined,
    shoppingLists: [],
    ...overrides,
} as unknown as ShoppingListEntry)

const tomorrow = () => new Date(Date.now() + 24 * 60 * 60 * 1000)

describe('isDelayed', () => {
    it('is only delayed for dates in the future', () => {
        expect(isDelayed(entry({delayUntil: tomorrow()}))).toBe(true)
        expect(isDelayed(entry({delayUntil: new Date('1997-01-01')}))).toBe(false)
        expect(isDelayed(entry())).toBe(false)
    })
})

describe('isEntryVisible', () => {
    it('hides checked and delayed entries unless enabled', () => {
        expect(isEntryVisible(entry(), settings())).toBe(true)
        expect(isEntryVisible(entry({checked: true}), settings())).toBe(false)
        expect(isEntryVisible(entry({checked: true}), settings({shopping_show_checked_entries: true}))).toBe(true)
        expect(isEntryVisible(entry({delayUntil: tomorrow()}), settings())).toBe(false)
        expect(isEntryVisible(entry({delayUntil: tomorrow()}), settings({shopping_show_delayed_entries: true}))).toBe(true)
    })

    it('filters by selected shopping lists, -1 meaning "no list"', () => {
        const onList = entry({shoppingLists: [{id: 5}]} as Partial<ShoppingListEntry>)
        const noList = entry()
        expect(isEntryVisible(onList, settings({shopping_selected_shopping_lists: [5]}))).toBe(true)
        expect(isEntryVisible(onList, settings({shopping_selected_shopping_lists: [6]}))).toBe(false)
        expect(isEntryVisible(noList, settings({shopping_selected_shopping_lists: [-1]}))).toBe(true)
        expect(isEntryVisible(noList, settings({shopping_selected_shopping_lists: [5]}))).toBe(false)
    })
})
