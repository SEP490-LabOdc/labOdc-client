import { screen, waitFor, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import FileSaver from 'file-saver'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Report } from '../api/types'
import { apiResponse, fakeAccessToken, fakeUser } from '@/test/fixtures'
import { renderApp } from '@/test/render-app'
import { API, server } from '@/test/server'
import { nth } from '@/test/nth'

// Characterisation: what the screen does today, before it moves (#194).

vi.mock('file-saver', () => ({ default: { saveAs: vi.fn() } }))

const LIST_URL = `${API}/api/v1/reports/for-lab-admin`
const FILE_URL = `${API}/files/bao-cao-thu.pdf`

const report = (n: number, overrides: Partial<Report> = {}): Report => ({
    id: `report-${n}`,
    projectId: `project-${n}`,
    projectName: `Dự án thử ${n}`,
    reporterId: `reporter-${n}`,
    reporterName: `Người Nộp ${n}`,
    reporterEmail: `nguoinop${n}@example.test`,
    reporterAvatar: '',
    reportType: 'WEEKLY_REPORT',
    status: 'PENDING_ADMIN_CHECK',
    content: `Nội dung báo cáo ${n}`,
    attachmentsUrl: [],
    reportingDate: '2026-03-05',
    createdAt: '2026-03-05T08:09:00',
    feedback: '',
    milestoneId: `milestone-${n}`,
    milestoneTitle: `Cột mốc ${n}`,
    companyId: `company-${n}`,
    companyName: `Công ty Thử ${n}`,
    companyLogo: '',
    companyEmail: `congty${n}@example.test`,
    userCompanyId: `user-company-${n}`,
    userCompanyEmail: `daidien${n}@example.test`,
    userCompanyAvatar: '',
    ...overrides,
})

const secondReport = () =>
    report(2, {
        reporterEmail: '',
        reportType: 'MILESTONE_REPORT',
        status: 'ADMIN_REJECTED',
        companyName: '',
        userCompanyId: '',
    })

let stored: Report[] = []
let listReads: string[] = []
let sent: { method: string; path: string; body: string; authorization: string | null }[] = []

type Reply = () => Response | Promise<Response>

const ok: Reply = () => HttpResponse.json(apiResponse(null))
const serverError = (status: number) => () =>
    HttpResponse.json({ message: 'Lỗi máy chủ thử' }, { status })

/** A successful write changes what the next list request returns. */
function mockReports(writeReply: Reply = ok) {
    const write = async (request: Request, id: string, status: string) => {
        sent.push({
            method: request.method,
            path: new URL(request.url).pathname,
            body: await request.text(),
            authorization: request.headers.get('Authorization'),
        })
        const response = await writeReply()
        if (response.ok) stored = stored.map((r) => (r.id === id ? { ...r, status } : r))
        return response
    }
    server.use(
        http.get(LIST_URL, ({ request }) => {
            listReads.push(new URL(request.url).search)
            return HttpResponse.json(apiResponse({ data: stored }))
        }),
        http.put(`${API}/api/v1/reports/:id/lab-admin-review`, ({ request, params }) =>
            write(request, String(params.id), 'ADMIN_REJECTED'),
        ),
        http.put(`${API}/api/v1/reports/:id/publish-to-company/:userId`, ({ request, params }) =>
            write(request, String(params.id), 'PENDING_COMPANY_REVIEW'),
        ),
    )
}

/** The root route reads the role from this request; the layout reads notifications. */
function mockSession(role: string) {
    server.use(
        http.get(`${API}/api/v1/users/${fakeUser.id}`, () =>
            HttpResponse.json(apiResponse({ ...fakeUser, role })),
        ),
        http.get(`${API}/api/v1/notifications/users/${fakeUser.id}`, () =>
            HttpResponse.json(apiResponse([])),
        ),
        http.get(`${API}/api/v1/notifications/users/${fakeUser.id}/unread`, () =>
            HttpResponse.json(apiResponse([])),
        ),
    )
}

/** Holds a reply back until release() is called. */
function hold() {
    let release = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    return { held, release: () => release() }
}

