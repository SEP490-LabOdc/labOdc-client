import { act, screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiResponse, fakeTokenFor, fakeUser } from './fixtures'
import { renderApp } from './render-app'
import { API, server } from './server'

// What the screens do when GET /users/{own id} fails (#179).
// "APPROVED CHANGE (#179)" marks behaviour that is going to change:
// - a plain test there records what the code does today;
// - an it.fails test states the approved behaviour. It starts to fail once the
//   code does it: then turn it into it() and delete the test of today's behaviour.
// The retry button's name, "Thử lại", is assumed; no design names it yet.

const USER_URL = `${API}/api/v1/users/${fakeUser.id}`
const PROFILE_URL = `${USER_URL}/profile`

const storedUser = {
    ...fakeUser,
    email: 'user@example.test',
    phone: '0000000000',
    gender: 'MALE',
    birthDate: '2000-05-20',
    address: 'Địa chỉ thử',
    avatarUrl: 'https://files.example.test/avatar.png',
    status: 'ACTIVE',
}

const storedPayload = {
    fullName: storedUser.fullName,
    phone: storedUser.phone,
    gender: storedUser.gender,
    birthDate: storedUser.birthDate,
    address: storedUser.address,
    avatarUrl: storedUser.avatarUrl,
}

let isUserDown: boolean
let userReads: number
let profileWrites: unknown[]

beforeEach(() => {
    isUserDown = false
    userReads = 0
    profileWrites = []
    server.use(
        http.get(USER_URL, () => {
            userReads += 1
            return isUserDown
                ? HttpResponse.json({ message: 'fake' }, { status: 500 })
                : HttpResponse.json(apiResponse(storedUser))
        }),
        http.put(PROFILE_URL, async ({ request }) => {
            profileWrites.push(await request.json())
            return HttpResponse.json(apiResponse(storedUser))
        }),
        // The layout reads notifications.
        http.get(`${API}/api/v1/notifications/users/${fakeUser.id}`, () => HttpResponse.json(apiResponse([]))),
        http.get(`${API}/api/v1/notifications/users/${fakeUser.id}/unread`, () => HttpResponse.json(apiResponse([]))),
    )
    // The router and React log the caught errors.
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
    vi.restoreAllMocks()
})

const wait = { timeout: 3000 }
const crashPage = () => screen.queryByText(/Ồ! Đã xảy ra lỗi/)
const saveButton = () => screen.queryByRole('button', { name: 'Cập nhật hồ sơ' })
const field = (name: string) => screen.getByRole('textbox', { name })
const header = () => within(screen.getByRole('banner'))

/** Opens the profile settings and waits for the root route and the form to read the user. */
async function openProfile() {
    const app = renderApp('/talent/settings')
    await screen.findByRole('heading', { name: 'Hồ sơ' }, wait)
    await waitFor(() => expect(userReads).toBeGreaterThanOrEqual(2), wait)
    return app
}

async function expectStoredProfile() {
    await waitFor(() => expect(field('Họ và tên')).toHaveValue(storedUser.fullName), wait)
    expect(field('Số điện thoại')).toHaveValue(storedUser.phone)
    expect(field('Địa chỉ')).toHaveValue(storedUser.address)
    expect(field('Email')).toHaveValue(storedUser.email)
}

describe('profile form: the user fetch succeeds', () => {
    it('shows the stored profile and saves it unchanged', async () => {
        const { user } = await openProfile()
        await expectStoredProfile()

        await user.click(saveButton()!)

        await waitFor(() => expect(profileWrites).toEqual([storedPayload]), wait)
    })
})

describe('profile form: the user fetch fails', () => {
    beforeEach(() => {
        isUserDown = true
    })

    // APPROVED CHANGE (#179): today the form opens blank, shows no error, and a
    // save replaces the stored birth date, address and avatar with empty values.
    it('today opens blank and saves over the stored profile', async () => {
        const { user } = await openProfile()

        expect(field('Họ và tên')).toHaveValue('')
        expect(field('Số điện thoại')).toHaveValue('')
        expect(screen.queryByRole('button', { name: /thử lại/i })).not.toBeInTheDocument()

        await user.type(field('Họ và tên'), 'Tên Mới')
        await user.type(field('Số điện thoại'), '0000000009')
        await user.click(saveButton()!)

        await waitFor(
            () =>
                expect(profileWrites).toEqual([
                    {
                        fullName: 'Tên Mới',
                        phone: '0000000009',
                        gender: 'OTHER',
                        birthDate: null,
                        address: '',
                        avatarUrl: '',
                    },
                ]),
            wait,
        )
    })

    // APPROVED CHANGE (#179)
    it.fails('shows an error with a retry and cannot save', async () => {
        await openProfile()

        expect(await screen.findByRole('button', { name: /thử lại/i }, { timeout: 1000 })).toBeEnabled()
        const save = saveButton()
        if (save) expect(save).toBeDisabled()
        expect(profileWrites).toEqual([])
    })

    // APPROVED CHANGE (#179)
    it.fails('loads the form on retry, and can then save', async () => {
        const { user } = await openProfile()
        const retry = await screen.findByRole('button', { name: /thử lại/i }, { timeout: 1000 })

        isUserDown = false
        await user.click(retry)

        await expectStoredProfile()
        expect(saveButton()).toBeEnabled()
        await user.click(saveButton()!)
        await waitFor(() => expect(profileWrites).toEqual([storedPayload]), wait)
    })
})

