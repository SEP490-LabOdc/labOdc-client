import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { apiResponse, fakeTokenFor, fakeUser, fakeWallet } from './fixtures'
import { renderApp } from './render-app'
import { API, server } from './server'

// Every role's dashboard opens (#198).

const ROLES = [
    ['SYSTEM_ADMIN', '/admin'],
    ['LAB_ADMIN', '/lab-admin'],
    ['COMPANY', '/company-manage'],
    ['MENTOR', '/mentor'],
    ['USER', '/talent'],
] as const

describe.each(ROLES)('%s dashboard', (role, path) => {
    it('opens', async () => {
        const ok = (data: object) => () => HttpResponse.json(apiResponse(data))
        server.use(
            http.get(`${API}/api/v1/users/${fakeUser.id}`, ok({ ...fakeUser, role })),
            http.get(`${API}/api/v1/notifications/users/${fakeUser.id}`, ok([])),
            http.get(`${API}/api/v1/notifications/users/${fakeUser.id}/unread`, ok([])),
            http.get(`${API}/api/v1/wallets/me`, ok(fakeWallet())),
            http.get(`${API}/api/v1/companies/me`, ok({ id: 'company-test-1', name: 'Công ty thử' })),
            http.get(`${API}/api/v1/projects/my-company-projects`, ok({ projectResponses: [] })),
            http.get(`${API}/api/v1/projects/my-projects`, ok([])),
            http.get(`${API}/api/v1/:area/dashboard/overview`, ok({})),
            http.get(`${API}/api/v1/:area/statistics/new-last-6-months`, ok([])),
        )

        renderApp(path, { token: fakeTokenFor(role) })

        expect(await screen.findByRole('heading', { name: /Dashboard/ }, { timeout: 3000 })).toBeInTheDocument()
    })
})
