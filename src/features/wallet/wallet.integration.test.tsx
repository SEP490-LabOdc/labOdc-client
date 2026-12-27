import { screen, waitFor } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiResponse, fakeAccessToken, fakeWallet } from '@/test/fixtures'
import { renderPage } from '@/test/render-app'
import { API, server } from '@/test/server'
import { MyWalletPage } from '.'

const SUCCESS = 'Yêu cầu rút tiền đã được gửi thành công'
const FAILURE = 'Có lỗi xảy ra khi rút tiền'
const WITHDRAW_URL = `${API}/api/v1/wallets/withdraw`

let walletReads = 0
let sent: { body: unknown; authorization: string | null }[] = []

/** The wallet holds 1000000 until a withdrawal is accepted, then 750000. */
function mockWallet(reply: () => Response | Promise<Response> = () => HttpResponse.json(apiResponse(null))) {
    let balance = 1_000_000
    server.use(
        http.get(`${API}/api/v1/wallets/me`, () => {
            walletReads += 1
            return HttpResponse.json(apiResponse(fakeWallet({ balance })))
        }),
        http.post(WITHDRAW_URL, async ({ request }) => {
            sent.push({
                body: await request.json(),
                authorization: request.headers.get('Authorization'),
            })
            const response = await reply()
            if (response.ok) balance = 750_000
            return response
        }),
    )
}

beforeEach(() => {
    walletReads = 0
    sent = []
})

afterEach(() => {
    vi.restoreAllMocks()
})

const dialog = () => screen.queryByRole('dialog', { name: 'Rút tiền về ngân hàng' })
const amountInput = () => screen.getByRole('textbox', { name: 'Số tiền muốn rút (VND)' })
const confirmButton = () => screen.getByRole('button', { name: 'Xác nhận rút tiền' })
// Counts error toasts whatever their text: #174 does not say which message remains.
const errorToasts = () => document.querySelectorAll('[data-sonner-toast][data-type="error"]')

const failures = [
    {
        name: 'status 500',
        reply: () => HttpResponse.json({ message: 'Lỗi máy chủ thử' }, { status: 500 }),
        serverMessages: [] as string[],
    },
    {
        name: 'status 400',
        reply: () => HttpResponse.json({ message: 'Số dư không đủ (thử)' }, { status: 400 }),
        serverMessages: ['Số dư không đủ (thử)'],
    },
    { name: 'a network error', reply: () => HttpResponse.error(), serverMessages: [] as string[] },
]

async function openDialog(user: UserEvent) {
    const open = await screen.findByRole('button', { name: 'Rút tiền' })
    await waitFor(() => expect(open).toBeEnabled())
    await user.click(open)
}

async function withdrawQuarter(user: UserEvent) {
    await openDialog(user)
    await user.click(screen.getByRole('button', { name: '25%' }))
    await user.click(confirmButton())
}

