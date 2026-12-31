import { screen, waitFor, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiResponse, fakeTokenFor, fakeUser } from '@/test/fixtures'
import { renderApp } from '@/test/render-app'
import { API, server } from '@/test/server'
import { hold, mockOtherPages, mockSession } from '@/test/systemTemplates'
import { nth } from '@/test/nth'

// Characterisation of company approval: what the screen does today (#185).

const COMPANY_ID = 'company-test-1'
const PATH = `/lab-admin/companies/${COMPANY_ID}`
const APPROVED = 'Đã phê duyệt yêu cầu thành công!'
const REQUESTED = 'Yêu cầu cập nhật đã được gửi thành công!'
const LOCKED = /bạn không thể chỉnh sửa hoặc phê duyệt lúc này/

const fakeCompany = (status: string) => ({
    id: COMPANY_ID,
    name: 'Công ty Thử Nghiệm',
    email: 'congty@example.test',
    taxCode: '0000000000',
    address: 'Địa chỉ thử',
    phone: '0000000000',
    status,
    contactPersonName: 'Người Liên Hệ Thử',
    contactPersonEmail: 'lienhe@example.test',
    contactPersonPhone: '0000000001',
    createdAt: '2026-03-01T08:00:00',
    getCompanyDocumentResponses: [
        { id: 'doc-1', fileUrl: 'https://files.example.test/abc_giay-phep.pdf', type: 'BUSINESS_LICENSE' },
    ],
})

const item = (id: string, content: string, required: boolean, displayOrder: number, extra = {}) => ({
    id,
    content,
    required,
    displayOrder,
    ...extra,
})

const fakeTemplate = () => ({
    id: 'template-test-1',
    name: 'Checklist thử',
    description: 'Mô tả checklist thử',
    entityType: 'COMPANY_REGISTRATION',
    createdAt: '2026-03-01T08:00:00',
    groups: [
        {
            id: 'g1',
            title: 'Nhóm một',
            items: [item('i2', 'Mục tùy chọn', false, 2), item('i1', 'Mục bắt buộc một', true, 1)],
        },
        { id: 'g2', title: 'Nhóm hai', items: [item('i3', 'Mục bắt buộc hai', true, 1)] },
    ],
})

let status: string
let templates: unknown[]
let storedChecks: { id: string; checked: boolean }[] | undefined
let searches: unknown[]
let reviews: unknown[]
let companyReads: number

beforeEach(() => {
    status = 'PENDING'
    templates = [fakeTemplate()]
    storedChecks = undefined
    searches = []
    reviews = []
    companyReads = 0
})

afterEach(() => {
    vi.restoreAllMocks()
})

type Reply = () => Response | null | Promise<Response | null>

function mockApi(role: string, review: Reply = () => null) {
    mockOtherPages()
    mockSession(role)
    server.use(
        http.get(`${API}/api/v1/companies/${COMPANY_ID}`, () => {
            companyReads += 1
            return HttpResponse.json(apiResponse(fakeCompany(status)))
        }),
        http.get(`${API}/api/v1/companies/${COMPANY_ID}/checklists`, () =>
            HttpResponse.json(apiResponse(storedChecks ? { checklists: storedChecks } : {})),
        ),
        http.post(`${API}/api/v1/checklist-templates/search`, async ({ request }) => {
            searches.push(await request.json())
            return HttpResponse.json(apiResponse(templates))
        }),
        http.post(`${API}/api/v1/companies/review`, async ({ request }) => {
            const body = (await request.json()) as { status: string }
            reviews.push(body)
            const reply = await review()
            if (reply) return reply
            status = body.status
            return HttpResponse.json(apiResponse({}))
        }),
    )
}

async function open(role = 'LAB_ADMIN', review?: Reply) {
    mockApi(role, review)
    const app = renderApp(PATH, { token: fakeTokenFor(role) })
    await screen.findByRole('heading', { name: 'Phê duyệt thông tin công ty' })
    return app
}

