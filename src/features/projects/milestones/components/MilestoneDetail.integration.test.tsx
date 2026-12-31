import { screen, waitFor, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MilestoneStatus } from '@/features/projects/milestones/api'
import { apiResponse, fakeTokenFor } from '@/test/fixtures'
import { renderApp, renderPage } from '@/test/render-app'
import { API, server } from '@/test/server'
import { mockSession } from '@/test/systemTemplates'
import MilestoneDetailPage from './MilestoneDetailPage'

// The milestone page: releasing money and the actions whose reload keys are nested (#176),
// then the money status shown to each role (#178).

const MILESTONE_URL = `${API}/api/v1/project-milestones/ms-1`
const EXTENSIONS_URL = `${MILESTONE_URL}/extension-requests`
const CALCULATE_URL = `${API}/api/v1/disbursement/calculate`
const EXECUTE_URL = `${API}/api/v1/disbursement/execute/disb-1`
const MENTOR_URL = `${API}/api/v1/milestone-members/mentor`

const RELEASE_BUTTON = /^Giải ngân [\d.]/
const RELEASED = 'Giải ngân thành công!'

const fakeMilestone = (overrides: Record<string, unknown> = {}) => ({
    id: 'ms-1',
    projectId: 'project-1',
    title: 'Cột mốc thử',
    description: 'Mô tả cột mốc thử',
    budget: 10_000_000,
    status: 'PAID',
    startDate: '2026-03-01',
    endDate: '2026-03-10',
    mentors: [{ userId: 'mentor-1', name: 'Mentor Thử', email: 'm1@example.test', isLeader: true }],
    talents: [{ userId: 'talent-1', name: 'Talent Thử', email: 't1@example.test', isLeader: true }],
    ...overrides,
})

const fakeExtension = (overrides: Record<string, unknown> = {}) => ({
    id: 'ext-1',
    milestoneId: 'ms-1',
    requestedEndDate: '2026-03-20',
    currentEndDate: '2026-03-10',
    requestReason: 'Lý do thử',
    status: 'PENDING',
    createdAt: '2026-03-01T08:00:00',
    ...overrides,
})

let milestone = fakeMilestone()
let extensions: ReturnType<typeof fakeExtension>[] = []
let milestoneReads = 0
let extensionReads = 0
let sent: { method: string; path: string; body: unknown }[] = []

const ok = () => HttpResponse.json(apiResponse(null))
const failure = (status: number) => () =>
    HttpResponse.json({ message: 'Lỗi máy chủ thử' }, { status })

const record = async (request: Request) => {
    const text = await request.text()
    sent.push({
        method: request.method,
        path: new URL(request.url).pathname,
        body: text ? JSON.parse(text) : null,
    })
}

type Replies = {
    calculate?: () => Response | Promise<Response>
    execute?: () => Response | Promise<Response>
    createExtension?: () => Response | Promise<Response>
    updateExtension?: () => Response | Promise<Response>
    addMentor?: () => Response | Promise<Response>
}

/** An accepted write changes what the next read returns. */
function mockMilestone(role: string, replies: Replies = {}) {
    mockSession(role)
    const write = async (request: Request, reply: () => Response | Promise<Response>, apply: () => void) => {
        await record(request)
        const response = await reply()
        if (response.ok) apply()
        return response
    }
    server.use(
        http.get(`${API}/api/v1/projects/project-1`, () =>
            HttpResponse.json(apiResponse({ id: 'project-1', title: 'Dự án thử' })),
        ),
        http.get(`${API}/api/v1/wallets/me`, () => HttpResponse.json(apiResponse({ balance: 0 }))),
        http.get(MILESTONE_URL, () => {
            milestoneReads += 1
            return HttpResponse.json(apiResponse(milestone))
        }),
        http.get(`${API}/api/v1/disbursement/preview`, () =>
            HttpResponse.json(
                apiResponse({
                    systemFee: 1_000_000,
                    mentorLeader: { amount: 2_000_000 },
                    talentLeader: { amount: 7_000_000 },
                }),
            ),
        ),
        http.get(`${API}/api/v1/projects/project-1/project-members`, () =>
            HttpResponse.json(
                apiResponse([
                    {
                        projectMemberId: 'pm-2',
                        userId: 'mentor-2',
                        fullName: 'Mentor Mới',
                        email: 'm2@example.test',
                        avatarUrl: '',
                        roleName: 'MENTOR',
                    },
                ]),
            ),
        ),
        http.get(EXTENSIONS_URL, () => {
            extensionReads += 1
            return HttpResponse.json(apiResponse({ data: extensions }))
        }),
        http.post(CALCULATE_URL, ({ request }) =>
            write(
                request,
                replies.calculate ??
                    (() => HttpResponse.json(apiResponse({ disbursementId: 'disb-1' }))),
                () => {},
            ),
        ),
        http.post(EXECUTE_URL, ({ request }) =>
            write(request, replies.execute ?? ok, () => {
                milestone = { ...milestone, status: 'DISTRIBUTED' }
            }),
        ),
        http.post(EXTENSIONS_URL, ({ request }) =>
            write(request, replies.createExtension ?? ok, () => {
                extensions = [fakeExtension()]
            }),
        ),
        http.patch(`${EXTENSIONS_URL}/ext-1`, ({ request }) =>
            write(request, replies.updateExtension ?? ok, () => {
                extensions = [fakeExtension({ status: 'APPROVED' })]
                milestone = { ...milestone, endDate: '2026-03-20' }
            }),
        ),
        http.post(MENTOR_URL, ({ request }) =>
            write(request, replies.addMentor ?? ok, () => {
                milestone = {
                    ...milestone,
                    mentors: [
                        ...milestone.mentors,
                        {
                            userId: 'mentor-2',
                            name: 'Mentor Mới',
                            email: 'm2@example.test',
                            isLeader: false,
                        },
                    ],
                }
            }),
        ),
    )
}

