import { screen, waitFor } from '@testing-library/react'
import { useQuery } from '@tanstack/react-query'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { projectKeys } from '@/features/projects/api/queryKeys'
import { apiResponse } from '@/test/fixtures'
import { renderPage } from '@/test/render-app'
import { API, server } from '@/test/server'
import { SubmitReportModal } from './SubmitReportModal'

describe('SubmitReportModal (#358)', () => {
    it('says what is missing and refreshes the milestone report list', async () => {
        let reads = 0
        server.use(
            http.get(`${API}/api/v1/*`, () => HttpResponse.json(apiResponse([]))),
            http.post(`${API}/api/v1/reports/for-lab-admin`, () => HttpResponse.json(apiResponse(null))),
        )
        function Page() {
            useQuery({ queryKey: projectKeys.getProjectMilestoneReports('m1'), queryFn: () => ++reads })
            return <SubmitReportModal isOpen onClose={() => {}} onSuccess={() => {}} projectId="p1" milestoneId="m1" />
        }
        const { user } = renderPage(Page, '/mentor/projects/p1')

        expect(await screen.findByText('Nhập nội dung báo cáo để nộp.')).toBeInTheDocument()
        await user.type(screen.getByPlaceholderText(/Mô tả các công việc/), 'Xong')
        await user.click(screen.getByRole('button', { name: 'Nộp Báo cáo' }))

        await waitFor(() => expect(reads).toBe(2))
    })
})
