import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { apiResponse, fakeTokenFor, fakeUser } from './fixtures'
import { renderApp } from './render-app'
import { API, server } from './server'

// The user list and create pages open for each role that has them (#198).

const PAGES = [
    ['SYSTEM_ADMIN', '/admin/users', 'Danh sách người dùng'],
    ['SYSTEM_ADMIN', '/admin/users/create', 'Thêm Người dùng Mới'],
    ['LAB_ADMIN', '/lab-admin/users', 'Danh sách người dùng'],
] as const

beforeEach(() => {
    server.use(
        http.get(`${API}/api/v1/users`, () => HttpResponse.json(apiResponse([]))),
        // The layout reads notifications.
        http.get(`${API}/api/v1/notifications/users/${fakeUser.id}`, () => HttpResponse.json(apiResponse([]))),
        http.get(`${API}/api/v1/notifications/users/${fakeUser.id}/unread`, () => HttpResponse.json(apiResponse([]))),
    )
})

describe.each(PAGES)('%s at %s', (role, path, heading) => {
    it('shows the page', async () => {
        server.use(
            http.get(`${API}/api/v1/users/${fakeUser.id}`, () => HttpResponse.json(apiResponse({ ...fakeUser, role }))),
        )

        renderApp(path, { token: fakeTokenFor(role) })

        expect(await screen.findByRole('heading', { name: heading }, { timeout: 3000 })).toBeInTheDocument()
    })
})