beforeEach(() => {
    stored = [report(1), secondReport()]
    listReads = []
    sent = []
    mockSession('LAB_ADMIN')
})

afterEach(() => {
    vi.restoreAllMocks()
    vi.mocked(FileSaver.saveAs).mockClear()
})

async function openReports(path = '/lab-admin/reports') {
    const app = renderApp(path)
    await screen.findByRole('table', {}, { timeout: 5000 })
    return app
}

const bodyRows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1)

/** Text of the cells between the checkbox and the actions. */
const rows = () =>
    bodyRows().map((row) =>
        within(row)
            .getAllByRole('cell')
            .slice(1, -1)
            .map((cell) => cell.textContent),
    )

const statusOf = (n: number) => nth(rows(), n - 1).at(-1)

const detail = () => screen.queryByRole('dialog', { name: 'Chi tiết Báo cáo' })
const rejectDialog = () => screen.queryByRole('dialog', { name: 'Từ chối Báo cáo' })
const confirmDialog = () => screen.queryByRole('alertdialog', { name: 'Xác nhận từ chối báo cáo' })
const feedbackInput = () => screen.getByRole('textbox', { name: /Lý do từ chối/ })
const PUBLISH = 'Gửi báo cáo đến công ty'
const publishButton = () => screen.getByRole('button', { name: PUBLISH })
const publishConfirm = () => screen.queryByRole('alertdialog', { name: 'Xác nhận gửi báo cáo' })

async function publish(user: UserEvent) {
    await user.click(publishButton())
    await user.click(screen.getByRole('button', { name: 'Xác nhận gửi' }))
}
const rejectButton = () => screen.getByRole('button', { name: 'Từ chối báo cáo' })

const openDetail = (user: UserEvent, n: number) =>
    user.click(within(nth(bodyRows(), n - 1)).getByRole('button', { name: 'Xem chi tiết báo cáo' }))

async function openReject(user: UserEvent, n: number) {
    await openDetail(user, n)
    await user.click(screen.getByRole('button', { name: 'Từ chối' }))
}

async function submitRejection(user: UserEvent, feedback: string) {
    await user.type(feedbackInput(), feedback)
    await user.click(rejectButton())
    await user.click(screen.getByRole('button', { name: 'Xác nhận từ chối' }))
}

const rejection = (n: number, feedback: string) => ({
    method: 'PUT',
    path: `/api/v1/reports/report-${n}/lab-admin-review`,
    body: JSON.stringify({ milestoneId: `milestone-${n}`, feedback, status: 'ADMIN_REJECTED' }),
    authorization: `Bearer ${fakeAccessToken}`,
})

const publication = (n: number, token = fakeAccessToken) => ({
    method: 'PUT',
    path: `/api/v1/reports/report-${n}/publish-to-company/user-company-${n}`,
    body: '',
    authorization: `Bearer ${token}`,
})

const silenceConsole = () => vi.spyOn(console, 'error').mockImplementation(() => {})

