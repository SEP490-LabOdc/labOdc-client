import { screen, waitFor } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiResponse, fakeTokenFor, fakeUser } from '@/test/fixtures'
import { renderApp, typeByKey } from '@/test/render-app'
import { API, server } from '@/test/server'
import { mockSession } from '@/test/systemTemplates'

// The team leader splits a milestone fund between members (#176).

const DISBURSE_URL = `${API}/api/v1/disbursement/milestones/ms-1/disburse`
const DISTRIBUTED = /^Đã phân bổ thành công/

let balance = 1_000_000
let walletReads = 0
let paidReads = 0
let sent: unknown[] = []

/** An accepted split lowers the balance; a milestone with an empty wallet leaves the list. */
function mockFund(reply: () => Response = () => HttpResponse.json(apiResponse(null))) {
    mockSession('USER')
    server.use(
        http.get(`${API}/api/v1/projects/my-projects`, () =>
            HttpResponse.json(apiResponse([{ id: 'project-1', title: 'Dự án thử' }])),
        ),
        http.get(`${API}/api/v1/project-milestones/project-1/paid`, () => {
            paidReads += 1
            return HttpResponse.json(
                apiResponse(balance ? [{ id: 'ms-1', title: 'Cột mốc thử' }] : []),
            )
        }),
        http.get(`${API}/api/v1/wallets/milestones/ms-1`, () => {
            walletReads += 1
            return HttpResponse.json(
                apiResponse({ id: 'wallet-ms-1', balance, heldBalance: 0 }),
            )
        }),
        http.get(`${API}/api/v1/project-milestones/ms-1/milestone-members/by-role`, () =>
            HttpResponse.json(
                apiResponse([
                    {
                        userId: fakeUser.id,
                        fullName: 'Thành Viên Thử',
                        email: 'tv@example.test',
                        leader: true,
                    },
                ]),
            ),
        ),
        http.post(DISBURSE_URL, async ({ request }) => {
            const body = (await request.json()) as {
                disbursements: { amount: number }[]
            }
            sent.push(body)
            const response = reply()
            if (response.ok) {
                balance -= body.disbursements.reduce((sum, one) => sum + one.amount, 0)
            }
            return response
        }),
    )
}

const openPage = () => renderApp('/talent/team-fund-distribution', { token: fakeTokenFor('USER') })

const milestoneButton = () => screen.queryByRole('button', { name: /Cột mốc thử/ })
const confirmButton = () => screen.getByRole('button', { name: /Xác Nhận Phân Bổ/ })

async function distribute(user: UserEvent, amount = '1000000') {
    await user.click(await screen.findByRole('combobox'))
    await user.click(await screen.findByRole('option', { name: 'Dự án thử' }))
    await user.click(await screen.findByRole('button', { name: /Cột mốc thử/ }))
    await typeByKey(user, await screen.findByRole('textbox'), amount)
    await user.click(confirmButton())
    await user.click(await screen.findByRole('button', { name: 'Chuyển tiền' }))
}

beforeEach(() => {
    balance = 1_000_000
    walletReads = 0
    paidReads = 0
    sent = []
})

afterEach(() => vi.restoreAllMocks())

describe('team fund page: distribution', () => {
    it('sends the split once, reports success and clears the selection', async () => {
        mockFund()
        const { user } = openPage()

        await distribute(user)

        expect(await screen.findByText(DISTRIBUTED)).toBeInTheDocument()
        expect(screen.queryByRole('button', { name: /Xác Nhận Phân Bổ/ })).not.toBeInTheDocument()
        expect(sent).toEqual([
            {
                disbursements: [{ userId: fakeUser.id, amount: 1_000_000 }],
                walletId: 'wallet-ms-1',
            },
        ])
    })

    // #339: the box must not start with a 0 that the typed digits are added to.
    it.each(['click', 'tab'])('takes the typed amount after a %s into the box', async (way) => {
        mockFund()
        const { user } = openPage()
        await user.click(await screen.findByRole('combobox'))
        await user.click(await screen.findByRole('option', { name: 'Dự án thử' }))
        await user.click(await screen.findByRole('button', { name: /Cột mốc thử/ }))
        const input = await screen.findByRole('textbox')
        expect(input).toHaveValue('')

        if (way === 'click') await user.click(input)
        else {
            screen.getByRole('button', { name: /Cột mốc thử/ }).focus()
            while (document.activeElement !== input) await user.tab()
        }
        await user.keyboard('600000')

        expect(input).toHaveValue('600.000 VND')
    })

    it('reads the paid milestones again and stops offering the distributed one', async () => {
        mockFund()
        const { user } = openPage()

        await distribute(user)
        await screen.findByText(DISTRIBUTED)

        await waitFor(() => expect(milestoneButton()).not.toBeInTheDocument())
        expect(paidReads).toBeGreaterThan(1)
    })

    it('reads the milestone wallet again when the milestone is picked again', async () => {
        mockFund()
        const { user } = openPage()
        await distribute(user, '400000')
        await screen.findByText(DISTRIBUTED)

        await user.click(milestoneButton()!)

        expect(await screen.findByText(/Khả dụng: 600\.000 VND/)).toBeInTheDocument()
        expect(walletReads).toBeGreaterThan(1)
    })

    // #340: the card holds the money still to split, before and after a split.
    it('calls the balance still to split "Chưa Chia"', async () => {
        mockFund()
        const { user } = openPage()

        await distribute(user, '400000')
        await screen.findByText(DISTRIBUTED)
        await user.click(milestoneButton()!)

        expect((await screen.findByText('Chưa Chia')).closest('div')?.parentElement)
            .toHaveTextContent('600.000 VND')
        expect(screen.queryByText('Đã Chia')).not.toBeInTheDocument()
    })

    it('on failure, claims no success and keeps the selection and the amount', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        mockFund(() =>
            HttpResponse.json({ message: 'Lỗi máy chủ thử' }, { status: 500 }),
        )
        const { user } = openPage()

        await distribute(user)

        expect(await screen.findByText('Lỗi máy chủ thử')).toBeInTheDocument()
        expect(screen.queryByText(DISTRIBUTED)).not.toBeInTheDocument()
        expect(confirmButton()).toBeEnabled()
        expect(screen.getByRole('textbox')).toHaveValue('1.000.000 VND')
        expect(sent).toHaveLength(1)
    })
})

describe('team fund page: confirmation', () => {
    // #341: nothing moves until the leader has reviewed the split.
    it('lists members, total and remainder, and sends nothing before the confirmation', async () => {
        mockFund()
        const { user } = openPage()
        await user.click(await screen.findByRole('combobox'))
        await user.click(await screen.findByRole('option', { name: 'Dự án thử' }))
        await user.click(await screen.findByRole('button', { name: /Cột mốc thử/ }))
        await typeByKey(user, await screen.findByRole('textbox'), '400000')

        await user.click(confirmButton())

        const dialog = await screen.findByRole('alertdialog')
        expect(dialog).toHaveTextContent('Thành Viên Thử400.000 VND')
        expect(dialog).toHaveTextContent('Tổng chuyển400.000 VND')
        expect(dialog).toHaveTextContent('Còn lại trong quỹ600.000 VND')
        await user.click(screen.getByRole('button', { name: 'Hủy' }))
        expect(sent).toHaveLength(0)
        expect(screen.getByRole('textbox')).toHaveValue('400.000 VND')
    })
})
