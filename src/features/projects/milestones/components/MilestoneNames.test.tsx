import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { apiResponse } from '@/test/fixtures'
import { renderPage } from '@/test/render-app'
import { API, server } from '@/test/server'
import { MilestonePageHeader } from './MilestonePageHeader'

describe('milestone page header (#356)', () => {
    it('names the project and the milestone', async () => {
        server.use(
            http.get(`${API}/api/v1/projects/p1`, () => HttpResponse.json(apiResponse({ id: 'p1', title: 'Dự án thử' }))),
            http.get(`${API}/api/v1/*`, () => HttpResponse.json(apiResponse({}))),
        )
        const milestone = { id: 'm1', projectId: 'p1', status: 'ON_GOING', title: 'Giai đoạn 1', budget: 1, startDate: '2026-01-01', endDate: '2026-02-01' }
        renderPage(() => <MilestonePageHeader milestone={milestone as never} />, '/company-manage/projects/p1/m1')

        expect(await screen.findByText(/Dự án thử/)).toBeInTheDocument()
        expect(screen.getByRole('heading', { name: 'Giai đoạn 1' })).toBeInTheDocument()
    })
})
