import axios, { AxiosError } from 'axios'
import { http, HttpResponse, type JsonBodyType } from 'msw'
import { toast } from 'sonner'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fakeAccessToken, fakeUser } from '@/test/fixtures'
import { API, server } from '@/test/server'

// Characterisation of the request client. #179 changed what a temporary refresh
// failure does.

const DATA_URL = `${API}/api/v1/things`
const REFRESH_URL = `${API}/api/v1/auth/refresh`
const EXPIRED = 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
const UNREACHABLE = 'Không thể kết nối đến máy chủ. Vui lòng thử lại.'
// Same claims, another signature: the auth store decodes the new token.
const NEW_TOKEN = `${fakeAccessToken}-2`
const OLD = `Bearer ${fakeAccessToken}`
const NEW = `Bearer ${NEW_TOKEN}`

let apiRequest: typeof import('./request').default
let store: typeof import('@/shared/stores/authStore').useAuthStore
let location: { pathname: string; replace: ReturnType<typeof vi.fn> }
/** Path and Authorization header of each data request, in order. */
let sent: string[]
let refreshes: unknown[]

beforeEach(async () => {
    // The client keeps its refresh state in module variables: load it afresh.
    vi.resetModules()
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'], shouldAdvanceTime: true })
    // jsdom cannot navigate, so stand in for window.location.
    location = { pathname: '/talent', replace: vi.fn() }
    vi.stubGlobal('window', new Proxy(window, {
        get: (target, key) => (key === 'location' ? location : Reflect.get(target, key)),
    }))
    vi.spyOn(toast, 'error')
    sent = []
    refreshes = []
    store = (await import('@/shared/stores/authStore')).useAuthStore
    store.getState().setTokens(fakeAccessToken, 'fake-refresh-token')
    apiRequest = (await import('./request')).default
})

afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
})

const status = (code: number) => HttpResponse.json({ message: 'fake' }, { status: code })

/** Answers 401 to the old token and 200 to any other. */
function mockData(reply?: (authorization: string | null) => Response) {
    server.use(
        http.get(`${DATA_URL}/:id`, ({ request, params }) => {
            const authorization = request.headers.get('Authorization')
            sent.push(`${String(params.id)} ${authorization}`)
            if (reply) return reply(authorization)
            return authorization === OLD ? status(401) : HttpResponse.json({ id: params.id })
        }),
    )
}

function mockRefresh(reply: () => Response | Promise<Response> = () => refreshed()) {
    server.use(
        http.post(REFRESH_URL, async ({ request }) => {
            refreshes.push(await request.json())
            return reply()
        }),
    )
}

const refreshed = (body: JsonBodyType = { data: { accessToken: NEW_TOKEN } }) => HttpResponse.json(body)

const get = (id: string | number) => apiRequest.get(`${DATA_URL}/${id}`)

/** Settles to the response, or to the error the caller receives. */
const outcome = (request: Promise<unknown>) => request.then(
    (value) => value,
    (error: unknown) => error,
)

const expectSignedIn = () => {
    expect(store.getState().accessToken).toBe(fakeAccessToken)
    expect(store.getState().refreshToken).toBe('fake-refresh-token')
    expect(localStorage.getItem('refresh_token')).toBe('fake-refresh-token')
}

async function expectSessionKept() {
    expectSignedIn()
    expect(toast.error).toHaveBeenCalledExactlyOnceWith(UNREACHABLE, { id: 'refresh-connection-failed' })
    await vi.advanceTimersByTimeAsync(2000)
    expect(location.replace).not.toHaveBeenCalled()
}

async function expectSignedOut() {
    expect(store.getState()).toMatchObject({ user: null, accessToken: '', refreshToken: '' })
    expect(localStorage.length).toBe(0)
    expect(toast.error).toHaveBeenCalledExactlyOnceWith(EXPIRED, { duration: 2000 })
    expect(location.replace).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(2000)
    expect(location.replace).toHaveBeenCalledExactlyOnceWith('/sign-in')
}