function openPage(role: 'COMPANY' | 'MENTOR') {
    const base = role === 'COMPANY' ? '/company-manage' : '/mentor'
    return renderApp(`${base}/projects/project-1/ms-1?companyId=company-1`, { token: fakeTokenFor(role) })
}

const releaseButton = () => screen.queryByRole('button', { name: RELEASE_BUTTON })

async function confirmRelease(user: UserEvent) {
    const open = await screen.findByRole('button', { name: RELEASE_BUTTON })
    await waitFor(() => expect(open).toBeEnabled())
    await user.click(open)
    await user.click(screen.getByRole('button', { name: 'Xác nhận Giải ngân' }))
}

beforeEach(() => {
    milestone = fakeMilestone()
    extensions = []
    milestoneReads = 0
    extensionReads = 0
    sent = []
})

afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
})

describe('milestone page: release', () => {
    it('sends calculate then execute once and reports success', async () => {
        mockMilestone('COMPANY')
        const { user } = openPage('COMPANY')

        await confirmRelease(user)

        expect(await screen.findByText(RELEASED)).toBeInTheDocument()
        await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
        expect(sent).toEqual([
            {
                method: 'POST',
                path: '/api/v1/disbursement/calculate',
                body: {
                    projectId: 'project-1',
                    milestoneId: 'ms-1',
                    mentorLeaderId: 'mentor-1',
                    talentLeaderId: 'talent-1',
                    totalAmount: 10_000_000,
                },
            },
            { method: 'POST', path: '/api/v1/disbursement/execute/disb-1', body: {} },
        ])
    })

    it('reads the milestone again and stops offering the release', async () => {
        mockMilestone('COMPANY')
        const { user } = openPage('COMPANY')

        await confirmRelease(user)
        await screen.findByText(RELEASED)

        await waitFor(() => expect(releaseButton()).not.toBeInTheDocument())
        expect(screen.getByText('Tiền đã chuyển về ví các bên')).toBeInTheDocument()
        expect(milestoneReads).toBeGreaterThan(1)
    })

    it.each([
        ['calculate', { calculate: failure(500) }, ['/api/v1/disbursement/calculate']],
        [
            'execute',
            { execute: failure(500) },
            ['/api/v1/disbursement/calculate', '/api/v1/disbursement/execute/disb-1'],
        ],
    ])('when %s fails, claims no success and keeps the release', async (_step, replies, paths) => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        mockMilestone('COMPANY', replies)
        const { user } = openPage('COMPANY')

        await confirmRelease(user)

        expect(
            await screen.findByText('Request failed with status code 500'),
        ).toBeInTheDocument()
        expect(screen.queryByText(RELEASED)).not.toBeInTheDocument()
        expect(sent.map((request) => request.path)).toEqual(paths)
        // The dialog stays, so the user sees what failed and can cancel or retry.
        expect(screen.getByRole('alertdialog')).toBeInTheDocument()
        await user.click(screen.getByRole('button', { name: 'Hủy' }))
        expect(releaseButton()).toBeEnabled()
        expect(screen.queryByText('Tiền đã chuyển về ví các bên')).not.toBeInTheDocument()
    })
})

