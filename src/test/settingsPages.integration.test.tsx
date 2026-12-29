import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { apiResponse, fakeTokenFor, fakeUser } from './fixtures'
import { renderApp } from './render-app'
import { API, server } from './server'

// The three settings pages open for every role (#198).

const ROLES = [
    ['SYSTEM_ADMIN', '/admin'],
    ['LAB_ADMIN', '/lab-admin'],
    ['COMPANY', '/company-manage'],
    ['MENTOR', '/mentor'],
    ['USER', '/talent'],
] as const

const PAGES = [
    ['', 'Hồ sơ'],
    ['/account', 'Tài khoản'],
    ['/appearance', 'Giao diện'],
] as const

beforeEach(() => {
    server.use(
        // The layout reads notifications.
        http.get(`${API}/api/v1/notifications/users/${fakeUser.id}`, () => HttpResponse.json(apiResponse([]))),
        http.get(`${API}/api/v1/notifications/users/${fakeUser.id}/unread`, () => HttpResponse.json(apiResponse([]))),
    )
})

describe.each(ROLES)('%s settings', (role, base) => {
    it.each(PAGES)('opens settings%s', async (suffix, heading) => {
        server.use(
            http.get(`${API}/api/v1/users/${fakeUser.id}`, () => HttpResponse.json(apiResponse({ ...fakeUser, role }))),
        )

        renderApp(`${base}/settings${suffix}`, { token: fakeTokenFor(role) })

        expect(await screen.findByRole('heading', { name: heading }, { timeout: 3000 })).toBeInTheDocument()
    })
})