const approveButton = () => screen.getByRole('button', { name: /^Phê duyệt$|Đang phê duyệt/ })
const requestButton = () => screen.getByRole('button', { name: 'Yêu cầu cập nhật thông tin' })
const rows = () => screen.getAllByRole('listitem').filter((li) => within(li).queryByRole('checkbox'))
const checkbox = (content: string) =>
    within(rows().find((li) => li.textContent?.startsWith(content))!).getByRole('checkbox')
const dialog = () => screen.getByRole('alertdialog')

async function tick(user: UserEvent, ...contents: string[]) {
    for (const content of contents) await user.click(checkbox(content))
}

const checklistBody = (reviewStatus: string, notes: string, checked: [boolean, boolean, boolean]) => ({
    status: reviewStatus,
    createChecklistRequest: {
        templateId: 'template-test-1',
        companyId: COMPANY_ID,
        assigneeId: fakeUser.id,
        status: reviewStatus,
        notes,
        // Items go out in display order within each group.
        items: ['i1', 'i2', 'i3'].map((templateItemId, index) => ({
            templateItemId,
            completedById: fakeUser.id,
            isChecked: checked[index],
        })),
    },
})

describe('what the reviewer sees', () => {
    it('shows the company, its document and the checklist in display order', async () => {
        await open()

        expect(screen.getByDisplayValue('Công ty Thử Nghiệm')).toBeDisabled()
        expect(screen.getByDisplayValue('lienhe@example.test')).toBeDisabled()
        expect(screen.getByRole('link', { name: 'giay-phep.pdf' })).toHaveAttribute(
            'href',
            'https://files.example.test/abc_giay-phep.pdf',
        )
        expect(rows().map((li) => li.textContent)).toEqual([
            'Mục bắt buộc một*',
            'Mục tùy chọn',
            'Mục bắt buộc hai*',
        ])
        expect(searches).toEqual([
            {
                filters: [
                    { key: 'entityType', operator: 'EQUAL', value: 'COMPANY_REGISTRATION', valueTo: {} },
                ],
                sorts: [],
                page: null,
                size: null,
            },
        ])
    })

    it('does not show the approval screen for an ACTIVE company', async () => {
        status = 'ACTIVE'
        mockApi('LAB_ADMIN')

        renderApp(PATH, { token: fakeTokenFor('LAB_ADMIN') })

        await waitFor(() => expect(companyReads).toBe(1))
        expect(await screen.findByRole('tab', { name: 'Tổng quan' })).toBeInTheDocument()
        expect(screen.queryByRole('button', { name: 'Phê duyệt' })).not.toBeInTheDocument()
    })
})

describe('checklist gating (LAB_ADMIN, PENDING)', () => {
    it('allows approval only when every required item is checked', async () => {
        const { user } = await open()
        expect(approveButton()).toBeDisabled()
        expect(requestButton()).toBeEnabled()

        await tick(user, 'Mục bắt buộc một', 'Mục tùy chọn')
        expect(approveButton()).toBeDisabled()

        await tick(user, 'Mục bắt buộc hai')
        expect(approveButton()).toBeEnabled()
        // With nothing required left, an update can no longer be requested.
        expect(requestButton()).toBeDisabled()

        await tick(user, 'Mục bắt buộc hai')
        expect(approveButton()).toBeDisabled()
        expect(requestButton()).toBeEnabled()
    })

    it('starts from the checks stored for the company', async () => {
        storedChecks = [
            { id: 'i1', checked: true },
            { id: 'i3', checked: true },
        ]
        await open()

        await waitFor(() => expect(approveButton()).toBeEnabled())
        expect(checkbox('Mục bắt buộc một')).toBeChecked()
        expect(checkbox('Mục tùy chọn')).not.toBeChecked()
    })

    // The screen does not read isDeleted, unlike the checklist configuration screen.
    it('still shows and requires an item marked as deleted', async () => {
        const template = fakeTemplate()
        nth(template.groups, 1).items.push(item('ix', 'Mục đã xóa', true, 2, { isDeleted: true }))
        templates = [template]
        const { user } = await open()

        await tick(user, 'Mục bắt buộc một', 'Mục bắt buộc hai')

        expect(checkbox('Mục đã xóa')).toBeInTheDocument()
        expect(approveButton()).toBeDisabled()
    })

    it('enables approval when there is no checklist, but the click only fails', async () => {
        templates = []
        vi.spyOn(console, 'error').mockImplementation(() => {})
        const { user } = await open()
        expect(approveButton()).toBeEnabled()

        await user.click(approveButton())

        expect(await screen.findByText(/^Gửi yêu cầu thất bại, Cannot read/)).toBeInTheDocument()
        expect(reviews).toEqual([])
    })
})

