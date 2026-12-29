import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { apiResponse, fakeTokenFor, fakeUser } from './fixtures'
import { renderApp } from './render-app'
import { API, server } from './server'

// The lab admin's request list opens (#198).

beforeEach(() => {
    server.use(
        http.get(`${API}/api/v1/users/${fakeUser.id}`, () =>
            HttpResponse.json(apiResponse({ ...fakeUser, role: 'LAB_ADMIN' }))),
        // The layout reads notifications.
        http.get(`${API}/api/v1/notifications/users/${fakeUser.id}`, () => HttpResponse.json(apiResponse([]))),
        http.get(`${API}/api/v1/notifications/users/${fakeUser.id}/unread`, () => HttpResponse.json(apiResponse([]))),
    )
})

describe('lab admin request list', () => {
    it('shows the page', async () => {
        server.use(http.post(`${API}/api/v1/update-requests/search`, () => HttpResponse.json(apiResponse({ data: [] }))))

        renderApp('/lab-admin/requests', { token: fakeTokenFor('LAB_ADMIN') })

        expect(await screen.findByRole('heading', { name: 'Danh sách yêu cầu' }, { timeout: 3000 })).toBeInTheDocument()
    })
})
