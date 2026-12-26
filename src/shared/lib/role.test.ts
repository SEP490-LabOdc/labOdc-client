// Characterisation tests: they record what the code does today, including odd results.
import { describe, expect, it } from 'vitest'
import { getRoleBasePath } from '@/shared/lib/role'

describe('getRoleBasePath', () => {
    it.each([
        ['SYSTEM_ADMIN', '/admin'],
        ['LAB_ADMIN', '/lab-admin'],
        ['MENTOR', '/mentor'],
        ['COMPANY', '/company-manage'],
        ['USER', '/talent'],
    ])('returns the base path of %s', (role, path) => {
        expect(getRoleBasePath(role)).toBe(path)
    })

    it.each(['TALENT', 'SUPERVISOR', 'UNKNOWN', 'system_admin', ' MENTOR', ''])(
        'falls back to /talent for %j',
        (role) => {
            expect(getRoleBasePath(role)).toBe('/talent')
        },
    )

    // Odd: the lookup also finds members every object inherits.
    it('returns a function, not a path, for an inherited object key', () => {
        expect(getRoleBasePath('constructor')).toBe(Object)
    })
})
