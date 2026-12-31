import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderPage } from '@/test/render-app'
import { ReportDetailModal } from './ReportDetailModal'

describe('report attachments (#371)', () => {
    it('shows the file name, linking to the file', async () => {
        const url = 'https://files.example.test/a/b%C3%A1o%20c%C3%A1o.pdf?sig=1'
        const report = { id: 'r1', content: '', attachmentsUrl: [url], status: 'APPROVED', reportType: 'MILESTONE_REPORT', createdAt: '2026-01-01' }
        renderPage(
            () => (
                <ReportDetailModal isOpen onClose={() => {}} report={report as never} isCompany={false} onApprove={() => {}} onRequestChanges={() => {}} milestoneId="m1" />
            ),
            '/mentor/projects/p1',
        )

        expect(await screen.findByRole('link', { name: 'báo cáo.pdf' })).toHaveAttribute('href', url)
    })
})