describe('milestone page: release confirmation', () => {
    it('cannot be closed or confirmed again while sending', async () => {
        let finish = () => {}
        const held = new Promise<void>((resolve) => (finish = resolve))
        mockMilestone('COMPANY', {
            execute: async () => {
                await held
                return ok()
            },
        })
        const { user } = openPage('COMPANY')

        await confirmRelease(user)
        await user.keyboard('{Escape}')

        const dialog = screen.getByRole('alertdialog')
        expect(within(dialog).getByRole('button', { name: 'Đang xử lý...' })).toBeDisabled()
        expect(within(dialog).getByRole('button', { name: 'Hủy' })).toBeDisabled()

        finish()
        await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument())
        expect(sent).toHaveLength(2)
    })

    it('closes with a warning when it is unknown whether the money moved', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        mockMilestone('COMPANY', { execute: () => HttpResponse.error() })
        const { user } = openPage('COMPANY')

        await confirmRelease(user)

        expect(await screen.findByText(/Chưa rõ giao dịch đã được thực hiện/)).toBeInTheDocument()
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    })
})

async function sendExtensionRequest(user: UserEvent) {
    await user.click(await screen.findByRole('button', { name: 'Gia hạn cột mốc' }))
    const dialog = screen.getByRole('dialog', { name: 'Gửi yêu cầu gia hạn milestone' })
    await user.click(within(dialog).getByRole('button', { name: /Chọn ngày kết thúc mới/ }))
    const day = new Date(2026, 2, 20).toLocaleDateString()
    await user.click(document.querySelector(`button[data-day="${day}"]`)!)
    await user.keyboard('{Escape}')
    await user.type(within(dialog).getByRole('textbox'), 'Lý do thử')
    await user.click(within(dialog).getByRole('button', { name: 'Gửi yêu cầu' }))
}

const EXTENSION_SENT = 'Yêu cầu gia hạn đã được gửi thành công'

describe('milestone page: extension request (mentor)', () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ['Date'] })
        vi.setSystemTime(new Date(2026, 2, 1, 9))
        milestone = fakeMilestone({ status: 'ON_GOING' })
    })

    it('sends the request once and reads the milestone again', async () => {
        mockMilestone('MENTOR')
        const { user } = openPage('MENTOR')

        await sendExtensionRequest(user)

        expect(await screen.findByText(EXTENSION_SENT)).toBeInTheDocument()
        await waitFor(() => expect(milestoneReads).toBeGreaterThan(1))
        expect(sent).toEqual([
            {
                method: 'POST',
                path: '/api/v1/project-milestones/ms-1/extension-requests',
                body: {
                    milestoneId: 'ms-1',
                    requestedEndDate: '2026-03-20',
                    currentEndDate: '2026-03-10',
                    requestReason: 'Lý do thử',
                },
            },
        ])
    })

    it('reads the open request list again and shows the new request', async () => {
        mockMilestone('MENTOR')
        const { user } = openPage('MENTOR')
        await user.click(await screen.findByRole('tab', { name: 'Yêu cầu gia hạn' }))
        await screen.findByText('Chưa có yêu cầu gia hạn nào được tạo.')

        await sendExtensionRequest(user)
        await screen.findByText(EXTENSION_SENT)

        expect(await screen.findByText('Đang chờ duyệt')).toBeInTheDocument()
        expect(extensionReads).toBeGreaterThan(1)
    })

    it('on failure, claims no success and keeps the dialog', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        mockMilestone('MENTOR', { createExtension: failure(500) })
        const { user } = openPage('MENTOR')

        await sendExtensionRequest(user)

        await waitFor(() => expect(console.error).toHaveBeenCalled())
        expect(screen.queryByText(EXTENSION_SENT)).not.toBeInTheDocument()
        expect(
            screen.getByRole('dialog', { name: 'Gửi yêu cầu gia hạn milestone' }),
        ).toBeInTheDocument()
        expect(milestoneReads).toBe(1)
    })
})

const APPROVED = 'Yêu cầu gia hạn đã được phê duyệt'

