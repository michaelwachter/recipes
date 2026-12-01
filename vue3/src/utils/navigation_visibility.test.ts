import {describe, expect, it} from 'vitest'
import {isVisibleNavigationKey} from '@/utils/navigation_visibility'

describe('isVisibleNavigationKey', () => {
    it('hides only hideable entries the device turned off', () => {
        const hidden = ['PantryPage', 'SettingsPage']
        expect(isVisibleNavigationKey('PantryPage', hidden)).toBe(false)
        expect(isVisibleNavigationKey('BooksPage', hidden)).toBe(true)
        // settings can not be hidden, otherwise the way back is gone
        expect(isVisibleNavigationKey('SettingsPage', hidden)).toBe(true)
        expect(isVisibleNavigationKey(undefined, hidden)).toBe(true)
        expect(isVisibleNavigationKey('PantryPage', undefined)).toBe(true)
    })
})
