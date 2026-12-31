import { screen, waitFor, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiResponse, fakeTokenFor } from '@/test/fixtures'
import { renderApp } from '@/test/render-app'
import { API, server } from '@/test/server'
import { mockSession } from '@/test/systemTemplates'

// Approving and rejecting a withdrawal request (#176).

const LIST_URL = `${API}/api/v1/admin/withdrawal-requests`
const REQUEST_ID = '00000000-0000-4000-8000-000000000001'

const APPROVED = 'Đã duyệt yêu cầu rút tiền thành công'
const REJECTED = 'Đã từ chối yêu cầu rút tiền thành công'

const fakeRequest = {
    id: REQUEST_ID,
    userId: '00000000-0000-4000-8000-000000000002',
    fullName: 'Người Rút Thử',
    email: 'rut@example.test',
    walletId: '00000000-0000-4000-8000-000000000003',
    amount: 250_000,
    bankInfo: { bankName: 'TESTA', accountNumber: '0000000001' },
    status: 'PENDING',
    createdAt: '2026-03-01T08:00:00',
    updatedAt: '2026-03-01T08:00:00',
}

let pending = [fakeRequest]
let listReads = 0
let sent: { path: string; body: unknown }[] = []

const failure = (status: number) => () =>
    HttpResponse.json({ message: 'Lỗi máy chủ thử' }, { status })

/** The list is filtered to pending requests; an accepted decision removes the request. */
function mockWithdrawals(reply: () => Response = () => HttpResponse.json(apiResponse(null))) {
    mockSession('SYSTEM_ADMIN')
    server.use(
        http.get(LIST_URL, () => {
            listReads += 1
            return HttpResponse.json(apiResponse({ data: pending }))
        }),
        http.patch(`${LIST_URL}/${REQUEST_ID}/:decision`, async ({ request }) => {
            sent.push({ path: new URL(request.url).pathname, body: await request.json() })
            const response = reply()
            if (response.ok) pending = []
            return response
        }),
    )
}

const openPage = () => renderApp('/admin/withdrawal', { token: fakeTokenFor('SYSTEM_ADMIN') })

async function chooseAction(user: UserEvent, action: 'Duyệt' | 'Từ chối') {
    await user.click(await screen.findByRole('button', { name: 'Mở menu' }))
    await user.click(await screen.findByRole('menuitem', { name: action }))
}

async function approve(user: UserEvent) {
    await chooseAction(user, 'Duyệt')
    await user.click(screen.getByRole('button', { name: 'Xác nhận duyệt' }))
}

async function reject(user: UserEvent) {
    await chooseAction(user, 'Từ chối')
    await user.type(screen.getByRole('textbox', { name: 'Lý do từ chối *' }), '  Lý do thử  ')
    await user.click(screen.getByRole('button', { name: 'Xác nhận từ chối' }))
}

beforeEach(() => {
    pending = [fakeRequest]
    listReads = 0
    sent = []
})

afterEach(() => vi.restoreAllMocks())

describe('withdrawal requests: every pending request is reachable (#177)', () => {
    it('asks for all pending requests of any date and can go past the first page', async () => {
        mockSession('SYSTEM_ADMIN')
        const queries: Record<string, string>[] = []
        server.use(
            http.get(LIST_URL, ({ request }) => {
                queries.push(Object.fromEntries(new URL(request.url).searchParams))
                return HttpResponse.json(apiResponse({ data: pending, totalPages: 3 }))
            }),
        )
        const { user } = openPage()

        await screen.findByText('Người Rút Thử')
        expect(queries[0]).toEqual({ status: 'PENDING', page: '1', size: '10' })

        await user.click(screen.getByRole('button', { name: 'Go to next page' }))

        await waitFor(() => expect(queries.at(-1)).toMatchObject({ page: '2', size: '10' }))
    })
})

describe.each([
    ['approve', approve, APPROVED, { adminNote: '' }],
    ['reject', reject, REJECTED, { adminNote: 'Lý do thử' }],
])('withdrawal requests: %s', (decision, decide, success, body) => {
    it('sends the decision once, reports success and closes the dialog', async () => {
        mockWithdrawals()
        const { user } = openPage()

        await decide(user)

        expect(await screen.findByText(success)).toBeInTheDocument()
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
        expect(sent).toEqual([
            { path: `/api/v1/admin/withdrawal-requests/${REQUEST_ID}/${decision}`, body },
        ])
    })

    it('reads the list again and stops offering the decision', async () => {
        mockWithdrawals()
        const { user } = openPage()

        await decide(user)
        await screen.findByText(success)

        await waitFor(() =>
            expect(screen.queryByText('Người Rút Thử')).not.toBeInTheDocument(),
        )
        expect(screen.queryByRole('button', { name: 'Mở menu' })).not.toBeInTheDocument()
        expect(listReads).toBeGreaterThan(1)
    })
})

describe('withdrawal requests: failed decision', () => {
    it.each([
        ['approve', 500, approve, ['Có lỗi xảy ra khi duyệt yêu cầu']],
        ['approve', 400, approve, ['Lỗi máy chủ thử']],
        ['reject', 500, reject, ['Có lỗi xảy ra khi từ chối yêu cầu']],
        ['reject', 400, reject, ['Lỗi máy chủ thử']],
    ])('%s answered %i claims no success and keeps the dialog', async (...args) => {
        const [, status, decide, messages] = args
        vi.spyOn(console, 'error').mockImplementation(() => {})
        mockWithdrawals(failure(status))
        const { user } = openPage()

        await decide(user)

        const dialog = screen.getByRole('dialog')
        const confirm = within(dialog).getByRole('button', { name: /^Xác nhận/ })
        await waitFor(() => expect(confirm).toBeEnabled())
        for (const message of messages) {
            expect(await screen.findByText(message)).toBeInTheDocument()
        }
        // Exactly one message per failure (#250)
        expect(document.querySelectorAll('[data-sonner-toast]')).toHaveLength(1)
        expect(screen.queryByText(APPROVED)).not.toBeInTheDocument()
        expect(screen.queryByText(REJECTED)).not.toBeInTheDocument()
        expect(dialog).toBeInTheDocument()
        expect(sent).toHaveLength(1)
        expect(listReads).toBe(1)
    })
})

describe.each([
    ['approve', approve],
    ['reject', reject],
])('withdrawal requests: %s while sending', (_decision, decide) => {
    it('[#251] cannot be closed by Cancel or Escape', async () => {
        mockWithdrawals()
        server.use(http.patch(`${LIST_URL}/${REQUEST_ID}/:decision`, () => new Promise(() => {})))
        const { user } = openPage()

        await decide(user)
        await user.keyboard('{Escape}')

        const dialog = screen.getByRole('dialog')
        expect(within(dialog).getByRole('button', { name: 'Hủy' })).toBeDisabled()
    })
})

// #345: the approver must see who is paid.
describe('withdrawal requests: approval dialog', () => {
    it('shows the recipient, bank, account number and amount', async () => {
        mockWithdrawals()
        const { user } = openPage()

        await chooseAction(user, 'Duyệt')

        const dialog = await screen.findByRole('dialog')
        for (const text of ['Người Rút Thử (rut@example.test)', 'TESTA', '0000000001', '250.000 VND']) {
            expect(within(dialog).getByText(text)).toBeInTheDocument()
        }
    })
})