describe('reports screen: list', () => {
    it('asks for page 1 of 10 and shows the reports in API order', async () => {
        mockReports()
        await openReports()

        expect(screen.getByRole('heading', { name: 'Quản lý báo cáo' })).toBeInTheDocument()
        expect(rows()).toEqual([
            [
                'Dự án thử 1',
                'Cột mốc 1',
                'Người Nộp 1nguoinop1@example.test',
                'Công ty Thử 1',
                'Báo cáo Tuần',
                'Chờ Lab Admin kiểm tra',
            ],
            [
                'Dự án thử 2',
                'Cột mốc 2',
                'Người Nộp 2',
                '-',
                'Báo cáo Milestone',
                'Lab Admin Từ chối',
            ],
        ])
        expect(listReads).toEqual(['?page=1&size=10'])
    })

    it('also accepts a plain array as the response data', async () => {
        server.use(http.get(LIST_URL, () => HttpResponse.json(apiResponse([report(1)]))))
        await openReports()

        expect(rows()).toHaveLength(1)
        expect(nth(nth(rows(), 0), 0)).toBe('Dự án thử 1')
    })

    it('shows a loading line until the list arrives', async () => {
        const { held, release } = hold()
        server.use(
            http.get(LIST_URL, async () => {
                await held
                return HttpResponse.json(apiResponse({ data: stored }))
            }),
        )
        renderApp('/lab-admin/reports')

        expect(
            await screen.findByText('Đang tải dữ liệu...', {}, { timeout: 5000 }),
        ).toBeInTheDocument()
        expect(screen.queryByRole('table')).not.toBeInTheDocument()

        release()
        expect(await screen.findByRole('table')).toBeInTheDocument()
    })

    it('says there are no reports when the list is empty', async () => {
        stored = []
        mockReports()
        await openReports()

        expect(screen.getByRole('cell', { name: 'Không có báo cáo nào.' })).toBeInTheDocument()
    })

    it.each([400, 500])(
        'APPROVED CHANGE (#217): a list request failing with %i replaces the page, without the raw English error',
        async (status) => {
            server.use(http.get(LIST_URL, serverError(status)))
            renderApp('/lab-admin/reports')

            expect(
                await screen.findByRole('heading', { name: 'Lỗi Tải Dữ Liệu' }, { timeout: 5000 }),
            ).toBeInTheDocument()
            expect(screen.queryByText(/Request failed/)).not.toBeInTheDocument()
            expect(screen.queryByText('Lỗi máy chủ thử')).not.toBeInTheDocument()
            expect(screen.queryByRole('table')).not.toBeInTheDocument()
        },
    )

    it('stops asking when a later page repeats the same reports', async () => {
        const ten = Array.from({ length: 10 }, (_, i) => report(i + 1))
        server.use(
            http.get(LIST_URL, ({ request }) => {
                listReads.push(new URL(request.url).search)
                return HttpResponse.json(
                    apiResponse({ data: ten, totalElements: 25, totalPages: 3 }),
                )
            }),
        )
        const { router } = await openReports('/lab-admin/reports?page=2')

        await waitFor(() => expect(router.state.location.search).toEqual({}))
        expect(rows()).toHaveLength(10)
        expect(screen.getByRole('button', { name: 'Go to next page' })).toBeDisabled()
        expect(listReads).toEqual(['?page=1&size=10', '?page=2&size=10'])
    })

    it('[#212] the search box keeps what is typed and narrows by project name', async () => {
        mockReports()
        const { user } = await openReports()
        const search = screen.getByPlaceholderText('Tìm kiếm báo cáo...')

        await user.type(search, 'thử 1')

        expect(search).toHaveValue('thử 1')
        await waitFor(() => expect(rows()).toHaveLength(1))
    })

    it.each([
        ['Trạng thái', 'Chờ Lab Admin kiểm tra', 'status', 'PENDING_ADMIN_CHECK'],
        ['Loại báo cáo', 'Báo cáo Tuần', 'reportType', 'WEEKLY_REPORT'],
    ])(
        '[#212] choosing a "%s" filter keeps the matching reports',
        async (filter, option, key, code) => {
            mockReports()
            const { user, router } = await openReports()

            // The column header is a button of the same name; the filter opens a dialog.
            const trigger = screen
                .getAllByRole('button', { name: filter })
                .find((button) => button.getAttribute('aria-haspopup') === 'dialog')!
            await user.click(trigger)
            await user.click(screen.getByRole('option', { name: new RegExp(option) }))

            expect(router.state.location.search).toEqual({ [key]: [code] })
            expect(
                screen.queryByRole('cell', { name: 'Không có báo cáo nào.', hidden: true }),
            ).not.toBeInTheDocument()
            expect(listReads).toHaveLength(1)
        },
    )
})

/**
 * Answers one page of the stored reports, as `page` (from 1) and `size` ask. The wrapper is
 * assumed from the other paged screens; it is not confirmed for this endpoint.
 */