describe('request client: refresh succeeds', () => {
    it('stores the new access token and sends the request again with it', async () => {
        mockData()
        mockRefresh()

        const response = await get(1)

        expect(response.data).toEqual({ id: '1' })
        expect(refreshes).toEqual([{ userId: fakeUser.id, refreshToken: 'fake-refresh-token' }])
        expect(sent).toEqual([`1 ${OLD}`, `1 ${NEW}`])
        expect(store.getState().accessToken).toBe(NEW_TOKEN)
        expect(store.getState().refreshToken).toBe('fake-refresh-token')
        expect(localStorage.getItem('access_token')).toBe(NEW_TOKEN)
        expect(toast.error).not.toHaveBeenCalled()
    })

    it('sends an empty userId when storage has none', async () => {
        localStorage.removeItem('user_id')
        mockData()
        mockRefresh()

        await get(1)

        expect(refreshes).toEqual([{ userId: '', refreshToken: 'fake-refresh-token' }])
    })
})

describe('request client: no refresh attempted', () => {
    it.each([400, 403, 500])('passes a %i from a data request to the caller', async (code) => {
        mockData(() => status(code))

        expect(await outcome(get(1))).toMatchObject({ response: { status: code } })

        expect(refreshes).toEqual([])
        expectSignedIn()
        expect(toast.error).not.toHaveBeenCalled()
    })

    it('signs out on a 401 when there is no refresh token', async () => {
        store.setState({ refreshToken: '' })
        mockData()

        expect(await outcome(get(1))).toMatchObject({ response: { status: 401 } })

        expect(refreshes).toEqual([])
        await expectSignedOut()
    })
})

describe('request client: the server rejects the refresh', () => {
    it.each([400, 401, 403])('signs out on %i and gives the caller the refresh error', async (code) => {
        mockData()
        mockRefresh(() => status(code))

        const error = await outcome(get(1))

        expect(error).toMatchObject({ response: { status: code }, config: { url: REFRESH_URL.replace(API, '') } })
        expect(refreshes).toHaveLength(1)
        expect(sent).toEqual([`1 ${OLD}`])
        await expectSignedOut()
    })

    it('on the sign-in page, signs out with no message and no redirect', async () => {
        location.pathname = '/sign-in'
        mockData()
        mockRefresh(() => status(401))

        await outcome(get(1))
        await vi.advanceTimersByTimeAsync(2000)

        expect(localStorage.length).toBe(0)
        expect(toast.error).not.toHaveBeenCalled()
        expect(location.replace).not.toHaveBeenCalled()
    })

    it('until the redirect, passes a later 401 to the caller without refreshing', async () => {
        mockData()
        mockRefresh(() => status(401))
        await outcome(get(1))
        store.getState().setTokens(fakeAccessToken, 'fake-refresh-token')

        expect(await outcome(get(2))).toMatchObject({ response: { status: 401 } })

        expect(refreshes).toHaveLength(1)
        expectSignedIn()
    })
})

describe('request client: the refresh fails for a temporary reason', () => {
    // Changed by #179: the session is kept and the user can retry.
    // The mock does not run the XHR timeout, so this adapter raises the error
    // axios raises for it, after the timeout the client is configured with.
    it('keeps the session when the refresh times out after 5 seconds', async () => {
        const realAdapter = axios.defaults.adapter
        const send = axios.getAdapter(realAdapter)
        axios.defaults.adapter = (config) => {
            if (config.url !== '/api/v1/auth/refresh') return send(config)
            refreshes.push(JSON.parse(String(config.data)))
            return new Promise((_resolve, reject) => {
                setTimeout(() => reject(new AxiosError(
                    `timeout of ${config.timeout}ms exceeded`, AxiosError.ECONNABORTED, config,
                )), config.timeout)
            })
        }
        try {
            // The client copies the default adapter when it loads.
            vi.resetModules()
            store = (await import('@/shared/stores/authStore')).useAuthStore
            apiRequest = (await import('./request')).default
            mockData()

            const result = outcome(get(1))
            await vi.waitFor(() => expect(refreshes).toHaveLength(1))
            await vi.advanceTimersByTimeAsync(4000)
            expectSignedIn()
            await vi.advanceTimersByTimeAsync(1000)

            expect(await result).toMatchObject({ code: 'ECONNABORTED', message: 'timeout of 5000ms exceeded' })
            await expectSessionKept()
        } finally {
            axios.defaults.adapter = realAdapter
        }
    })

    it('keeps the session on a network error', async () => {
        mockData()
        mockRefresh(() => HttpResponse.error())

        expect(await outcome(get(1))).toMatchObject({ code: 'ERR_NETWORK' })

        await expectSessionKept()
    })

    it.each([408, 429, 500, 502, 503])('keeps the session on %i', async (code) => {
        mockData()
        mockRefresh(() => status(code))

        expect(await outcome(get(1))).toMatchObject({ response: { status: code } })

        await expectSessionKept()
    })

    it('keeps the session when a 200 reply holds no access token', async () => {
        mockData()
        mockRefresh(() => refreshed({ data: {} }))

        expect(await outcome(get(1))).toBeInstanceOf(Error)

        await expectSessionKept()
    })

    it('refreshes again on a later request', async () => {
        mockData()
        mockRefresh(() => status(500))
        await outcome(get(1))
        mockRefresh()

        const response = await get(2)

        expect(response.data).toEqual({ id: '2' })
        expect(refreshes).toHaveLength(2)
        expect(store.getState().accessToken).toBe(NEW_TOKEN)
    })
})

