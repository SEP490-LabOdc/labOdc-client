import { screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuthStore } from '@/shared/stores/authStore'
import { fakeTokenFor } from './fixtures'
import { renderApp } from './render-app'
import { mockOtherPages, mockSession } from './systemTemplates'

vi.mock('@react-oauth/google', () => import('./googleOAuth'))

// Characterisation of the route guards (#185). It lives here because the router
// plugin reads every file under src/app/routes.

const HOME: Record<string, string> = {
    SYSTEM_ADMIN: '/admin',
    LAB_ADMIN: '/lab-admin',
    MENTOR: '/mentor',
    COMPANY: '/company-manage',
    USER: '/talent',
}

// Area, and the roles its guard lets in.
const AREAS: [string, string[]][] = [
    ['/admin', ['SYSTEM_ADMIN']],
    // SYSTEM_ADMIN may open the lab admin area too.
    ['/lab-admin', ['LAB_ADMIN', 'SYSTEM_ADMIN']],
    ['/company-manage', ['COMPANY']],
    ['/mentor', ['MENTOR']],
    ['/talent', ['USER']],
]

const CASES = AREAS.flatMap(([area, allowed]) =>
    Object.keys(HOME).map((role) => {
        const isAllowed = allowed.includes(role)
        const path = `${area}/settings/appearance`
        return [role, isAllowed ? 'opens' : 'is sent home from', path, isAllowed ? path : HOME[role]] as const
    }),
)

beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    mockOtherPages()
})

afterEach(() => {
    window.history.pushState({}, '', '/')
    vi.restoreAllMocks()
})

const trimmed = (pathname: string) => pathname.replace(/\/$/, '')

describe('role guards', () => {
    it.each(CASES)('%s %s %s', async (role, _verb, path, expected) => {
        mockSession(role)

        const { router } = renderApp(path, { token: fakeTokenFor(role) })

        await waitFor(() => expect(router.state.status).toBe('idle'))
        await waitFor(() => expect(trimmed(router.state.location.pathname)).toBe(expected))
    })

    it('uses the role the server returns, not the role in the token', async () => {
        mockSession('USER')

        const { router } = renderApp('/admin/settings/appearance', {
            token: fakeTokenFor('SYSTEM_ADMIN'),
        })

        await waitFor(() => expect(trimmed(router.state.location.pathname)).toBe('/talent'))
    })
})

describe('signed out', () => {
    it.each(AREAS)('a visit to %s goes to sign-in and remembers the address', async (area) => {
        const path = `${area}/settings/appearance`
        // As on a first load: the browser address is the page asked for.
        window.history.pushState({}, '', `${path}?tab=1`)

        const { router } = renderApp(path, { signedIn: false })

        expect(await screen.findByRole('textbox', { name: 'Email' })).toBeInTheDocument()
        expect(router.state.location.pathname.replace(/\/$/, '')).toBe('/sign-in')
        expect(router.state.location.search).toEqual({ redirect: `${path}?tab=1` })
    })

    // The guard reads window.location, not the address it is guarding.
    it('remembers the browser address when it differs from the guarded page', async () => {
        window.history.pushState({}, '', '/dia-chi-cu')

        const { router } = renderApp('/admin/users', { signedIn: false })

        await screen.findByRole('textbox', { name: 'Email' })
        expect(router.state.location.search).toEqual({ redirect: '/dia-chi-cu' })
    })
})

describe('signed in, visiting sign-in', () => {
    it.each(Object.entries(HOME))('sends a %s to %s', async (role, home) => {
        mockSession(role)

        const { router } = renderApp('/sign-in', { token: fakeTokenFor(role) })

        await waitFor(() => expect(trimmed(router.state.location.pathname)).toBe(home))
    })
})

// APPROVED CHANGE (#234)
describe('an account role with no area of its own', () => {
    it.each(['TALENT', 'SUPERVISOR'])('shows a %s the unsupported account page', async (role) => {
        mockSession(role)

        const { router } = renderApp('/sign-in', { token: fakeTokenFor(role) })

        expect(
            await screen.findByRole('heading', { name: 'Tài khoản chưa được hỗ trợ' }),
        ).toBeInTheDocument()
        expect(trimmed(router.state.location.pathname)).toBe('/unsupported-account')
    })

    it.each(AREAS)('is sent there from %s', async (area) => {
        mockSession('SUPERVISOR')

        const { router } = renderApp(`${area}/settings/appearance`, {
            token: fakeTokenFor('SUPERVISOR'),
        })

        await waitFor(() =>
            expect(trimmed(router.state.location.pathname)).toBe('/unsupported-account'),
        )
    })

    it('can sign out', async () => {
        mockSession('SUPERVISOR')
        const { user, router } = renderApp('/unsupported-account', {
            token: fakeTokenFor('SUPERVISOR'),
        })

        await user.click(await screen.findByRole('button', { name: 'Đăng xuất' }))

        expect(await screen.findByRole('textbox', { name: 'Email' })).toBeInTheDocument()
        expect(trimmed(router.state.location.pathname)).toBe('/sign-in')
        expect(useAuthStore.getState()).toMatchObject({ user: null, accessToken: '' })
    })

    it('sends an account that has a home page back to it', async () => {
        mockSession('USER')

        const { router } = renderApp('/unsupported-account', { token: fakeTokenFor('USER') })

        await waitFor(() => expect(trimmed(router.state.location.pathname)).toBe('/talent'))
    })
})

describe('a stored token at start', () => {
    it.each([
        ['is not a token', 'khong-phai-token'],
        ['has no role', fakeTokenFor('')],
    ])('is dropped with everything else stored when it %s', async (_name, token) => {
        localStorage.setItem('access_token', token)
        localStorage.setItem('refresh_token', 'fake-refresh-token')
        vi.resetModules()

        const { useAuthStore: fresh } = await import('@/shared/stores/authStore')

        expect(fresh).not.toBe(useAuthStore)
        expect(fresh.getState()).toMatchObject({ user: null, accessToken: '', refreshToken: '' })
        expect(localStorage.length).toBe(0)
    })
})
