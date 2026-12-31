import { describe, expect, it } from 'vitest'
import { getSafeRedirect } from './getSafeRedirect'

describe('getSafeRedirect', () => {
    it('keeps a path inside the app, with its search and hash', () => {
        expect(getSafeRedirect('/talent/wallet?tab=a#b')).toBe('/talent/wallet?tab=a#b')
    })

    it.each([
        undefined,
        '',
        'talent',
        'https://evil.example/x',
        'javascript:alert(1)',
        '//evil.example',
        '/\\evil.example',
        '/\t/evil.example',
        '/..//evil.example',
    ])('refuses %j', (value) => {
        expect(getSafeRedirect(value)).toBeUndefined()
    })
})
