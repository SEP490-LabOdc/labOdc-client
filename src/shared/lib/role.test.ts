// Characterisation tests: they record what the code does today, including odd results.
import { describe, expect, it } from 'vitest'
import { getRoleBasePath, UNSUPPORTED_ACCOUNT_PATH } from '@/shared/lib/role'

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

    // APPROVED CHANGE (#234)
    it.each(['TALENT', 'SUPERVISOR', 'UNKNOWN', 'system_admin', ' MENTOR', '', 'constructor'])(
        'sends %j to the unsupported account page',
        (role) => {
            expect(getRoleBasePath(role)).toBe(UNSUPPORTED_ACCOUNT_PATH)
        },
    )
})
