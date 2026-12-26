import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuthStore } from '@/stores/auth-store'
import { apiResponse, fakeAccessToken, fakeUser } from './fixtures'
import { renderApp } from './render-app'
import { API, server } from './server'

// Characterisation: the root route (src/routes/__root.tsx) before the fix for #179.
// "APPROVED CHANGE (#179)" marks an expectation the fix is meant to replace.
// It lives here because the router plugin reads every file under src/routes.

const USER_URL = `${API}/api/v1/users/${fakeUser.id}`
const PUBLIC_PAGE = { path: '/terms-and-privacy', heading: 'Điều Khoản Sử Dụng' }
const PROTECTED_PAGE = { path: '/talent/settings/appearance', heading: 'Giao diện' }
const PAGES = [['public', PUBLIC_PAGE], ['protected', PROTECTED_PAGE]] as const
const NEW_TOKEN = `${fakeAccessToken}-2`

let userReads: (string | null)[]
let refreshes: number

beforeEach(() => {
    userReads = []
    refreshes = 0
    // The layout reads notifications.
    server.use(
        http.get(`${API}/api/v1/notifications/users/${fakeUser.id}`, () => HttpResponse.json(apiResponse([]))),
        http.get(`${API}/api/v1/notifications/users/${fakeUser.id}/unread`, () => HttpResponse.json(apiResponse([]))),
    )
})

afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
})

const status = (code: number) => HttpResponse.json({ message: 'fake' }, { status: code })
const user = (overrides = {}) => HttpResponse.json(apiResponse({ ...fakeUser, ...overrides }))

function mockUser(reply: (authorization: string | null) => Response) {
    server.use(
        http.get(USER_URL, ({ request }) => {
            const authorization = request.headers.get('Authorization')
            userReads.push(authorization)
            return reply(authorization)
        }),
    )
}

function mockRefresh(reply: () => Response) {
    server.use(
        http.post(`${API}/api/v1/auth/refresh`, () => {
            refreshes += 1
            return reply()
        }),
    )
}

const heading = (name: string) => screen.findByRole('heading', { name }, { timeout: 5000 })
const errorPage = () => screen.findByText(/Ồ! Đã xảy ra lỗi/, {}, { timeout: 5000 })

describe('root route: the user fetch succeeds', () => {
    it.each(PAGES)('opens a %s page', async (_kind, page) => {
        mockUser(() => user())

        renderApp(page.path)

        expect(await heading(page.heading)).toBeInTheDocument()
        expect(userReads).toContain(`Bearer ${fakeAccessToken}`)
    })

    it('puts the role the server returns over the role in the token', async () => {
        mockUser(() => user({ role: 'LAB_ADMIN' }))

        renderApp(PUBLIC_PAGE.path)

        await heading(PUBLIC_PAGE.heading)
        expect(useAuthStore.getState().user).toEqual({
            userId: fakeUser.id, role: 'LAB_ADMIN', sub: 'test', iat: 0, exp: 4102444800,
        })
    })

    it('does not fetch a user when signed out', async () => {
        renderApp(PUBLIC_PAGE.path, { signedIn: false })

        expect(await heading(PUBLIC_PAGE.heading)).toBeInTheDocument()
        expect(userReads).toEqual([])
    })
})

// APPROVED CHANGE (#179): catch the failure, use the token's user data and open the page.
describe('root route: the user fetch fails', () => {
    const failures = [
        ['a 500', () => status(500)],
        ['a network error', () => HttpResponse.error()],
        ['a 403', () => status(403)],
    ] as const

    // The router logs the caught error. Printing the axios error of a network
    // failure throws inside jsdom, which Vitest reports as an unhandled error.
    beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        vi.spyOn(console, 'warn').mockImplementation(() => {})
    })

    describe.each(PAGES)('on a %s page', (_kind, page) => {
        it.each(failures)('currently: shows the error page on %s and keeps the session', async (_name, reply) => {
            mockUser(reply)

            renderApp(page.path)

            expect(await errorPage()).toBeInTheDocument()
            expect(screen.queryByRole('heading', { name: page.heading })).not.toBeInTheDocument()
            expect(useAuthStore.getState().accessToken).toBe(fakeAccessToken)
            expect(useAuthStore.getState().user).toMatchObject({ userId: fakeUser.id, role: fakeUser.role })
        })
    })
})

describe('root route: the user fetch is 401', () => {
    it.each(PAGES)('refreshes the token and opens a %s page', async (_kind, page) => {
        mockUser((authorization) => (authorization === `Bearer ${NEW_TOKEN}` ? user() : status(401)))
        mockRefresh(() => HttpResponse.json({ data: { accessToken: NEW_TOKEN } }))

        renderApp(page.path)

        expect(await heading(page.heading)).toBeInTheDocument()
        expect(refreshes).toBe(1)
        expect(useAuthStore.getState().accessToken).toBe(NEW_TOKEN)
    })

    // The redirect to /sign-in runs 2 seconds later and jsdom cannot navigate,
    // so these hold that timer back. request.test.ts covers the redirect.
    async function openWithFailedRefresh(path: string, code: number) {
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'], shouldAdvanceTime: true })
        const error = vi.spyOn(toast, 'error')
        mockUser(() => status(401))
        mockRefresh(() => status(code))
        // The client keeps "signing out" until the redirect: load the app afresh.
        vi.resetModules()
        const app = await import('./render-app')
        const { useAuthStore: store } = await import('@/stores/auth-store')

        app.renderApp(path)

        await waitFor(() => expect(error).toHaveBeenCalledTimes(1), { timeout: 5000 })
        expect(await errorPage()).toBeInTheDocument()
        expect(refreshes).toBe(1)
        expect(store.getState()).toMatchObject({ user: null, accessToken: '', refreshToken: '' })
        expect(localStorage.length).toBe(0)
    }

    it.each(PAGES)('signs out on a %s page when the refresh is rejected', async (_kind, page) => {
        await openWithFailedRefresh(page.path, 401)
    })

    // APPROVED CHANGE (#179): keep the session, show a message and open the page.
    it.each(PAGES)('currently: signs out on a %s page when the refresh is a 500', async (_kind, page) => {
        await openWithFailedRefresh(page.path, 500)
    })
})