describe('request client: several requests during one refresh', () => {
    /** Holds the refresh reply until all three requests have had their 401. */
    async function sendThreeThenRefresh(reply: () => Response) {
        let release = () => {}
        const held = new Promise<void>((resolve) => { release = resolve })
        mockRefresh(async () => {
            await held
            return reply()
        })
        const answered: string[] = []
        const count = ({ request }: { request: Request }) => {
            if (request.url.startsWith(DATA_URL)) answered.push(request.url)
        }
        server.events.on('response:mocked', count)

        const results = [outcome(get(1))]
        await vi.waitFor(() => expect(refreshes).toHaveLength(1))
        results.push(outcome(get(2)), outcome(get(3)))
        await vi.waitFor(() => expect(answered).toHaveLength(3))
        // Lets the client read the 401 replies and queue the requests.
        await vi.advanceTimersByTimeAsync(50)
        release()
        const settled = await Promise.all(results)
        server.events.removeListener('response:mocked', count)
        return settled
    }

    it('refreshes once and sends every request again with the new token', async () => {
        mockData()

        const results = await sendThreeThenRefresh(() => refreshed())

        expect(results).toMatchObject([{ data: { id: '1' } }, { data: { id: '2' } }, { data: { id: '3' } }])
        expect(refreshes).toHaveLength(1)
        expect(sent.slice(0, 3)).toEqual([`1 ${OLD}`, `2 ${OLD}`, `3 ${OLD}`])
        expect(sent.slice(3).sort()).toEqual([`1 ${NEW}`, `2 ${NEW}`, `3 ${NEW}`])
    })

    const expectQueueRejected = (results: unknown[], code: number) => {
        expect(results).toMatchObject([
            { response: { status: code } },
            { message: 'Token refresh failed' },
            { message: 'Token refresh failed' },
        ])
        expect(sent).toHaveLength(3)
    }

    it('rejects every request and signs out once when the refresh is rejected', async () => {
        mockData()

        const results = await sendThreeThenRefresh(() => status(401))

        expectQueueRejected(results, 401)
        await expectSignedOut()
    })

    // Changed by #179: a 500 keeps the session and lets the user retry.
    it('rejects every request with the refresh error and keeps the session on a 500', async () => {
        mockData()

        const results = await sendThreeThenRefresh(() => status(500))

        expect(results[0]).toMatchObject({ response: { status: 500 } })
        expect(results[1]).toBe(results[0])
        expect(results[2]).toBe(results[0])
        expect(sent).toHaveLength(3)
        await expectSessionKept()
    })

    // Looks wrong: a queued request is not marked as retried, so its own 401
    // starts a second refresh before the client gives up.
    it('currently: refreshes a second time when a queued request is still 401', async () => {
        // Request 2 is refused with either token.
        mockData((authorization) =>
            authorization === NEW && !sent.at(-1)?.startsWith('2 ') ? HttpResponse.json({}) : status(401),
        )

        const results = await sendThreeThenRefresh(() => refreshed())

        expect(refreshes).toHaveLength(2)
        expect(sent.filter((entry) => entry.startsWith('2 '))).toHaveLength(3)
        expect(results[1]).toMatchObject({ response: { status: 401 } })
        await expectSignedOut()
    })
})

describe('request client: the retried request is still 401', () => {
    it('refreshes only once, then signs out', async () => {
        mockData(() => status(401))
        mockRefresh()

        expect(await outcome(get(1))).toMatchObject({ response: { status: 401 } })

        expect(refreshes).toHaveLength(1)
        expect(sent).toEqual([`1 ${OLD}`, `1 ${NEW}`])
        await expectSignedOut()
    })
})
