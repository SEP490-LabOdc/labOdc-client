import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { apiResponse } from './fixtures'
import { renderApp } from './render-app'
import { API, server } from './server'

vi.mock('@react-oauth/google', () => import('./googleOAuth'))

// The public company pages open and ask for their data (#199).

const PAGES = [
    ['/company', null],
    ['/companies', '/api/v1/companies'],
    ['/companies/c1', '/api/v1/companies/public/c1'],
] as const

describe.each(PAGES)('%s', (path, endpoint) => {
    it('opens', async () => {
        const asked: string[] = []
        server.use(
            http.get(`${API}/*`, ({ request }) => {
                asked.push(new URL(request.url).pathname)
                return HttpResponse.json(apiResponse([]))
            }),
        )

        renderApp(path, { signedIn: false })

        if (endpoint) await waitFor(() => expect(asked.join()).toContain(endpoint), { timeout: 3000 })
        else expect((await screen.findAllByRole('heading', {}, { timeout: 3000 })).length).toBeGreaterThan(0)
        expect(screen.queryByText(/Đã xảy ra lỗi/)).toBeNull()
    })
})
