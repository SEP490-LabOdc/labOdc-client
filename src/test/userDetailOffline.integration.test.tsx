import { onlineManager } from '@tanstack/react-query'
import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { userKeys } from '@/hooks/api/users'
import { apiResponse, fakeTokenFor, fakeUser } from './fixtures'
import { renderApp } from './render-app'
import { API, server } from './server'

// The user detail pages when their user query is paused: offline, with no data (#237).

const OTHER_USER = {
    ...fakeUser,
    id: 'fake-other-user',
    fullName: 'Người Dùng Khác',
    email: 'other@example.test',
    avatarUrl: 'https://files.example.test/avatar.png',
    status: 'ACTIVE',
}

const PAGES = [
    ['admin', 'SYSTEM_ADMIN', `/admin/users/${OTHER_USER.id}`],
    ['lab admin', 'LAB_ADMIN', `/lab-admin/users/${OTHER_USER.id}`],
] as const

let otherUserReads: number

beforeEach(() => {
    otherUserReads = 0
    server.use(
        http.get(`${API}/api/v1/users/${OTHER_USER.id}`, () => {
            otherUserReads += 1
            return HttpResponse.json(apiResponse(OTHER_USER))
        }),
        // The layout reads notifications.
        http.get(`${API}/api/v1/notifications/users/${fakeUser.id}`, () => HttpResponse.json(apiResponse([]))),
        http.get(`${API}/api/v1/notifications/users/${fakeUser.id}/unread`, () => HttpResponse.json(apiResponse([]))),
    )
    // The router and React log the caught errors.
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
    onlineManager.setOnline(true)
    vi.restoreAllMocks()
})

const wait = { timeout: 3000 }
const crashPage = () => screen.queryByText(/Ồ! Đã xảy ra lỗi/)

/**
 * Opens another user's page. The connection drops while the root route reads the
 * signed-in user, so the page's own query starts offline.
 */
async function openOffline(role: string, path: string) {
    server.use(
        http.get(`${API}/api/v1/users/${fakeUser.id}`, () => {
            onlineManager.setOnline(false)
            return HttpResponse.json(apiResponse({ ...fakeUser, role }))
        }),
    )
    const { router } = renderApp(path, { token: fakeTokenFor(role) })
    const { queryClient } = router.options.context
    // Settled: the page crashed, or it stayed up and its query is waiting for the network.
    await waitFor(
        () =>
            expect(
                Boolean(crashPage()) ||
                    queryClient.getQueryState(userKeys.getUserById(OTHER_USER.id))?.fetchStatus === 'paused',
            ).toBe(true),
        wait,
    )
}

describe.each(PAGES)('%s user detail page: offline with no data', (_name, role, path) => {
    // Today's behaviour. Remove with the fix.
    it('shows the crash page', async () => {
        await openOffline(role, path)

        expect(crashPage()).toBeInTheDocument()
        expect(otherUserReads).toBe(0)
    })

    it.fails('APPROVED CHANGE (#237): does not crash, and shows the user once back online', async () => {
        await openOffline(role, path)

        expect(crashPage()).not.toBeInTheDocument()
        expect(screen.queryByRole('button', { name: 'Vô hiệu hóa' })).not.toBeInTheDocument()

        onlineManager.setOnline(true)

        expect(
            await screen.findByRole('heading', { name: OTHER_USER.fullName }, wait),
        ).toBeInTheDocument()
    })
})