describe('approving', () => {
    async function readyToApprove(review?: Reply) {
        const app = await open('LAB_ADMIN', review)
        await tick(app.user, 'Mục bắt buộc một', 'Mục bắt buộc hai')
        return app
    }

    it('sends ACTIVE with every item, stays on the company and shows it as active', async () => {
        const { user, router } = await readyToApprove()

        await user.click(approveButton())

        expect(await screen.findByText(APPROVED)).toBeInTheDocument()
        expect(reviews).toEqual([checklistBody('ACTIVE', '', [true, false, true])])
        // The company is read again, now ACTIVE, so the approval screen is replaced.
        expect(await screen.findByRole('tab', { name: 'Tổng quan' })).toBeInTheDocument()
        expect(router.state.location.pathname.replace(/\/$/, '')).toBe(PATH)
    })

    it.each([
        [500, 'Gửi yêu cầu thất bại, Request failed with status code 500'],
        [403, 'Gửi yêu cầu thất bại, Request failed with status code 403'],
    ])('stays on the page with the checks kept on a %i', async (code, message) => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        const { user, router } = await readyToApprove(() =>
            HttpResponse.json({ message: 'Lỗi thử' }, { status: code }),
        )

        await user.click(approveButton())

        expect(await screen.findByText(message)).toBeInTheDocument()
        expect(screen.queryByText(APPROVED)).not.toBeInTheDocument()
        expect(router.state.location.pathname.replace(/\/$/, '')).toBe(PATH)
        expect(checkbox('Mục bắt buộc một')).toBeChecked()
        expect(approveButton()).toBeEnabled()
    })

    // The button is not disabled while the request is pending.
    it('sends a second approval on a second click', async () => {
        const { held, release } = hold()
        const { user } = await readyToApprove(async () => {
            await held
            return null
        })

        try {
            await user.click(approveButton())
            await waitFor(() => expect(reviews).toHaveLength(1))
            expect(approveButton()).toHaveTextContent('Đang phê duyệt...')
            expect(approveButton()).toBeEnabled()

            await user.click(approveButton())
            await waitFor(() => expect(reviews).toHaveLength(2))
        } finally {
            release()
        }
        await waitFor(() => expect(screen.getAllByText(APPROVED)).toHaveLength(2))
    })
})

