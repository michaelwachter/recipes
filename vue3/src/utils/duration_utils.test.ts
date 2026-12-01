import {describe, expect, it} from 'vitest'
import {formatDuration} from '@/utils/duration_utils'

const de = {hour: 'Std.', minute: 'Min.'}

describe('formatDuration', () => {
    it('shows minutes below one hour', () => {
        expect(formatDuration(45, de)).toBe('45 Min.')
    })
    it('shows full hours without minutes', () => {
        expect(formatDuration(120, de)).toBe('2 Std.')
    })
    it('shows hours and remaining minutes', () => {
        expect(formatDuration(75, de)).toBe('1 Std. 15 Min.')
    })
    it('is empty for a missing value', () => {
        expect(formatDuration(null, de)).toBe('')
        expect(formatDuration(undefined, de)).toBe('')
    })
})
