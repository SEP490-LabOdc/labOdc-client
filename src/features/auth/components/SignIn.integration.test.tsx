import { screen, waitFor } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuthStore } from '@/shared/stores/authStore'
import { apiResponse, fakeTokenFor, fakeUser } from '@/test/fixtures'
import { renderApp } from '@/test/render-app'
import { API, server } from '@/test/server'
import { hold, mockOtherPages, mockSession } from '@/test/systemTemplates'

// Characterisation of the sign-in screen: what it does today (#185).

// The real widget loads Google's script. The stand-in hands the app a fake credential.
let googleCredential: string | undefined
vi.mock('@react-oauth/google', () => ({
    GoogleLogin: ({
        onSuccess,
        onError,
    }: {
        onSuccess: (response: { credential?: string }) => void
        onError: () => void
    }) => (
        <div>
            <button type="button" onClick={() => onSuccess({ credential: googleCredential })}>
                fake google reply
            </button>
            <span onClick={onError}>fake google error</span>
        </div>
    ),
}))

const LOGIN_URL = `${API}/api/v1/auth/login`
const GOOGLE_URL = `${API}/api/v1/auth/google`
const EMAIL = 'nguoi.thu@example.test'
const PASSWORD = 'fake-password'
const SUCCESS = 'Đăng nhập thành công!'
const FAILED = 'Đăng nhập thất bại!'

const ROLES = [
    ['SYSTEM_ADMIN', '/admin'],
    ['LAB_ADMIN', '/lab-admin'],
    ['MENTOR', '/mentor'],
    ['COMPANY', '/company-manage'],
    ['USER', '/talent'],
] as const

let logins: unknown[]

beforeEach(() => {
    logins = []
    googleCredential = 'fake-google-id-token'
    // As in the browser: the request client reads window.location on a 401.
    window.history.pushState({}, '', '/sign-in')
    // The dashboards behind the redirect ask for their own data; they are not under test.
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    mockOtherPages()
})

afterEach(() => {
    window.history.pushState({}, '', '/')
    vi.restoreAllMocks()
})

const tokens = (role: string) => ({
    accessToken: fakeTokenFor(role),
    refreshToken: 'fake-refresh-token',
})

function mockLogin(url: string, reply: () => Response | Promise<Response>) {
    server.use(
        http.post(url, async ({ request }) => {
            logins.push(await request.json())
            return reply()
        }),
    )
}

const succeedWith = (role: string, extra: object = {}) => () =>
    HttpResponse.json(apiResponse({ ...tokens(role), ...extra }))

const failWith = (status: number) => () =>
    HttpResponse.json({ message: 'Sai thông tin thử' }, { status })

const open = (path = '/sign-in') => renderApp(path, { signedIn: false })

const submitButton = () => screen.getByRole('button', { name: 'Đăng nhập' })
const userEmail = () => screen.findByRole('textbox', { name: 'Email' })
// The company labels point at a wrapper div, not the input, so these go by placeholder.
const companyEmail = () => screen.findByPlaceholderText('congty@email.com')
const passwordField = () => screen.getByPlaceholderText<HTMLInputElement>('********')
const companyPassword = () => screen.getByPlaceholderText('Nhập mật khẩu của bạn')

async function signInAsUser(user: UserEvent, password = PASSWORD) {
    await user.type(await userEmail(), EMAIL)
    await user.type(passwordField(), password)
    await user.click(submitButton())
}

async function signInAsCompany(user: UserEvent, password = PASSWORD) {
    await user.type(await companyEmail(), EMAIL)
    await user.type(companyPassword(), password)
    await user.click(submitButton())
}

const FORMS = [
    ['user form', '/sign-in', signInAsUser],
    ['company form', '/sign-in?mode=company', signInAsCompany],
] as const