function mockPagedReports(total: number, wrap?: (items: Report[]) => unknown) {
    stored = Array.from({ length: total }, (_, i) => report(i + 1))
    mockReports()
    server.use(
        http.get(LIST_URL, ({ request }) => {
            const url = new URL(request.url)
            listReads.push(url.search)
            const page = Number(url.searchParams.get('page') ?? 1)
            const size = Number(url.searchParams.get('size') ?? 10)
            const totalPages = Math.ceil(stored.length / size)
            const items = stored.slice((page - 1) * size, page * size)
            if (wrap) return HttpResponse.json(apiResponse(wrap(items)))
            return HttpResponse.json(
                apiResponse({
                    data: items,
                    totalElements: stored.length,
                    totalPages,
                    currentPage: page,
                    hasNext: page < totalPages,
                    hasPrevious: page > 1,
                }),
            )
        }),
    )
}

const names = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => `Dự án thử ${from + i}`)

const shownNames = () => rows().map((row) => row[0])

const nextPage = () => screen.getByRole('button', { name: 'Go to next page' })

/** Waits for rows: a new page may show the loading line, or keep the old rows, first. */
const expectNames = (expected: string[]) => waitFor(() => expect(shownNames()).toEqual(expected))

describe('reports screen: paging', () => {
    it('APPROVED CHANGE (#211): next page leads through every report, once each', async () => {
        mockPagedReports(25)
        const { user } = await openReports()

        await expectNames(names(1, 10))
        await user.click(nextPage())
        await expectNames(names(11, 20))
        await user.click(nextPage())
        await expectNames(names(21, 25))
        expect(nextPage()).toBeDisabled()
    })

    it('APPROVED CHANGE (#211): ?page=3 opens the third page and keeps it', async () => {
        mockPagedReports(25)
        const { router } = await openReports('/lab-admin/reports?page=3')

        await expectNames(names(21, 25))
        expect(router.state.location.search).toEqual({ page: 3 })
    })

    it('APPROVED CHANGE (#211): with 20 rows a page the rest is on page 2', async () => {
        mockPagedReports(25)
        const { user } = await openReports('/lab-admin/reports?pageSize=20')

        await expectNames(names(1, 20))
        await user.click(nextPage())

        await expectNames(names(21, 25))
    })

    it.each<[string, (items: Report[]) => unknown]>([
        ['a plain array', (items) => items],
        ['{data} only', (items) => ({ data: items })],
    ])(
        'APPROVED CHANGE (#211): loads every report when the reply is %s, without paging fields',
        async (_shape, wrap) => {
            mockPagedReports(25, wrap)
            const { user } = await openReports()

            await expectNames(names(1, 10))
            await user.click(nextPage())
            await expectNames(names(11, 20))
            await user.click(nextPage())
            await expectNames(names(21, 25))
            expect(nextPage()).toBeDisabled()
            expect(listReads).toEqual(['?page=1&size=10', '?page=2&size=10', '?page=3&size=10'])
        },
    )

    it('APPROVED CHANGE (#211): a 500 on page 2 shows the error view, not a partial table', async () => {
        const first = Array.from({ length: 10 }, (_, i) => report(i + 1))
        server.use(
            http.get(LIST_URL, ({ request }) => {
                const url = new URL(request.url)
                listReads.push(url.search)
                if (url.searchParams.get('page') === '2') return serverError(500)()
                return HttpResponse.json(
                    apiResponse({ data: first, totalPages: 2, hasNext: true }),
                )
            }),
        )
        renderApp('/lab-admin/reports')

        expect(
            await screen.findByRole('heading', { name: 'Lỗi Tải Dữ Liệu' }, { timeout: 5000 }),
        ).toBeInTheDocument()
        expect(screen.queryByRole('table')).not.toBeInTheDocument()
        expect(screen.queryByText('Dự án thử 1')).not.toBeInTheDocument()
        expect(listReads).toEqual(['?page=1&size=10', '?page=2&size=10'])
    })

    it('APPROVED CHANGE (#211): a report past the tenth can be published', async () => {
        mockPagedReports(12)
        const { user } = await openReports()

        await user.click(nextPage())
        await expectNames(names(11, 12))
        await openDetail(user, 2)
        await publish(user)

        expect(await screen.findByText('Đã gửi báo cáo đến công ty')).toBeInTheDocument()
        expect(sent).toEqual([publication(12)])
    })

    /** Opens page 2 of 12 reports: it holds reports 11 and 12. */
    async function openSecondPage() {
        mockPagedReports(12)
        const app = await openReports()
        await app.user.click(nextPage())
        await expectNames(names(11, 12))
        return app
    }

    /** Waits for the reloaded row: the old rows stay up until the new list arrives. */
    const expectSecondPageWith = (status: string) =>
        waitFor(() => {
            expect(shownNames()).toEqual(names(11, 12))
            expect(statusOf(2)).toBe(status)
        })

    // APPROVED CHANGE (#211)
    it('stays on page 2 after publishing a report there', async () => {
        const { user, router } = await openSecondPage()

        await openDetail(user, 2)
        await publish(user)

        expect(await screen.findByText('Đã gửi báo cáo đến công ty')).toBeInTheDocument()
        expect(sent).toEqual([publication(12)])
        await expectSecondPageWith('Chờ công ty xem xét')
        expect(router.state.location.search).toEqual({ page: 2 })
    })

    // APPROVED CHANGE (#211)
    it('stays on page 2 after rejecting a report there', async () => {
        const { user, router } = await openSecondPage()

        await openReject(user, 2)
        await submitRejection(user, 'Thiếu tài liệu')

        expect(await screen.findByText('Từ chối báo cáo thành công')).toBeInTheDocument()
        expect(sent).toEqual([rejection(12, 'Thiếu tài liệu')])
        await expectSecondPageWith('Lab Admin Từ chối')
        expect(router.state.location.search).toEqual({ page: 2 })
    })

    // APPROVED CHANGE (#211): as on origin/dev, sorting returns to page 1.
    it('returns to page 1 when a column is sorted on page 2', async () => {
        const { user, router } = await openSecondPage()

        await user.click(screen.getByRole('button', { name: 'Tên dự án' }))
        await user.click(screen.getByRole('menuitem', { name: 'Giảm dần' }))

        await waitFor(() => expect(router.state.location.search).toEqual({}))
        expect(rows()).toHaveLength(10)
    })
})