async function approveExtension(user: UserEvent) {
    await user.click(await screen.findByRole('tab', { name: 'Yêu cầu gia hạn' }))
    await user.click(await screen.findByRole('button', { name: 'Phê duyệt' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Phê duyệt' }))
}

describe('milestone page: extension approval (company)', () => {
    beforeEach(() => {
        milestone = fakeMilestone({ status: 'ON_GOING' })
        extensions = [fakeExtension()]
    })

    it('sends the decision once, reads the list again and drops the actions', async () => {
        mockMilestone('COMPANY')
        const { user } = openPage('COMPANY')

        await approveExtension(user)

        expect(await screen.findByText(APPROVED)).toBeInTheDocument()
        expect(await screen.findByText('Đã duyệt')).toBeInTheDocument()
        expect(screen.queryByRole('button', { name: 'Phê duyệt' })).not.toBeInTheDocument()
        expect(sent).toEqual([
            {
                method: 'PATCH',
                path: '/api/v1/project-milestones/ms-1/extension-requests/ext-1',
                body: { status: 'APPROVED', reason: '' },
            },
        ])
    })

    it('reads the milestone again and shows the new end date', async () => {
        mockMilestone('COMPANY')
        const { user } = openPage('COMPANY')

        await approveExtension(user)
        await screen.findByText(APPROVED)

        await waitFor(() => expect(milestoneReads).toBeGreaterThan(1))
        expect(await screen.findByText('20/3/2026')).toBeInTheDocument()
    })

    it('on failure, claims no success and keeps the request pending', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        mockMilestone('COMPANY', { updateExtension: failure(500) })
        const { user } = openPage('COMPANY')

        await approveExtension(user)

        await waitFor(() => expect(console.error).toHaveBeenCalled())
        expect(screen.queryByText(APPROVED)).not.toBeInTheDocument()
        expect(screen.getByText('Đang chờ duyệt')).toBeInTheDocument()
        expect(screen.getByRole('dialog')).toBeInTheDocument()
    })
})

const MENTOR_ADDED = 'Thêm Mentor vào milestone thành công'

async function addMentor(user: UserEvent) {
    const heading = await screen.findByText('Mentors (1)')
    await user.click(within(heading.parentElement!.parentElement!).getByRole('button'))
    await user.click(await screen.findByRole('checkbox'))
    await user.click(screen.getByRole('button', { name: 'Thêm 1 thành viên' }))
}

describe('milestone page: add mentor', () => {
    it('sends the request once, reads the milestone again and stops offering the person', async () => {
        mockMilestone('MENTOR')
        const { user } = openPage('MENTOR')

        await addMentor(user)

        expect(await screen.findByText(MENTOR_ADDED)).toBeInTheDocument()
        const heading = await screen.findByText('Mentors (2)')
        expect(sent).toEqual([
            {
                method: 'POST',
                path: '/api/v1/milestone-members/mentor',
                body: { milestoneId: 'ms-1', projectMemberIds: ['pm-2'] },
            },
        ])
        await user.click(within(heading.parentElement!.parentElement!).getByRole('button'))
        expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
    })

    it('on failure, claims no success', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        mockMilestone('MENTOR', { addMentor: failure(500) })
        const { user } = openPage('MENTOR')

        await addMentor(user)

        expect(await screen.findByText('Thêm thành viên thất bại')).toBeInTheDocument()
        expect(screen.queryByText(MENTOR_ADDED)).not.toBeInTheDocument()
        expect(screen.getByText('Mentors (1)')).toBeInTheDocument()
    })
})

// "student" is the account role USER (glossary).
const VIEWERS = [
    ['mentor', 'MENTOR', 'mentor'],
    ['student', 'USER', 'talent'],
] as const

// Badge labels the financials tab already has. COMPLETED is before the deposit.
const BADGES = ['Chưa ký quỹ', 'Đã ký quỹ', 'Đã giải ngân']

function mockStatusMilestone(status: MilestoneStatus) {
    server.use(
        http.get(`${API}/api/v1/projects/project-test-1`, () =>
            HttpResponse.json(apiResponse({ id: 'project-test-1', title: 'Dự án thử' })),
        ),
        http.get(`${API}/api/v1/wallets/me`, () => HttpResponse.json(apiResponse({ balance: 0 }))),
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

function openStatusPage(role: string, area: string) {
    return renderPage(MilestoneDetailPage, `/${area}/projects/$projectId/$milestoneId`, {
        entry: `/${area}/projects/project-test-1/milestone-test-1`,
        token: fakeTokenFor(role),
    })
}

async function openFinancials(status: MilestoneStatus, role: string, area: string) {
    mockStatusMilestone(status)
    const { user } = openStatusPage(role, area)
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
        mockStatusMilestone(MilestoneStatus.PAID)
        openStatusPage(role, area)
        await screen.findByRole('heading', { name: 'Cột mốc thử' })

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