describe.each(FORMS)('%s: success', (_name, path, signIn) => {
    it.each(ROLES)('takes a %s to %s with only email and password sent', async (role, home) => {
        mockSession(role)
        mockLogin(LOGIN_URL, succeedWith(role))
        const { user, router } = open(path)

        await signIn(user)

        expect(await screen.findByText(SUCCESS)).toBeInTheDocument()
        await waitFor(() => expect(router.state.location.pathname.replace(/\/$/, '')).toBe(home))
        expect(logins).toEqual([{ email: EMAIL, password: PASSWORD }])
        expect(useAuthStore.getState().user).toMatchObject({ userId: fakeUser.id, role })
        expect(localStorage.getItem('access_token')).toBe(fakeTokenFor(role))
        expect(localStorage.getItem('refresh_token')).toBe('fake-refresh-token')
        expect(localStorage.getItem('user_id')).toBe(fakeUser.id)
    })
})

describe.each(FORMS)('%s: failure', (_name, path, signIn) => {
    it.each([401, 500])('stays signed out on the sign-in page on a %i', async (status) => {
        mockLogin(LOGIN_URL, failWith(status))
        const { user, router } = open(path)

        await signIn(user)

        expect(await screen.findByText(FAILED)).toBeInTheDocument()
        expect(screen.queryByText('Sai thông tin thử')).not.toBeInTheDocument()
        expect(router.state.location.pathname).toBe('/sign-in')
        expect(useAuthStore.getState()).toMatchObject({ user: null, accessToken: '' })
        expect(localStorage.getItem('access_token')).toBeNull()
        expect(submitButton()).toBeEnabled()
    })

    it('shows the server message as well on a 400', async () => {
        mockLogin(LOGIN_URL, failWith(400))
        const { user } = open(path)

        await signIn(user)

        expect(await screen.findByText(FAILED)).toBeInTheDocument()
        expect(screen.getByText('Sai thông tin thử')).toBeInTheDocument()
    })

    it('disables the button while the request is pending', async () => {
        const { held, release } = hold()
        mockLogin(LOGIN_URL, async () => {
            await held
            return failWith(500)()
        })
        const { user } = open(path)

        try {
            await signIn(user)

            await waitFor(() => expect(logins).toHaveLength(1))
            expect(screen.getByRole('button', { name: /Đăng nhập$|Đang xử lý…/ })).toBeDisabled()
        } finally {
            release()
        }
        expect(await screen.findByText(FAILED)).toBeInTheDocument()
    })
})

describe('user form: validation', () => {
    it('shows both errors and sends nothing when empty', async () => {
        const { user } = open()
        await userEmail()

        await user.click(submitButton())

        // English text in a Vietnamese screen.
        expect(await screen.findByText('Please enter your email')).toBeInTheDocument()
        expect(screen.getByText('Vui lòng nhập mật khẩu')).toBeInTheDocument()
        expect(logins).toEqual([])
    })

    it('rejects a 7 character password', async () => {
        const { user } = open()

        await signInAsUser(user, '1234567')

        expect(await screen.findByText('Mật khẩu phải dài ít nhất 8 ký tự')).toBeInTheDocument()
        expect(logins).toEqual([])
    })

    it('accepts an 8 character password', async () => {
        mockLogin(LOGIN_URL, failWith(500))
        const { user } = open()

        await signInAsUser(user, '12345678')

        await waitFor(() => expect(logins).toEqual([{ email: EMAIL, password: '12345678' }]))
    })

    it('rejects a malformed email', async () => {
        const { user } = open()
        await user.type(await userEmail(), 'khong-phai-email')
        await user.type(passwordField(), PASSWORD)

        await user.click(submitButton())

        expect(await screen.findByText('Invalid email address')).toBeInTheDocument()
        expect(logins).toEqual([])
    })
})

