import { act, screen, waitFor } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiResponse, fakeAccessToken, fakeWallet } from '@/test/fixtures'
import { renderPage } from '@/test/render-app'
import { API, server } from '@/test/server'
import { MyWalletPage } from './MyWalletPage'

const SUCCESS = 'Yêu cầu rút tiền đã được gửi thành công'
const FAILURE = 'Có lỗi xảy ra khi rút tiền'
const EXPIRED = 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
const UNREACHABLE = 'Không thể kết nối đến máy chủ. Vui lòng thử lại.'
const WITHDRAW_URL = `${API}/api/v1/wallets/withdraw`
const REFRESH_URL = `${API}/api/v1/auth/refresh`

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

// `message` is the error text the user reads today.
const failures = [
    {
        name: 'status 500',
        reply: () => HttpResponse.json({ message: 'Lỗi máy chủ thử' }, { status: 500 }),
        message: FAILURE,
    },
    {
        name: 'status 400',
        reply: () => HttpResponse.json({ message: 'Số dư không đủ (thử)' }, { status: 400 }),
        message: 'Số dư không đủ (thử)',
    },
    {
        name: 'status 503',
        reply: () => HttpResponse.json({ message: 'Hệ thống đang bảo trì (thử)' }, { status: 503 }),
        message: 'Hệ thống đang bảo trì (thử)',
    },
    {
        name: 'a ValidationError (422)',
        reply: () =>
            HttpResponse.json({ error: 'ValidationFailure', message: 'Lỗi máy chủ thử' }, { status: 422 }),
        // In English, on a Vietnamese screen.
        message: 'Please check the input and try again.',
    },
]