describe('reports screen: routes and roles', () => {
    it('opens for a system admin on the lab-admin path', async () => {
        mockReports()
        mockSession('SYSTEM_ADMIN')
        await openReports()

        expect(rows()).toHaveLength(2)
    })

    // APPROVED CHANGE (#215)
    it('has no /admin/reports page', async () => {
        vi.spyOn(console, 'warn').mockImplementation(() => {})
        mockReports()
        mockSession('SYSTEM_ADMIN')
        renderApp('/admin/reports')

        expect(await screen.findByText('Not Found')).toBeInTheDocument()
    })

    it('sends a mentor away without requesting reports', async () => {
        // The mentor's own pages request things this test does not care about.
        server.use(http.get(`${API}/*`, () => HttpResponse.json(apiResponse([]))))
        mockSession('MENTOR')
        mockReports()
        silenceConsole()
        const { router } = renderApp('/lab-admin/reports')

        await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/mentor/), {
            timeout: 5000,
        })
        expect(listReads).toEqual([])
    })
})

describe('reports screen: detail', () => {
    it('shows the row it was opened from without another request', async () => {
        mockReports()
        const { user } = await openReports()

        await openDetail(user, 1)

        const dialog = detail()!
        expect(dialog).toHaveTextContent('Báo cáo Tuần • Người nộp: Người Nộp 1 • 08:09:00 5/3/2026')
        expect(dialog).toHaveTextContent('Chờ Lab Admin kiểm tra')
        expect(dialog).toHaveTextContent('Tên dự án: Dự án thử 1')
        expect(dialog).toHaveTextContent('Tên cột mốc: Cột mốc 1')
        expect(dialog).toHaveTextContent('Tên công ty: Công ty Thử 1')
        expect(dialog).toHaveTextContent('Nội dung báo cáo 1')
        expect(dialog).not.toHaveTextContent('Tài liệu đính kèm')
        expect(listReads).toHaveLength(1)
    })

    it('offers publish, reject and close, and no lab-admin approval', async () => {
        mockReports()
        const { user } = await openReports()

        await openDetail(user, 1)

        expect(
            within(detail()!)
                .getAllByRole('button')
                .map((button) => button.textContent?.trim()),
        ).toEqual(['Gửi báo cáo đến công ty', 'Từ chối', 'Đóng', 'Close'])
    })

    it('closes without sending anything', async () => {
        mockReports()
        const { user } = await openReports()

        await openDetail(user, 1)
        await user.click(screen.getByRole('button', { name: 'Đóng' }))

        expect(detail()).not.toBeInTheDocument()
        expect(sent).toEqual([])
    })

    it('lists an attachment by its file name and downloads it', async () => {
        stored = [report(1, { attachmentsUrl: [FILE_URL] })]
        mockReports()
        server.use(http.get(FILE_URL, () => new HttpResponse('noi dung thu')))
        const { user } = await openReports()

        await openDetail(user, 1)
        const file = screen.getByText('bao-cao-thu.pdf').closest('.justify-between') as HTMLElement
        await user.click(within(file).getByRole('button'))

        await waitFor(() => expect(FileSaver.saveAs).toHaveBeenCalledTimes(1))
        expect(nth(nth(vi.mocked(FileSaver.saveAs).mock.calls, 0), 1)).toBe('bao-cao-thu.pdf')
    })

    it('falls back to a new-tab link when the download fails', async () => {
        stored = [report(1, { attachmentsUrl: [FILE_URL] })]
        mockReports()
        server.use(http.get(FILE_URL, serverError(500)))
        silenceConsole()
        const { user } = await openReports()

        await openDetail(user, 1)
        const file = screen.getByText('bao-cao-thu.pdf').closest('.justify-between') as HTMLElement
        const opened: string[] = []
        vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
            this: HTMLAnchorElement,
        ) {
            opened.push(`${this.target} ${this.href}`)
        })
        await user.click(within(file).getByRole('button'))

        await waitFor(() => expect(opened).toEqual([`_blank ${FILE_URL}`]))
        expect(FileSaver.saveAs).not.toHaveBeenCalled()
    })
})