describe('company form: validation', () => {
    it('leaves both inputs without an accessible name', async () => {
        open('/sign-in?mode=company')

        expect(await companyEmail()).not.toHaveAccessibleName()
        expect(companyPassword()).not.toHaveAccessibleName()
    })

    it('shows both errors and sends nothing when empty', async () => {
        const { user } = open('/sign-in?mode=company')
        await companyEmail()

        await user.click(submitButton())

        expect(await screen.findByText('Địa chỉ email không hợp lệ')).toBeInTheDocument()
        expect(screen.getByText('Mật khẩu không được để trống')).toBeInTheDocument()
        expect(logins).toEqual([])
    })

    // The user form asks for 8 characters; this one does not.
    it('accepts a 1 character password', async () => {
        mockLogin(LOGIN_URL, failWith(500))
        const { user } = open('/sign-in?mode=company')

        await signInAsCompany(user, 'x')

        await waitFor(() => expect(logins).toEqual([{ email: EMAIL, password: 'x' }]))
    })

    it('does not send "remember me"', async () => {
        mockLogin(LOGIN_URL, failWith(500))
        const { user } = open('/sign-in?mode=company')
        await user.click(await screen.findByRole('checkbox', { name: 'Ghi nhớ đăng nhập' }))

        await signInAsCompany(user)

        await waitFor(() => expect(logins).toEqual([{ email: EMAIL, password: PASSWORD }]))
    })
})

describe('tabs', () => {
    it('opens the user tab by default and switches to the company tab', async () => {
        const { user } = open()
        expect(await userEmail()).toBeInTheDocument()

        await user.click(screen.getByRole('tab', { name: 'Doanh nghiệp' }))

        expect(await companyEmail()).toBeInTheDocument()
        expect(screen.queryByRole('button', { name: 'Đăng nhập với Google' })).not.toBeInTheDocument()
    })
})

describe('the ?redirect= parameter', () => {
    // The guard sets it, but neither form reads it.
    it.each(FORMS)('is ignored by the %s', async (_name, path, signIn) => {
        mockSession('USER')
        mockLogin(LOGIN_URL, succeedWith('USER'))
        const join = path.includes('?') ? '&' : '?'
        const { user, router } = open(`${path}${join}redirect=%2Ftalent%2Fwallet`)

        await signIn(user)

        await waitFor(() => expect(router.state.location.pathname.replace(/\/$/, '')).toBe('/talent'))
    })
})

describe('the role used for the landing page', () => {
    it('takes data.user.role over the role in the token, but the server user decides the guard', async () => {
        mockSession('MENTOR')
        mockLogin(LOGIN_URL, succeedWith('USER', { user: { role: 'MENTOR' } }))
        const { user, router } = open()

        await signInAsUser(user)

        await waitFor(() => expect(router.state.location.pathname.replace(/\/$/, '')).toBe('/mentor'))
    })
})

describe('Google sign-in', () => {
    const reply = () => screen.findByRole('button', { name: 'fake google reply', hidden: true })
    const googleButton = () => screen.findByRole('button', { name: /Đăng nhập với Google/ })

    it.each(ROLES)('sends the ID token and takes a %s to %s', async (role, home) => {
        mockSession(role)
        mockLogin(GOOGLE_URL, succeedWith(role))
        const { user, router } = open()

        await user.click(await googleButton())

        await waitFor(() => expect(router.state.location.pathname.replace(/\/$/, '')).toBe(home))
        expect(logins).toEqual([{ idToken: 'fake-google-id-token' }])
        // The server's message replaces the default success text.
        expect(screen.getByText('ok')).toBeInTheDocument()
        expect(useAuthStore.getState().user).toMatchObject({ role })
    })

    it('stays signed out when the server rejects the token', async () => {
        mockLogin(GOOGLE_URL, failWith(401))
        const { user, router } = open()
        await reply()

        await user.click(await googleButton())

        expect(await screen.findByText(FAILED)).toBeInTheDocument()
        expect(router.state.location.pathname).toBe('/sign-in')
        expect(useAuthStore.getState().accessToken).toBe('')
    })

    it('sends nothing when Google returns no credential', async () => {
        googleCredential = undefined
        const { user } = open()

        await user.click(await googleButton())

        expect(
            await screen.findByText('Đăng nhập Google thất bại: Không nhận được ID token'),
        ).toBeInTheDocument()
        expect(logins).toEqual([])
    })

    it('shows an error when the widget fails', async () => {
        const { user } = open()
        await reply()

        await user.click(screen.getByText('fake google error'))

        expect(await screen.findByText('Đăng nhập Google thất bại')).toBeInTheDocument()
        expect(logins).toEqual([])
    })
})
