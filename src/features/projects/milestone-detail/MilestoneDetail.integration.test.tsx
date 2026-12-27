import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { MilestoneStatus } from '@/hooks/api/milestones'
import { apiResponse, fakeTokenFor } from '@/test/fixtures'
import { renderPage } from '@/test/render-app'
import { API, server } from '@/test/server'
import MilestoneDetailPage from '.'

// "student" is the account role USER (glossary).
const VIEWERS = [
    ['mentor', 'MENTOR', 'mentor'],
    ['student', 'USER', 'talent'],
] as const

// Badge labels the financials tab already has. COMPLETED is before the deposit.
const BADGES = ['Chưa ký quỹ', 'Đã ký quỹ', 'Đã giải ngân']

function mockMilestone(status: MilestoneStatus) {
    server.use(
        http.get(`${API}/api/v1/project-milestones/milestone-test-1`, () =>
            HttpResponse.json(
                apiResponse({
                    id: 'milestone-test-1',
                    projectId: 'project-test-1',
                    projectName: 'Dự án thử',
                    title: 'Cột mốc thử',
                    description: '',
                    budget: 10_000_000,
                    startDate: '2026-01-01',
                    endDate: '2026-02-01',
                    status,
                    mentors: [],
                    talents: [],
                    attachments: [],
                }),
            ),
        ),
        // No preview: the screen falls back to its placeholder split.
        http.get(`${API}/api/v1/disbursement/preview`, () => HttpResponse.json(apiResponse(null))),
        http.get(`${API}/api/v1/projects/project-test-1/project-members`, () =>
            HttpResponse.json(apiResponse([])),
        ),
    )
}

function openPage(role: string, area: string) {
    return renderPage(MilestoneDetailPage, `/${area}/projects/$projectId/$milestoneId`, {
        entry: `/${area}/projects/project-test-1/milestone-test-1`,
        token: fakeTokenFor(role),
    })
}

async function openFinancials(status: MilestoneStatus, role: string, area: string) {
    mockMilestone(status)
    const { user } = openPage(role, area)
    await user.click(await screen.findByRole('tab', { name: 'Phân bổ' }))
    const panel = await screen.findByRole('tabpanel', { name: 'Phân bổ' })
    await within(panel).findByText('Chi tiết Phân bổ Milestone')
    return within(panel)
}

const shownBadges = (panel: ReturnType<typeof within>) =>
    BADGES.filter((label) => panel.queryByText(label))

describe.each(VIEWERS)('milestone page for a %s', (_name, role, area) => {
    // APPROVED CHANGE (#178)
    it('PAID: the page does not say the money was received', async () => {
        mockMilestone(MilestoneStatus.PAID)
        openPage(role, area)
        await screen.findByText('Chi tiết Milestone')

        expect(screen.queryAllByText(/Bạn đã nhận|Đã nhận tiền/)).toHaveLength(0)
    })

    it('COMPLETED: the financials tab shows no deposit and nothing transferred', async () => {
        const panel = await openFinancials(MilestoneStatus.COMPLETED, role, area)

        expect(shownBadges(panel)).toEqual(['Chưa ký quỹ'])
        expect(panel.queryByText(/Đã chuyển về ví/)).not.toBeInTheDocument()
    })

    it.each([
        MilestoneStatus.PENDING,
        MilestoneStatus.PENDING_START,
        MilestoneStatus.UPDATE_REQUIRED,
        MilestoneStatus.ON_GOING,
        MilestoneStatus.PENDING_COMPLETED,
    ])('%s: the financials tab shows no deposit and no release', async (status) => {
        const panel = await openFinancials(status, role, area)

        expect(panel.queryByText('Đã ký quỹ')).not.toBeInTheDocument()
        expect(panel.queryByText('Đã giải ngân')).not.toBeInTheDocument()
        expect(panel.queryByText(/Đã chuyển về ví/)).not.toBeInTheDocument()
    })

    // APPROVED CHANGE (#178)
    it('PAID: the financials tab shows the deposit', async () => {
        const panel = await openFinancials(MilestoneStatus.PAID, role, area)

        expect(shownBadges(panel)).toEqual(['Đã ký quỹ'])
    })

    it('PAID: the financials tab shows nothing transferred', async () => {
        const panel = await openFinancials(MilestoneStatus.PAID, role, area)

        expect(panel.queryByText(/Đã chuyển về ví/)).not.toBeInTheDocument()
    })

    // APPROVED CHANGE (#178)
    it('DISTRIBUTED: the financials tab shows the release and the transfers', async () => {
        const panel = await openFinancials(MilestoneStatus.DISTRIBUTED, role, area)

        expect(shownBadges(panel)).toEqual(['Đã giải ngân'])
        expect(panel.getAllByText(/Đã chuyển về ví/)).toHaveLength(2)
    })
})

describe('milestone page for a company', () => {
    it.each([
        [MilestoneStatus.COMPLETED, 'Chưa ký quỹ'],
        [MilestoneStatus.PAID, 'Đã ký quỹ'],
        [MilestoneStatus.DISTRIBUTED, 'Đã giải ngân'],
    ])('%s: the financials tab badge reads "%s"', async (status, badge) => {
        const panel = await openFinancials(status, 'COMPANY', 'company-manage')

        expect(shownBadges(panel)).toEqual([badge])
    })
})