describe('reports screen: publish to company', () => {
    it('APPROVED CHANGE (#214): asks first, then sends one PUT without a body, closes and reloads the list', async () => {
        mockReports()
        const { user } = await openReports()

        await openDetail(user, 1)
        await user.click(publishButton())
        expect(publishConfirm()).toBeInTheDocument()
        expect(sent).toEqual([])
        await user.click(screen.getByRole('button', { name: 'Xác nhận gửi' }))

        expect(await screen.findByText('Đã gửi báo cáo đến công ty')).toBeInTheDocument()
        expect(publishConfirm()).not.toBeInTheDocument()
        expect(detail()).not.toBeInTheDocument()
        await waitFor(() => expect(statusOf(1)).toBe('Chờ công ty xem xét'))
        expect(listReads).toHaveLength(2)
        expect(sent).toEqual([publication(1)])
    })

    it('cannot publish a report without a company user', async () => {
        stored = [report(1), report(2, { companyName: '', userCompanyId: '' })]
        mockReports()
        const { user } = await openReports()

        await openDetail(user, 2)

        expect(publishButton()).toBeDisabled()
        expect(detail()).toHaveTextContent('Tên công ty: -')
    })

    // APPROVED CHANGE (#214)
    it.each(['ADMIN_REJECTED', 'PENDING_COMPANY_REVIEW', 'COMPANY_APPROVED'])(
        'offers neither publish nor reject for status %s',
        async (status) => {
            stored = [report(1, { status })]
            mockReports()
            const { user } = await openReports()

            await openDetail(user, 1)

            expect(screen.queryByRole('button', { name: PUBLISH })).not.toBeInTheDocument()
            expect(screen.queryByRole('button', { name: 'Từ chối' })).not.toBeInTheDocument()
            expect(screen.getByRole('button', { name: 'Đóng' })).toBeEnabled()
        },
    )

    // APPROVED CHANGE (#214)
    it('sends nothing when the confirmation is cancelled, and keeps the detail', async () => {
        mockReports()
        const { user } = await openReports()

        await openDetail(user, 1)
        await user.click(publishButton())
        await user.click(within(publishConfirm()!).getByRole('button', { name: 'Hủy' }))

        expect(publishConfirm()).not.toBeInTheDocument()
        expect(detail()).toBeInTheDocument()
        expect(sent).toEqual([])
    })

    it('blocks the confirmation while sending', async () => {
        const { held, release } = hold()
        mockReports(async () => {
            await held
            return ok()
        })
        const { user } = await openReports()

        await openDetail(user, 1)
        await publish(user)

        expect(await screen.findByRole('button', { name: 'Đang xử lý...' })).toBeDisabled()
        expect(within(publishConfirm()!).getByRole('button', { name: 'Hủy' })).toBeDisabled()
        await user.keyboard('{Escape}')
        expect(publishConfirm()).toBeInTheDocument()

        release()
        await waitFor(() => expect(detail()).not.toBeInTheDocument())
        expect(sent).toHaveLength(1)
    })

    it('[#213] on status 500, says the send failed, keeps the dialog and does not reload', async () => {
        mockReports(serverError(500))
        const log = silenceConsole()
        const { user } = await openReports()

        await openDetail(user, 1)
        await publish(user)

        await waitFor(() => expect(log).toHaveBeenCalled())
        await waitFor(() =>
            expect(screen.getByRole('button', { name: 'Xác nhận gửi' })).toBeEnabled(),
        )
        expect(publishConfirm()).toBeInTheDocument()
        expect(await screen.findByText('Gửi báo cáo thất bại. Vui lòng thử lại.')).toBeInTheDocument()
        expect(listReads).toHaveLength(1)
        expect(sent).toEqual([publication(1)])
    })

    it('on status 400, shows the server message and keeps the dialog', async () => {
        mockReports(serverError(400))
        silenceConsole()
        const { user } = await openReports()

        await openDetail(user, 1)
        await publish(user)

        expect(await screen.findByText('Lỗi máy chủ thử')).toBeInTheDocument()
        expect(publishConfirm()).toBeInTheDocument()
        expect(listReads).toHaveLength(1)
    })

    it('on status 401, refreshes the token and sends the request again', async () => {
        // Same claims, another signature: the auth store decodes the new token.
        const newToken = `${fakeAccessToken}-2`
        let attempts = 0
        mockReports(() => (++attempts === 1 ? serverError(401)() : ok()))
        const refreshed: unknown[] = []
        server.use(
            http.post(`${API}/api/v1/auth/refresh`, async ({ request }) => {
                refreshed.push(await request.json())
                return HttpResponse.json(apiResponse({ accessToken: newToken }))
            }),
        )
        const { user } = await openReports()

        await openDetail(user, 1)
        await publish(user)

        expect(await screen.findByText('Đã gửi báo cáo đến công ty')).toBeInTheDocument()
        expect(refreshed).toEqual([{ userId: fakeUser.id, refreshToken: 'fake-refresh-token' }])
        expect(sent).toEqual([publication(1), publication(1, newToken)])
    })
})

