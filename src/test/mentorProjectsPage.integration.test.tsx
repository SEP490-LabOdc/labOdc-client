import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { apiResponse, fakeTokenFor, fakeUser, fakeWallet } from './fixtures'
import { renderApp } from './render-app'
import { API, server } from './server'

// The mentor's project list opens (#200).

describe('MENTOR project list', () => {
    it('shows a project', async () => {
        const ok = (data: object) => () => HttpResponse.json(apiResponse(data))
        server.use(
            http.get(`${API}/api/v1/users/${fakeUser.id}`, ok({ ...fakeUser, role: 'MENTOR' })),
            http.get(`${API}/api/v1/notifications/users/${fakeUser.id}`, ok([])),
            http.get(`${API}/api/v1/notifications/users/${fakeUser.id}/unread`, ok([])),
            http.get(`${API}/api/v1/wallets/me`, ok(fakeWallet())),
            http.get(`${API}/api/v1/projects/my-projects`, ok([{ id: 'p1', title: 'Dự án thử', status: 'IN_PROGRESS', mentors: [], talents: [], skills: [] }])),
        )

        renderApp('/mentor/projects', { token: fakeTokenFor('MENTOR') })

        expect(await screen.findByText('Dự án thử', {}, { timeout: 3000 })).toBeInTheDocument()
    })
})