describe('user detail page: own account, the user fetch fails', () => {
    const PAGES = [
        ['admin', 'SYSTEM_ADMIN', `/admin/users/${fakeUser.id}`],
        ['lab admin', 'LAB_ADMIN', `/lab-admin/users/${fakeUser.id}`],
    ] as const

    beforeEach(() => {
        isUserDown = true
    })

    const open = (role: string, path: string) => renderApp(path, { token: fakeTokenFor(role) })

    describe.each(PAGES)('%s', (_name, role, path) => {
        // APPROVED CHANGE (#179): today the page reads the name of a user that
        // has only an id and a role, and the whole screen is replaced.
        it('today crashes', async () => {
            open(role, path)

            await waitFor(() => expect(crashPage()).toBeInTheDocument(), wait)
            expect(vi.mocked(console.error).mock.calls.flat().map(String).join('\n')).toContain(
                "TypeError: Cannot read properties of undefined (reading '0')",
            )
        })

        // APPROVED CHANGE (#179)
        it.fails('shows its own error instead', async () => {
            open(role, path)

            await waitFor(() => expect(Boolean(crashPage()) || userReads >= 2).toBe(true), wait)
            expect(crashPage()).not.toBeInTheDocument()
            expect(
                await screen.findByRole('heading', { name: 'Lỗi tải dữ liệu' }, { timeout: 1000 }),
            ).toBeInTheDocument()
        })

        // APPROVED CHANGE (#179): the first read (root route) fails and the next
        // ones are still in flight.
        it.fails('waits without crashing while the user is loading', async () => {
            let release = () => {}
            const held = new Promise<void>((resolve) => {
                release = resolve
            })
            server.use(
                http.get(USER_URL, async () => {
                    userReads += 1
                    if (userReads === 1) return HttpResponse.json({ message: 'fake' }, { status: 500 })
                    await held
                    return HttpResponse.json(apiResponse(storedUser))
                }),
            )

            try {
                open(role, path)
                await waitFor(() => expect(Boolean(crashPage()) || userReads >= 2).toBe(true), wait)

                expect(crashPage()).not.toBeInTheDocument()
                expect(screen.queryByRole('button', { name: 'Vô hiệu hóa' })).not.toBeInTheDocument()

                release()
                expect(
                    await screen.findByRole('heading', { name: storedUser.fullName }, { timeout: 1000 }),
                ).toBeInTheDocument()
            } finally {
                release()
            }
        })
    })
})

describe('header and sidebar: the user fetch fails', () => {
    it.each([
        ['SYSTEM_ADMIN', '/admin/settings/appearance', 'Quản lý người dùng'],
        ['LAB_ADMIN', '/lab-admin/settings/appearance', 'Quản lý công ty'],
    ])('render for a %s from the token, and the page opens', async (role, path, menu) => {
        isUserDown = true

        renderApp(path, { token: fakeTokenFor(role) })

        expect(await screen.findByRole('heading', { name: 'Giao diện' }, wait)).toBeInTheDocument()
        // The menu of the token's role, and the avatar without a name.
        expect(screen.getByText(menu)).toBeInTheDocument()
        expect(header().getByRole('button', { name: 'U' })).toBeInTheDocument()
        expect(crashPage()).not.toBeInTheDocument()
    })
})

describe('after the user has been fetched, or is fetched later', () => {
    it('keeps the full profile when a later fetch fails, and can still save it', async () => {
        const { user, router } = renderApp('/talent/settings/appearance')
        await screen.findByRole('heading', { name: 'Giao diện' }, wait)
        expect(header().getByRole('button', { name: 'NT' })).toBeInTheDocument()

        isUserDown = true
        const readsBefore = userReads
        await act(() => router.navigate({ to: '/talent/settings' }))
        await waitFor(() => expect(userReads).toBeGreaterThanOrEqual(readsBefore + 2), wait)

        await expectStoredProfile()
        expect(header().getByRole('button', { name: 'NT' })).toBeInTheDocument()
        await user.click(saveButton()!)
        await waitFor(() => expect(profileWrites).toEqual([storedPayload]), wait)
    })

    it('replaces the token data with the profile on a later navigation', async () => {
        isUserDown = true
        const { router } = renderApp('/talent/settings/appearance')
        await screen.findByRole('heading', { name: 'Giao diện' }, wait)
        expect(header().getByRole('button', { name: 'U' })).toBeInTheDocument()
        expect(screen.queryByText(storedUser.fullName)).not.toBeInTheDocument()

        isUserDown = false
        await act(() => router.navigate({ to: '/talent/settings' }))

        await expectStoredProfile()
        expect(await header().findByRole('button', { name: 'NT' }, wait)).toBeInTheDocument()
        // The sidebar's name and email.
        expect(screen.getByText(storedUser.fullName)).toBeInTheDocument()
        expect(screen.getByText(storedUser.email)).toBeInTheDocument()
    })
})