describe('requesting an update', () => {
    const openDialog = async (user: UserEvent) => {
        await user.click(requestButton())
        return within(dialog())
    }

    it('lists the unchecked required items', async () => {
        const { user } = await open()
        await tick(user, 'Mục bắt buộc một')

        const box = await openDialog(user)

        expect(box.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Mục bắt buộc hai'])
    })

    it('sends nothing on cancel and forgets the note', async () => {
        const { user } = await open()
        let box = await openDialog(user)
        await user.type(box.getByRole('textbox', { name: 'Ghi chú thêm' }), 'Ghi chú thử')

        await user.click(box.getByRole('button', { name: 'Hủy' }))
        box = await openDialog(user)

        expect(box.getByRole('textbox', { name: 'Ghi chú thêm' })).toHaveValue('')
        expect(reviews).toEqual([])
    })

    it('sends UPDATE_REQUIRED with the note, then locks the screen', async () => {
        const { user, router } = await open()
        await tick(user, 'Mục tùy chọn')
        const box = await openDialog(user)
        await user.type(box.getByRole('textbox', { name: 'Ghi chú thêm' }), 'Bổ sung giấy phép')
        storedChecks = [{ id: 'i2', checked: true }]

        await user.click(box.getByRole('button', { name: 'Gửi yêu cầu' }))

        expect(await screen.findByText(REQUESTED)).toBeInTheDocument()
        expect(reviews).toEqual([
            checklistBody('UPDATE_REQUIRED', 'Bổ sung giấy phép', [false, true, false]),
        ])
        expect(await screen.findByText(LOCKED)).toBeInTheDocument()
        expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
        expect(router.state.location.pathname.replace(/\/$/, '')).toBe(PATH)
    })

    it('can be sent without a note', async () => {
        const { user } = await open()
        const box = await openDialog(user)

        await user.click(box.getByRole('button', { name: 'Gửi yêu cầu' }))

        await waitFor(() =>
            expect(reviews).toEqual([checklistBody('UPDATE_REQUIRED', '', [false, false, false])]),
        )
    })

    it('keeps the dialog and the note on a 500', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        const { user } = await open('LAB_ADMIN', () => HttpResponse.json({}, { status: 500 }))
        const box = await openDialog(user)
        await user.type(box.getByRole('textbox', { name: 'Ghi chú thêm' }), 'Ghi chú thử')

        await user.click(box.getByRole('button', { name: 'Gửi yêu cầu' }))

        expect(
            await screen.findByText('Gửi yêu cầu thất bại, Request failed with status code 500'),
        ).toBeInTheDocument()
        expect(screen.queryByText(REQUESTED)).not.toBeInTheDocument()
        expect(box.getByRole('textbox', { name: 'Ghi chú thêm' })).toHaveValue('Ghi chú thử')
    })

    // The confirm button is not disabled while the request is pending.
    it('sends a second request on a second click', async () => {
        const { held, release } = hold()
        const { user } = await open('LAB_ADMIN', async () => {
            await held
            return null
        })
        const box = await openDialog(user)

        try {
            await user.click(box.getByRole('button', { name: 'Gửi yêu cầu' }))
            await waitFor(() => expect(reviews).toHaveLength(1))

            await user.click(box.getByRole('button', { name: /Đang gửi/ }))
            await waitFor(() => expect(reviews).toHaveLength(2))
        } finally {
            release()
        }
        await waitFor(() => expect(screen.getAllByText(REQUESTED)).toHaveLength(2))
    })
})

describe('who may act', () => {
    it('lets a SYSTEM_ADMIN view but not check, approve or request', async () => {
        await open('SYSTEM_ADMIN')

        for (const content of ['Mục bắt buộc một', 'Mục tùy chọn', 'Mục bắt buộc hai']) {
            expect(checkbox(content)).toBeDisabled()
        }
        expect(screen.queryByRole('button', { name: 'Phê duyệt' })).not.toBeInTheDocument()
        expect(
            screen.queryByRole('button', { name: 'Yêu cầu cập nhật thông tin' }),
        ).not.toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Quay lại' })).toBeEnabled()
        // Says the company is updating, although it is PENDING.
        expect(screen.getByText(LOCKED)).toBeInTheDocument()
        expect(reviews).toEqual([])
    })

    it.each([
        ['MENTOR', '/mentor'],
        ['COMPANY', '/company-manage'],
        ['USER', '/talent'],
    ])('sends a %s away before the company is read', async (role, home) => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        vi.spyOn(console, 'warn').mockImplementation(() => {})
        mockApi(role)

        const { router } = renderApp(PATH, { token: fakeTokenFor(role) })

        await waitFor(() => expect(router.state.location.pathname.replace(/\/$/, '')).toBe(home))
        expect(companyReads).toBe(0)
    })
})

describe('a company already in UPDATE_REQUIRED', () => {
    it('shows the stored checks and allows no action', async () => {
        status = 'UPDATE_REQUIRED'
        storedChecks = [
            { id: 'i1', checked: true },
            { id: 'i3', checked: true },
        ]
        await open()

        expect(await screen.findByText(LOCKED)).toBeInTheDocument()
        expect(screen.getByText('Công ty đang trong quá trình cập nhật thông tin.')).toBeInTheDocument()
        expect(checkbox('Mục bắt buộc một')).toBeChecked()
        expect(checkbox('Mục bắt buộc một')).toBeDisabled()
        expect(approveButton()).toBeDisabled()
        expect(requestButton()).toBeDisabled()
    })
})