describe('reports screen: reject', () => {
    it('swaps the detail for the reject form, with the report named', async () => {
        mockReports()
        const { user } = await openReports()

        await openReject(user, 1)

        expect(detail()).not.toBeInTheDocument()
        expect(rejectDialog()).toHaveTextContent('Dự án: Dự án thử 1')
        expect(rejectDialog()).toHaveTextContent('Cột mốc: Cột mốc 1')
        expect(rejectDialog()).toHaveTextContent('Người nộp: Người Nộp 1')
        expect(sent).toEqual([])
    })

    // APPROVED CHANGE (#217)
    it.each([['empty', ''], ['blank', '   ']])('asks for a reason when it is %s', async (_name, text) => {
        mockReports()
        const { user } = await openReports()

        await openReject(user, 1)
        if (text) await user.type(feedbackInput(), text)
        await user.click(rejectButton())

        expect(await screen.findByText('Vui lòng nhập lý do từ chối')).toBeInTheDocument()
        expect(confirmDialog()).not.toBeInTheDocument()
        expect(sent).toEqual([])
    })

    it('asks first, then sends the reason as typed, closes and reloads the list', async () => {
        mockReports()
        const { user } = await openReports()

        await openReject(user, 1)
        await user.type(feedbackInput(), '  Thiếu tài liệu  ')
        await user.click(rejectButton())
        expect(confirmDialog()).toBeInTheDocument()
        expect(sent).toEqual([])
        await user.click(screen.getByRole('button', { name: 'Xác nhận từ chối' }))

        expect(await screen.findByText('Từ chối báo cáo thành công')).toBeInTheDocument()
        expect(confirmDialog()).not.toBeInTheDocument()
        expect(rejectDialog()).not.toBeInTheDocument()
        await waitFor(() => expect(statusOf(1)).toBe('Lab Admin Từ chối'))
        expect(listReads).toHaveLength(2)
        expect(sent).toEqual([rejection(1, '  Thiếu tài liệu  ')])
    })

    it('sends nothing when the confirmation is cancelled, and keeps the reason', async () => {
        mockReports()
        const { user } = await openReports()

        await openReject(user, 1)
        await user.type(feedbackInput(), 'Thiếu tài liệu')
        await user.click(rejectButton())
        await user.click(within(confirmDialog()!).getByRole('button', { name: 'Hủy' }))

        expect(confirmDialog()).not.toBeInTheDocument()
        expect(feedbackInput()).toHaveValue('Thiếu tài liệu')
        expect(sent).toEqual([])
    })

    it('drops the reason when the form is cancelled', async () => {
        mockReports()
        const { user } = await openReports()

        await openReject(user, 1)
        await user.type(feedbackInput(), 'Thiếu tài liệu')
        await user.click(within(rejectDialog()!).getByRole('button', { name: 'Hủy' }))
        expect(rejectDialog()).not.toBeInTheDocument()
        await openReject(user, 1)

        expect(feedbackInput()).toHaveValue('')
        expect(sent).toEqual([])
    })

    it('blocks the form and the confirmation while sending', async () => {
        const { held, release } = hold()
        mockReports(async () => {
            await held
            return ok()
        })
        const { user } = await openReports()

        await openReject(user, 1)
        await submitRejection(user, 'Thiếu tài liệu')

        const busy = await screen.findByRole('button', { name: 'Đang xử lý...' })
        expect(busy).toBeDisabled()
        expect(within(confirmDialog()!).getByRole('button', { name: 'Hủy' })).toBeDisabled()

        release()
        await waitFor(() => expect(rejectDialog()).not.toBeInTheDocument())
        expect(sent).toHaveLength(1)
    })

    it('on status 500, says it failed, keeps both dialogs and does not reload', async () => {
        mockReports(serverError(500))
        silenceConsole()
        const { user } = await openReports()

        await openReject(user, 1)
        await submitRejection(user, 'Thiếu tài liệu')

        expect(await screen.findByText('Từ chối báo cáo thất bại')).toBeInTheDocument()
        expect(screen.queryByText('Lỗi máy chủ thử')).not.toBeInTheDocument()
        expect(confirmDialog()).toBeInTheDocument()
        expect(screen.getByDisplayValue('Thiếu tài liệu')).toBeInTheDocument()
        expect(listReads).toHaveLength(1)
        expect(sent).toEqual([rejection(1, 'Thiếu tài liệu')])
    })

    it('APPROVED CHANGE (#217): on status 400, shows only the server message', async () => {
        mockReports(serverError(400))
        silenceConsole()
        const { user } = await openReports()

        await openReject(user, 1)
        await submitRejection(user, 'Thiếu tài liệu')

        expect(await screen.findByText('Lỗi máy chủ thử')).toBeInTheDocument()
        expect(screen.queryByText('Từ chối báo cáo thất bại')).not.toBeInTheDocument()
    })
})
