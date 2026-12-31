import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { useAuthStore } from '@/shared/stores/authStore'
import { apiResponse, fakeTokenFor } from '@/test/fixtures'
import { renderPage } from '@/test/render-app'
import { API, server } from '@/test/server'
import { MilestonePageHeader } from './MilestonePageHeader'

describe('milestone approval (#369)', () => {
    it('asks first, naming the milestone and amount', async () => {
        let approvals = 0
        server.use(
            http.get(`${API}/api/v1/*`, () => HttpResponse.json(apiResponse({}))),
            http.all(`${API}/api/v1/*`, () => {
                approvals += 1
                return HttpResponse.json(apiResponse(null))
            }),
        )
        const milestone = { id: 'm1', projectId: 'p1', status: 'PENDING', title: 'Giai đoạn 1', budget: 5000, startDate: '2026-01-01', endDate: '2026-02-01' }
        const { user } = renderPage(
            () => <MilestonePageHeader milestone={milestone as never} />,
            '/company-manage/projects/p1/m1',
        )
        useAuthStore.getState().setTokens(fakeTokenFor('COMPANY'), 'fake-refresh-token')

        await user.click(await screen.findByRole('button', { name: 'Phê duyệt' }))

        expect(screen.getByRole('alertdialog')).toHaveTextContent('"Giai đoạn 1" với ngân sách 5.000 VND')
        expect(approvals).toBe(0)
        await user.click(screen.getByRole('button', { name: 'Phê duyệt cột mốc' }))
        expect(await screen.findByText('Milestone đã được phê duyệt')).toBeInTheDocument()
        expect(approvals).toBe(1)
    })
})
