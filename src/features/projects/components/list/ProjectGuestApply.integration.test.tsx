import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { apiResponse } from '@/test/fixtures'
import { renderApp } from '@/test/render-app'
import { API, server } from '@/test/server'
import { mockOtherPages } from '@/test/systemTemplates'

const project = (id: string) => ({
    projectId: id,
    projectName: `Dự án ${id}`,
    description: '',
    startDate: '2026-01-01',
    endDate: '2026-03-01',
    currentApplicants: 0,
    mentors: [],
    skills: [],
})

describe('guest apply (#354)', () => {
    it('leads to sign-in and back to the same project', async () => {
        mockOtherPages()
        server.use(
            http.get(`${API}/api/v1/projects/hiring`, () =>
                HttpResponse.json(apiResponse({ data: [project('p1'), project('p2')], hasNext: false, totalPages: 1 })),
            ),
        )
        const { user, router } = renderApp('/projects?project=p2', { signedIn: false })

        expect(await screen.findByRole('heading', { level: 2, name: 'Dự án p2' }, { timeout: 5000 })).toBeInTheDocument()
        await user.click(screen.getByRole('button', { name: 'Đăng nhập để ứng tuyển' }))

        await waitFor(() => expect(router.state.location.pathname).toBe('/sign-in'))
        expect(router.state.location.search).toMatchObject({ redirect: '/projects?project=p2' })
    })
})