describe('wallet page: withdrawal', () => {
    it('T-09 sends the amount and the bank account once, with the access token', async () => {
        mockWallet()
        const { user } = renderPage(MyWalletPage, '/talent/wallet')

        await withdrawQuarter(user)
        await waitFor(() => expect(dialog()).not.toBeInTheDocument())

        expect(sent).toEqual([
            {
                body: {
                    amount: 250_000,
                    bankName: 'TESTA',
                    accountNumber: '0000000001',
                    accountName: 'NGUOI DUNG THU',
                    bin: '999001',
                },
                authorization: `Bearer ${fakeAccessToken}`,
            },
        ])
    })

    // APPROVED CHANGE (#174): success is to be announced once.
    it('T-10 [F-01 #174] currently: the success message shows twice and the dialog closes', async () => {
        mockWallet()
        const { user } = renderPage(MyWalletPage, '/talent/wallet')

        await withdrawQuarter(user)

        await waitFor(() => expect(screen.getAllByText(SUCCESS)).toHaveLength(2))
        expect(dialog()).not.toBeInTheDocument()
        expect(screen.queryByText(FAILURE)).not.toBeInTheDocument()
    })

    // APPROVED CHANGE (#174): drop `.fails` with the fix.
    it.fails('[F-01 #174] shows the success message once', async () => {
        mockWallet()
        const { user } = renderPage(MyWalletPage, '/talent/wallet')

        await withdrawQuarter(user)
        await waitFor(() => expect(dialog()).not.toBeInTheDocument())
        await screen.findAllByText(SUCCESS)

        expect(screen.getAllByText(SUCCESS)).toHaveLength(1)
    })

    it('T-11 reads the wallet again and shows the new balance', async () => {
        mockWallet()
        const { user } = renderPage(MyWalletPage, '/talent/wallet')
        await screen.findAllByText('1.000.000 VND')
        expect(walletReads).toBe(1)

        await withdrawQuarter(user)

        await waitFor(() => expect(screen.getAllByText('750.000 VND').length).toBeGreaterThan(0))
        expect(screen.queryByText('1.000.000 VND')).not.toBeInTheDocument()
        expect(walletReads).toBe(2)
    })

    // APPROVED CHANGE (#174): a failure is to show one error and no success,
    // and keep the dialog open with its input.
    it.each(failures)(
        'T-12 [F-01 #174] currently: on $name both error and success messages show and the dialog closes',
        async ({ reply, serverMessages }) => {
            const log = vi.spyOn(console, 'error').mockImplementation(() => {})
            mockWallet(reply)
            const { user } = renderPage(MyWalletPage, '/talent/wallet')

            await withdrawQuarter(user)

            expect(await screen.findByText(FAILURE)).toBeInTheDocument()
            expect(await screen.findByText(SUCCESS)).toBeInTheDocument()
            expect(screen.getAllByText(SUCCESS)).toHaveLength(1)
            for (const message of serverMessages) {
                expect(screen.getByText(message)).toBeInTheDocument()
            }
            expect(screen.queryByText('Lỗi máy chủ thử')).not.toBeInTheDocument()
            expect(dialog()).not.toBeInTheDocument()
            expect(sent).toHaveLength(1)
            expect(walletReads).toBe(1)
            log.mockRestore()
        },
    )

    // APPROVED CHANGE (#174): drop `.fails` with the fix.
    it.fails.each(failures)('[F-01 #174] on $name, shows no success message', async ({ reply }) => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        mockWallet(reply)
        const { user } = renderPage(MyWalletPage, '/talent/wallet')

        await withdrawQuarter(user)
        await waitFor(() => expect(errorToasts().length).toBeGreaterThan(0))

        expect(screen.queryByText(SUCCESS)).not.toBeInTheDocument()
    })

    // APPROVED CHANGE (#174): drop `.fails` with the fix.
    it.fails.each(failures)(
        '[F-01 #174] on $name, keeps the dialog open with the amount and account',
        async ({ reply }) => {
            vi.spyOn(console, 'error').mockImplementation(() => {})
            mockWallet(reply)
            const { user } = renderPage(MyWalletPage, '/talent/wallet')
            await openDialog(user)
            await user.selectOptions(screen.getByRole('combobox'), '0000000002')
            await user.click(screen.getByRole('button', { name: '25%' }))

            await user.click(confirmButton())
            await waitFor(() => expect(errorToasts().length).toBeGreaterThan(0))

            expect(dialog()).toBeInTheDocument()
            expect(amountInput()).toHaveValue('250.000 VND')
            expect(screen.getByRole('combobox')).toHaveValue('0000000002')
        },
    )

    it.each(failures.filter(({ name }) => name !== 'status 400'))(
        '[F-01 #174] on $name, shows one error',
        async ({ reply }) => {
            vi.spyOn(console, 'error').mockImplementation(() => {})
            mockWallet(reply)
            const { user } = renderPage(MyWalletPage, '/talent/wallet')

            await withdrawQuarter(user)
            await screen.findByText(FAILURE)

            expect(errorToasts()).toHaveLength(1)
        },
    )

    // APPROVED CHANGE (#174): drop `.fails` with the fix. Today the server message
    // and the page message both show.
    it.fails('[F-01 #174] on status 400, shows one error', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        mockWallet(failures[1].reply)
        const { user } = renderPage(MyWalletPage, '/talent/wallet')

        await withdrawQuarter(user)
        await waitFor(() => expect(errorToasts().length).toBeGreaterThan(0))

        expect(errorToasts()).toHaveLength(1)
    })

    it('a double click on confirm sends one request', async () => {
        let release = () => {}
        const held = new Promise<void>((resolve) => (release = resolve))
        mockWallet(async () => {
            await held
            return HttpResponse.json(apiResponse(null))
        })
        const { user } = renderPage(MyWalletPage, '/talent/wallet')
        await openDialog(user)
        await user.click(screen.getByRole('button', { name: '25%' }))

        await user.dblClick(confirmButton())
        await user.click(await screen.findByRole('button', { name: 'Đang xử lý...' }))

        release()
        await waitFor(() => expect(dialog()).not.toBeInTheDocument())
        expect(sent).toHaveLength(1)
    })

    it('while sending, shows the sending state and blocks confirm and cancel', async () => {
        let release = () => {}
        const held = new Promise<void>((resolve) => (release = resolve))
        mockWallet(async () => {
            await held
            return HttpResponse.json(apiResponse(null))
        })
        const { user } = renderPage(MyWalletPage, '/talent/wallet')

        await withdrawQuarter(user)

        expect(await screen.findByRole('button', { name: 'Đang xử lý...' })).toBeDisabled()
        expect(screen.getByRole('button', { name: 'Hủy' })).toBeDisabled()

        release()
        await waitFor(() => expect(dialog()).not.toBeInTheDocument())
        expect(sent).toHaveLength(1)
    })

    it('while sending, Escape still closes the dialog and the request still completes', async () => {
        let release = () => {}
        const held = new Promise<void>((resolve) => (release = resolve))
        mockWallet(async () => {
            await held
            return HttpResponse.json(apiResponse(null))
        })
        const { user } = renderPage(MyWalletPage, '/talent/wallet')
        await withdrawQuarter(user)
        await screen.findByRole('button', { name: 'Đang xử lý...' })

        await user.keyboard('{Escape}')
        expect(dialog()).not.toBeInTheDocument()

        release()
        // APPROVED CHANGE (#174): success is to be announced once.
        await waitFor(() => expect(screen.getAllByText(SUCCESS)).toHaveLength(2))
        expect(sent).toHaveLength(1)
    })

    it('reopening after cancel resets the amount and keeps the picked account', async () => {
        mockWallet()
        const { user } = renderPage(MyWalletPage, '/talent/wallet')
        await openDialog(user)
        await user.selectOptions(screen.getByRole('combobox'), '0000000002')
        await user.click(screen.getByRole('button', { name: '50%' }))
        expect(amountInput()).toHaveValue('500.000 VND')

        await user.click(screen.getByRole('button', { name: 'Hủy' }))
        await openDialog(user)

        expect(amountInput()).toHaveValue('0 VND')
        expect(screen.getByRole('combobox')).toHaveValue('0000000002')
        expect(confirmButton()).toBeDisabled()
        expect(sent).toEqual([])
    })
})