// APPROVED CHANGE (#247): the server may have accepted these.
const unknownOutcomes = [
    { name: 'a network error', reply: () => HttpResponse.error() },
    { name: 'status 502', reply: () => new HttpResponse(null, { status: 502 }) },
    { name: 'status 504', reply: () => new HttpResponse(null, { status: 504 }) },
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
    it('T-10 [F-01 #174] after success, closes the dialog and shows no error', async () => {
        mockWallet()
        const { user } = renderPage(MyWalletPage, '/talent/wallet')

        await withdrawQuarter(user)

        expect(await screen.findByText(SUCCESS)).toBeInTheDocument()
        expect(dialog()).not.toBeInTheDocument()
        expect(screen.queryByText(FAILURE)).not.toBeInTheDocument()
    })

    // APPROVED CHANGE (#174)
    it('[F-01 #174] shows the success message once', async () => {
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
        'T-12 [F-01 #174] on $name, shows the error once, keeps the dialog open and does not reload',
        async ({ reply, message }) => {
            vi.spyOn(console, 'error').mockImplementation(() => {})
            mockWallet(reply)
            const { user } = renderPage(MyWalletPage, '/talent/wallet')

            await withdrawQuarter(user)

            expect(await screen.findByText(message)).toBeInTheDocument()
            expect(errorToasts()).toHaveLength(1)
            expect(screen.queryByText(SUCCESS)).not.toBeInTheDocument()
            expect(screen.queryByText('Lỗi máy chủ thử')).not.toBeInTheDocument()
            expect(dialog()).toBeInTheDocument()
            expect(sent).toHaveLength(1)
            expect(walletReads).toBe(1)
        },
    )

    // APPROVED CHANGE (#174)
    it.each(failures)('[F-01 #174] on $name, shows no success message', async ({ reply }) => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        mockWallet(reply)
        const { user } = renderPage(MyWalletPage, '/talent/wallet')

        await withdrawQuarter(user)
        await waitFor(() => expect(errorToasts().length).toBeGreaterThan(0))

        expect(screen.queryByText(SUCCESS)).not.toBeInTheDocument()
    })

    // APPROVED CHANGE (#174)
    it.each(failures)(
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

    // APPROVED CHANGE (#174): one error only. For 400, 503 and 422 the global handler shows it.
    it.each(failures)('[F-01 #174] on $name, shows one error', async ({ reply, message }) => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        mockWallet(reply)
        const { user } = renderPage(MyWalletPage, '/talent/wallet')

        await withdrawQuarter(user)
        await screen.findByText(message)

        expect(errorToasts()).toHaveLength(1)
    })

    it.each(unknownOutcomes)(
        '[#247] on $name, asks to check the transactions, closes the dialog and reloads',
        async ({ reply }) => {
            vi.spyOn(console, 'error').mockImplementation(() => {})
            mockWallet(reply)
            let transactionReads = 0
            server.use(
                http.get(`${API}/api/v1/transactions/my-transactions`, () => {
                    transactionReads += 1
                    return HttpResponse.json(apiResponse({ data: [] }))
                }),
            )
            const { user } = renderPage(MyWalletPage, '/talent/wallet')
            await waitFor(() => expect(transactionReads).toBe(1))

            await withdrawQuarter(user)

            expect(
                await screen.findByText(/Vui lòng kiểm tra lịch sử giao dịch trước khi thử lại/),
            ).toBeInTheDocument()
            expect(errorToasts()).toHaveLength(0)
            expect(screen.queryByText(SUCCESS)).not.toBeInTheDocument()
            expect(dialog()).not.toBeInTheDocument()
            await waitFor(() => expect(walletReads).toBe(2))
            await waitFor(() => expect(transactionReads).toBe(2))
            expect(sent).toHaveLength(1)

            await openDialog(user)
            expect(amountInput()).toHaveValue('0 VND')
            expect(confirmButton()).toBeDisabled()
        },
    )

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

    it('[#187] while sending, Escape does not close the dialog', async () => {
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
        expect(dialog()).toBeInTheDocument()

        release()
        // APPROVED CHANGE (#174): success is to be announced once.
        await waitFor(() => expect(screen.getAllByText(SUCCESS)).toHaveLength(1))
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

// The withdrawal answers 401 and the request client tries to refresh the token.
describe('wallet page: withdrawal with an expired access token', () => {
    let refreshes = 0
    const replace = vi.fn()

    beforeEach(() => {
        refreshes = 0
        replace.mockClear()
        vi.spyOn(console, 'error').mockImplementation(() => {})
        // jsdom cannot navigate, so stand in for window.location.
        const location = { pathname: '/talent/wallet', replace }
        vi.stubGlobal(
            'window',
            new Proxy(window, {
                get: (target, key) => (key === 'location' ? location : Reflect.get(target, key)),
            }),
        )
    })

    afterEach(async () => {
        // The client redirects 2 seconds after signing out and ignores any 401 until then.
        if (vi.isFakeTimers()) await act(() => vi.runOnlyPendingTimersAsync())
        vi.useRealTimers()
        vi.unstubAllGlobals()
    })

    /** Confirms a withdrawal of a quarter to the second account, then waits for `message`. */
    async function withdrawWithExpiredToken(refresh: () => Response, message: string) {
        mockWallet(() => HttpResponse.json({ message: 'fake' }, { status: 401 }))
        server.use(
            http.post(REFRESH_URL, () => {
                refreshes += 1
                return refresh()
            }),
        )
        const { user } = renderPage(MyWalletPage, '/talent/wallet')
        await openDialog(user)
        await user.selectOptions(screen.getByRole('combobox'), '0000000002')
        await user.click(screen.getByRole('button', { name: '25%' }))
        vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'], shouldAdvanceTime: true })

        await user.click(confirmButton())
        await screen.findByText(message)
        // Both toasts are raised before the dialog leaves its sending state.
        await waitFor(() =>
            expect(screen.queryByRole('button', { name: 'Đang xử lý...' })).not.toBeInTheDocument(),
        )
        // Let the toaster render the last one.
        await act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())))
    }

    const answer = (status: number) => () =>
        HttpResponse.json({ message: 'Làm mới thất bại (thử)' }, { status })

    const rejected = [401, 403, 400].map((status) => ({
        name: `status ${status}`,
        refresh: answer(status),
    }))

    const temporary = [
        { name: 'status 500', refresh: answer(500) },
        { name: 'status 503', refresh: answer(503) },
        { name: 'a network error', refresh: () => HttpResponse.error() },
    ]

    it.each(rejected)(
        'when the refresh answers $name, signs the user out and goes to sign-in',
        async ({ refresh }) => {
            await withdrawWithExpiredToken(refresh, EXPIRED)

            expect(screen.queryByText(SUCCESS)).not.toBeInTheDocument()
            expect(localStorage.getItem('refresh_token')).toBeNull()
            expect(sent).toHaveLength(1)
            expect(refreshes).toBe(1)
            await act(() => vi.advanceTimersByTimeAsync(2000))
            expect(replace).toHaveBeenCalledExactlyOnceWith('/sign-in')
        },
    )

    it.each(temporary)(
        'when the refresh fails with $name, keeps the session and the dialog input',
        async ({ refresh }) => {
            await withdrawWithExpiredToken(refresh, UNREACHABLE)

            expect(screen.queryByText(SUCCESS)).not.toBeInTheDocument()
            expect(dialog()).toBeInTheDocument()
            expect(amountInput()).toHaveValue('250.000 VND')
            expect(screen.getByRole('combobox')).toHaveValue('0000000002')
            expect(localStorage.getItem('refresh_token')).toBe('fake-refresh-token')
            expect(sent).toHaveLength(1)
            expect(refreshes).toBe(1)
            await act(() => vi.advanceTimersByTimeAsync(2000))
            expect(replace).not.toHaveBeenCalled()
        },
    )

    // APPROVED CHANGE (#174): one error only.
    it.each(rejected)('[F-01 #174] when the refresh answers $name, shows one error', async ({ refresh }) => {
        await withdrawWithExpiredToken(refresh, EXPIRED)

        expect(errorToasts()).toHaveLength(1)
    })

    // APPROVED CHANGE (#174): one error only.
    it.each(temporary)('[F-01 #174] when the refresh fails with $name, shows one error', async ({ refresh }) => {
        await withdrawWithExpiredToken(refresh, UNREACHABLE)

        expect(errorToasts()).toHaveLength(1)
    })
})

// #344: a failed load must not look like an empty wallet.
describe('wallet page: balance', () => {
    it('shows an error with a retry instead of 0 VND, then the balance', async () => {
        let fails = true
        server.use(
            http.get(`${API}/api/v1/wallets/me`, () =>
                fails
                    ? new HttpResponse(null, { status: 500 })
                    : HttpResponse.json(apiResponse(fakeWallet({ balance: 0 }))),
            ),
        )
        const { user } = renderPage(MyWalletPage, '/talent/wallet')

        expect(await screen.findByText('Không tải được số dư', {}, { timeout: 4000 })).toBeInTheDocument()
        expect(screen.queryByText('Chưa có tiền')).not.toBeInTheDocument()

        fails = false
        await user.click(screen.getByRole('button', { name: 'Thử lại' }))

        expect(await screen.findByText('Chưa có tiền')).toBeInTheDocument()
    })
})
