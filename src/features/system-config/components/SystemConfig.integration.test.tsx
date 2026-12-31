import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiResponse, fakeAccessToken } from '@/test/fixtures'
import { renderApp } from '@/test/render-app'
import { API, server } from '@/test/server'
import { hold, mockOtherPages, mockSession } from '@/test/systemTemplates'
import { nth } from '@/test/nth'

// Characterisation: what the screen does today (#195).

const PATH = '/admin/system-config'
const URL_LIST = `${API}/api/v1/system-configs`
const RATES = { systemFeeRate: 0.1, mentorShareRate: 0.2, talentShareRate: 0.7 }

const fakeConfig = (id: string, name: string, properties: object = {}) => ({
    id,
    name,
    description: `Mô tả ${name}`,
    properties,
    createdAt: '2026-03-01T08:00:00',
    updatedAt: '2026-03-05T14:30:00',
    createdBy: null,
    updatedBy: null,
    isDeleted: false,
})

const feeConfig = (properties: object = RATES) => fakeConfig('cfg-fee', 'fee-distribution', properties)

let stored = [feeConfig(), fakeConfig('cfg-mail', 'email-config')]
let lists: string[] = []
let sent: { method: string; path: string; body: unknown; authorization: string | null }[] = []

type Reply = () => Response | Promise<Response>

const ok: Reply = () => HttpResponse.json(apiResponse(null))
const failure = (status: number) => () =>
    HttpResponse.json({ message: 'Lỗi máy chủ thử' }, { status })

const record = async (request: Request) => {
    const body = await request.json()
    sent.push({
        method: request.method,
        path: new URL(request.url).pathname,
        body,
        authorization: request.headers.get('Authorization'),
    })
    return body as { name?: string; properties: object }
}

/** A successful write changes what the next list returns. */
function mockConfigs(writeReply: Reply = ok) {
    server.use(
        http.get(URL_LIST, ({ request }) => {
            lists.push(new URL(request.url).search)
            return HttpResponse.json(apiResponse({ data: stored }))
        }),
        http.put(`${URL_LIST}/:id`, async ({ request, params }) => {
            const body = await record(request)
            const response = await writeReply()
            if (response.ok)
                stored = stored.map((c) =>
                    c.id === params.id
                        ? { ...c, properties: body.properties, updatedAt: '2026-04-01T09:00:00' }
                        : c,
                )
            return response
        }),
        http.post(URL_LIST, async ({ request }) => {
            const body = await record(request)
            const response = await writeReply()
            if (response.ok)
                stored = [...stored, fakeConfig('cfg-new', body.name!, body.properties)]
            return response
        }),
    )
}

const write = (method: string, path: string, body: unknown) => ({
    method,
    path,
    body,
    authorization: `Bearer ${fakeAccessToken}`,
})
const feeUpdate = (properties: object) =>
    write('PUT', '/api/v1/system-configs/cfg-fee', { properties })

beforeEach(() => {
    stored = [feeConfig(), fakeConfig('cfg-mail', 'email-config')]
    lists = []
    sent = []
    mockSession('SYSTEM_ADMIN')
    // The mutation hooks and the request layer log failures.
    vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => vi.restoreAllMocks())

const heading = () => screen.queryByRole('heading', { name: 'Cấu hình hệ thống' })

async function openPage() {
    const app = renderApp(PATH)
    await screen.findByRole('heading', { name: 'Cấu hình hệ thống' }, { timeout: 5000 })
    return app
}

const bodyRows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1)
const rows = () =>
    bodyRows().map((row) =>
        within(row)
            .getAllByRole('cell')
            .slice(0, -1)
            .map((cell) => cell.textContent),
    )
const toasts = () =>
    [...document.querySelectorAll('[data-sonner-toast]')].map((toast) => toast.textContent)

const rate = (which: 'System Fee' | 'Mentor Share' | 'Talent Share') =>
    screen.getByLabelText(new RegExp(`${which} Rate`)) as HTMLInputElement
const setRate = (which: Parameters<typeof rate>[0], value: string) =>
    fireEvent.change(rate(which), { target: { value } })
const confirmFees = async (user: { click: (element: Element) => Promise<void> }) =>
    user.click(await screen.findByRole('button', { name: 'Đổi tỷ lệ' }))
const save = () => screen.getByRole('button', { name: 'Lưu thay đổi' })

async function openFee(user: UserEvent) {
    await user.click(await screen.findByText('Phân chia phí'))
}

const dialog = () => screen.queryByRole('dialog', { name: 'Tạo cấu hình mới' })
const form = () => within(dialog()!)
const nameInput = () => form().getByPlaceholderText(/^Ví dụ: fee-distribution/)
const descriptionInput = () => form().getByPlaceholderText('Mô tả về cấu hình này...')
const keys = () => form().getAllByPlaceholderText('Key')
const values = () => form().getAllByPlaceholderText('Value')
const create = () => form().getByRole('button', { name: 'Tạo cấu hình' })
/** The remove buttons have no accessible name. */
const removeButtons = () =>
    form()
        .getAllByRole('button')
        .filter((button) => button.textContent === '')

async function openCreate(user: UserEvent) {
    await user.click(screen.getByRole('button', { name: 'Tạo cấu hình mới' }))
}

async function fillCreate(user: UserEvent, pairs: [string, string][], name = 'cau-hinh-thu') {
    await openCreate(user)
    await user.type(nameInput(), name)
    await user.type(descriptionInput(), 'Mô tả thử')
    for (const [index, [key, value]] of pairs.entries()) {
        if (index > 0) await user.click(form().getByRole('button', { name: 'Thêm property' }))
        fireEvent.change(nth(keys(), index), { target: { value: key } })
        fireEvent.change(nth(values(), index), { target: { value } })
    }
}

describe('system config: list', () => {
    it('asks for page 1 of 10 and shows the configs in API order', async () => {
        mockConfigs()
        await openPage()

        expect(rows()).toEqual([
            ['Phân chia phí', 'Mô tả fee-distribution', '05/03/2026 14:30', 'Có thể chỉnh sửa'],
            ['email-config', 'Mô tả email-config', '05/03/2026 14:30', 'Chưa hỗ trợ'],
        ])
        expect(lists).toEqual(['?page=1&size=10'])
    })

    it('shows no heading until the list arrives', async () => {
        const { held, release } = hold()
        let asked = false
        server.use(
            http.get(URL_LIST, async () => {
                asked = true
                await held
                return HttpResponse.json(apiResponse({ data: stored }))
            }),
        )
        renderApp(PATH)

        await waitFor(() => expect(asked).toBe(true), { timeout: 5000 })
        expect(heading()).not.toBeInTheDocument()

        release()
        expect(await screen.findByRole('table')).toBeInTheDocument()
    })

    it('shows the empty message, and can still create', async () => {
        stored = []
        mockConfigs()
        const { user } = await openPage()

        expect(screen.getByText('Không có cấu hình')).toBeInTheDocument()
        expect(screen.queryByRole('table')).not.toBeInTheDocument()

        await openCreate(user)
        expect(dialog()).toBeInTheDocument()
    })

    it.each([400, 500])(
        '[#232] a list failing with %i shows the server message and can be retried',
        async (status) => {
            server.use(http.get(URL_LIST, failure(status)))
            renderApp(PATH)

            expect(
                await screen.findByText('Lỗi máy chủ thử', undefined, { timeout: 5000 }),
            ).toBeInTheDocument()

            mockConfigs()
            fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }))
            await waitFor(() => expect(heading()).toBeInTheDocument())
        },
    )

    it('opens a panel for a row and closes it on a second click', async () => {
        mockConfigs()
        const { user } = await openPage()

        await openFee(user)
        expect(screen.getByText('Cấu hình phân chia phí')).toBeInTheDocument()
        expect(screen.getByText(/Cập nhật lần cuối:/)).toHaveTextContent('14:30:00 5/3/2026')

        await user.click(within(screen.getByRole('table')).getByText('Phân chia phí'))
        expect(screen.queryByText('Cấu hình phân chia phí')).not.toBeInTheDocument()
    })

    it('has no editor for any other config, and no delete action', async () => {
        mockConfigs()
        const { user } = await openPage()

        await user.click(screen.getByText('email-config'))

        expect(screen.getByText(/Loại cấu hình này chưa có editor/)).toBeInTheDocument()
        expect(screen.queryByRole('button', { name: 'Lưu thay đổi' })).not.toBeInTheDocument()
        expect(screen.queryByRole('button', { name: /Xóa|Xoá/ })).not.toBeInTheDocument()
        expect(sent).toEqual([])
    })
})

describe('system config: fee distribution', () => {
    it('shows the stored rates as percentages and total', async () => {
        mockConfigs()
        const { user } = await openPage()

        await openFee(user)

        expect(rate('System Fee').value).toBe('10')
        expect(rate('Mentor Share').value).toBe('20')
        expect(rate('Talent Share').value).toBe('70')
        expect(screen.getByText('10.0% của tổng số tiền')).toBeInTheDocument()
        expect(screen.getByText('100.00%')).toBeInTheDocument()
        expect(screen.getByText('Tỷ lệ hợp lệ (tổng = 100%)')).toBeInTheDocument()
        expect(save()).toBeEnabled()
    })

    it.each([
        ['19', '99.00%'],
        ['21', '101.00%'],
    ])('blocks saving when the mentor rate is %s (total %s)', async (value, total) => {
        mockConfigs()
        const { user } = await openPage()
        await openFee(user)

        setRate('Mentor Share', value)

        expect(screen.getByText(total)).toBeInTheDocument()
        expect(screen.getByText(/Tỷ lệ không hợp lệ/)).toBeInTheDocument()
        expect(save()).toBeDisabled()
        await user.click(save())
        expect(sent).toEqual([])
    })

    // APPROVED CHANGE (#228)
    it('keeps an emptied field empty and blocks saving', async () => {
        mockConfigs()
        const { user } = await openPage()
        await openFee(user)

        setRate('System Fee', '')

        expect(rate('System Fee').value).toBe('')
        expect(screen.getByText('90.00%')).toBeInTheDocument()
        expect(save()).toBeDisabled()
    })

    it('sends only the three rates, says so and reloads the list', async () => {
        mockConfigs()
        const { user } = await openPage()
        await openFee(user)

        setRate('System Fee', '15')
        setRate('Talent Share', '65')
        await user.click(save())
        await confirmFees(user)

        expect(
            await screen.findByText('Cập nhật cấu hình phân chia phí thành công!'),
        ).toBeInTheDocument()
        expect(sent).toEqual([
            feeUpdate({ systemFeeRate: 0.15, mentorShareRate: 0.2, talentShareRate: 0.65 }),
        ])
        await waitFor(() => expect(lists).toHaveLength(2))
        await waitFor(() => expect(nth(nth(rows(), 0), 2)).toBe('01/04/2026 09:00'))
        // Currently: the open panel keeps the values it was opened with, including the date.
        expect(screen.getByText(/Cập nhật lần cuối:/)).toHaveTextContent('14:30:00 5/3/2026')
        expect(rate('System Fee').value).toBe('15')
    })

    // APPROVED CHANGE (#227)
    it('sends back the other properties of the config when saving', async () => {
        stored = [feeConfig({ ...RATES, note: 'giữ lại' })]
        mockConfigs()
        const { user } = await openPage()
        await openFee(user)

        setRate('System Fee', '15')
        setRate('Talent Share', '65')
        await user.click(save())
        await confirmFees(user)

        await waitFor(() =>
            expect(sent).toEqual([
                feeUpdate({
                    systemFeeRate: 0.15,
                    mentorShareRate: 0.2,
                    talentShareRate: 0.65,
                    note: 'giữ lại',
                }),
            ]),
        )
    })

    it.each([
        ['outside 0..100', { systemFeeRate: '120', mentorShareRate: '-10', talentShareRate: '-10' }],
        ['finer than 1%', { systemFeeRate: '10.5', mentorShareRate: '19.5' }],
    ])(
        'leaves the button enabled for rates %s that total 100%%, but the browser check sends nothing',
        async (_case, rates) => {
            mockConfigs()
            const { user } = await openPage()
            await openFee(user)

            setRate('System Fee', rates.systemFeeRate)
            setRate('Mentor Share', rates.mentorShareRate)
            if ('talentShareRate' in rates) setRate('Talent Share', rates.talentShareRate!)

            expect(save()).toBeEnabled()
            await user.click(save())

            expect((save().closest('form') as HTMLFormElement).checkValidity()).toBe(false)
            expect(sent).toEqual([])
            expect(toasts()).toEqual([])
        },
    )

    const PARTIAL: [string, object][] = [
        ['no rates', {}],
        ['only one rate', { systemFeeRate: 0.1 }],
        ['only another property', { 'bat-ky': 1 }],
    ]

    it.each(PARTIAL)(
        'a stored fee config with %s can be completed by typing all three rates',
        async (_case, properties) => {
            stored = [feeConfig(properties)]
            mockConfigs()
            const { user } = await openPage()
            await openFee(user)

            setRate('System Fee', '15')
            setRate('Mentor Share', '20')
            setRate('Talent Share', '65')
            await user.click(save())
        await confirmFees(user)

            await waitFor(() =>
                expect(sent).toEqual([
                    feeUpdate({
                        ...properties,
                        systemFeeRate: 0.15,
                        mentorShareRate: 0.2,
                        talentShareRate: 0.65,
                    }),
                ]),
            )
        },
    )

    it.each(PARTIAL)(
        'a fee config with %s shows no NaN and cannot be saved as it is',
        async (_case, properties) => {
            stored = [feeConfig(properties)]
            mockConfigs()
            const { user } = await openPage()

            await openFee(user)

            expect(document.body).not.toHaveTextContent('NaN')
            expect(save()).toBeDisabled()
        },
    )

    it(
        'a fee config without rates does not show the rates of the one opened before',
        async () => {
            stored = [feeConfig(), fakeConfig('cfg-empty', 'fee-distribution')]
            mockConfigs()
            const { user } = await openPage()

            await user.click(nth(bodyRows(), 0))
            expect(rate('System Fee').value).toBe('10')
            await user.click(nth(bodyRows(), 1))

            expect(['', '0']).toContain(rate('System Fee').value)
            expect(['', '0']).toContain(rate('Mentor Share').value)
            expect(['', '0']).toContain(rate('Talent Share').value)
        },
    )

    type Field = Parameters<typeof rate>[0]
    const INCOMPLETE: [string, object, Field[]][] = [
        ['only a system fee of 1', { systemFeeRate: 1 }, ['Mentor Share', 'Talent Share']],
        ['two rates totalling 1', { systemFeeRate: 0.1, mentorShareRate: 0.9 }, ['Talent Share']],
    ]

    it.each(INCOMPLETE)(
        'APPROVED CHANGE (#228): a stored config with %s leaves the missing fields empty',
        async (_case, properties, missing) => {
            stored = [feeConfig(properties)]
            mockConfigs()
            const { user } = await openPage()

            await openFee(user)

            expect(missing.map((field) => rate(field).value)).toEqual(missing.map(() => ''))
        },
    )

    it.each(INCOMPLETE)(
        'APPROVED CHANGE (#228): a stored config with %s cannot be saved, and nothing is sent',
        async (_case, properties) => {
            stored = [feeConfig(properties)]
            mockConfigs()
            const { user } = await openPage()
            await openFee(user)

            expect(save()).toBeDisabled()
            await user.click(save())
            expect(sent).toEqual([])
        },
    )

    it.each(INCOMPLETE)(
        'a stored config with %s saves exactly the three typed rates, an explicit 0 included',
        async (_case, properties) => {
            stored = [feeConfig(properties)]
            mockConfigs()
            const { user } = await openPage()
            await openFee(user)

            setRate('System Fee', '30')
            setRate('Mentor Share', '0')
            setRate('Talent Share', '70')
            await user.click(save())
        await confirmFees(user)

            await waitFor(() =>
                expect(sent).toEqual([
                    feeUpdate({ systemFeeRate: 0.3, mentorShareRate: 0, talentShareRate: 0.7 }),
                ]),
            )
        },
    )

    it('APPROVED CHANGE (#228): shows rates stored as numeric strings, never 0', async () => {
        stored = [
            feeConfig({ systemFeeRate: '0.1', mentorShareRate: '0.2', talentShareRate: '0.7' }),
        ]
        mockConfigs()
        const { user } = await openPage()

        await openFee(user)

        expect([
            rate('System Fee').value,
            rate('Mentor Share').value,
            rate('Talent Share').value,
        ]).toEqual(['10', '20', '70'])
    })

    it('blocks the button and the fields while saving', async () => {
        const { held, release } = hold()
        mockConfigs(async () => {
            await held
            return ok()
        })
        const { user } = await openPage()
        await openFee(user)

        await user.click(save())
        await confirmFees(user)

        expect(await screen.findByRole('button', { name: 'Đang lưu...' })).toBeDisabled()
        expect(rate('System Fee')).toBeDisabled()

        release()
        await waitFor(() => expect(save()).toBeEnabled())
        expect(sent).toHaveLength(1)
    })

    it('[#232] on status 500, shows the server message and keeps the typed values', async () => {
        mockConfigs(failure(500))
        const { user } = await openPage()
        await openFee(user)

        setRate('System Fee', '15')
        setRate('Talent Share', '65')
        await user.click(save())
        await confirmFees(user)

        await waitFor(() => expect(toasts()).toEqual(['Lỗi máy chủ thử']))
        expect(rate('System Fee').value).toBe('15')
        expect(save()).toBeEnabled()
        expect(lists).toHaveLength(1)
    })

    it('[#232] on status 400, shows the server message once', async () => {
        mockConfigs(failure(400))
        const { user } = await openPage()
        await openFee(user)

        await user.click(save())
        await confirmFees(user)

        await waitFor(() => expect(toasts()).toEqual(['Lỗi máy chủ thử']))
    })

    it('on status 401, refreshes the token and sends the same update again', async () => {
        let attempts = 0
        const refreshes: unknown[] = []
        mockConfigs(() => (++attempts === 1 ? failure(401)() : ok()))
        server.use(
            http.post(`${API}/api/v1/auth/refresh`, async ({ request }) => {
                refreshes.push(await request.json())
                return HttpResponse.json(apiResponse({ accessToken: fakeAccessToken }))
            }),
        )
        const { user } = await openPage()
        await openFee(user)

        await user.click(save())
        await confirmFees(user)

        expect(
            await screen.findByText('Cập nhật cấu hình phân chia phí thành công!'),
        ).toBeInTheDocument()
        expect(refreshes).toEqual([
            { userId: expect.any(String), refreshToken: 'fake-refresh-token' },
        ])
        expect(sent).toEqual([feeUpdate(RATES), feeUpdate(RATES)])
    })

    it('[#231] keeps the page when the reload after a save fails', async () => {
        mockConfigs()
        const { user } = await openPage()
        await openFee(user)
        server.use(http.get(URL_LIST, failure(500)))

        await user.click(save())
        await confirmFees(user)

        expect(
            await screen.findByText('Không tải lại được dữ liệu mới nhất', undefined, {
                timeout: 5000,
            }),
        ).toBeInTheDocument()
        expect(screen.getByRole('table')).toBeInTheDocument()
        expect(sent).toHaveLength(1)
    })
})

describe('system config: create', () => {
    it('sends trimmed text with parsed values, closes, reloads and clears the form', async () => {
        mockConfigs()
        const { user } = await openPage()
        await openFee(user)

        await fillCreate(
            user,
            [
                [' so ', ' 0.5 '],
                ['dung', 'true'],
                ['sai', 'false'],
                ['rong', 'null'],
                ['trong', ''],
                ['json', '{"a":[1]}'],
                ['chu', 'xin chào'],
                ['hex', '0x10'],
                ['vocuc', 'Infinity'],
            ],
            '  cau-hinh-thu  ',
        )
        await user.click(create())

        expect(await screen.findByText('Tạo cấu hình thành công!')).toBeInTheDocument()
        expect(dialog()).not.toBeInTheDocument()
        expect(sent).toEqual([
            write('POST', '/api/v1/system-configs', {
                name: 'cau-hinh-thu',
                description: 'Mô tả thử',
                properties: {
                    so: 0.5,
                    dung: true,
                    sai: false,
                    rong: null,
                    trong: '',
                    json: { a: [1] },
                    chu: 'xin chào',
                    // Currently: read as a number, and "Infinity" arrives as null.
                    hex: 16,
                    vocuc: null,
                },
            }),
        ])
        await waitFor(() => expect(rows()).toHaveLength(3))
        expect(lists.length).toBeGreaterThan(1)
        // The open panel is closed by a create.
        expect(screen.queryByText('Cấu hình phân chia phí')).not.toBeInTheDocument()

        await openCreate(user)
        expect(nameInput()).toHaveValue('')
        expect(descriptionInput()).toHaveValue('')
        expect(keys()).toHaveLength(1)
        expect(keys()[0]).toHaveValue('')
    })

    it.each([
        ['no rate', 'fee-distribution', [['bat-ky', '1']]],
        [
            'one rate missing',
            'fee-distribution',
            [
                ['systemFeeRate', '0.1'],
                ['mentorShareRate', '0.9'],
            ],
        ],
        [
            'a rate that is not a number',
            'fee-distribution',
            [
                ['systemFeeRate', '0.1'],
                ['mentorShareRate', '0.2'],
                ['talentShareRate', 'bay muoi'],
            ],
        ],
        // APPROVED CHANGE (#228)
        [
            'rates that do not total 100%',
            'fee-distribution',
            [
                ['systemFeeRate', '0.1'],
                ['mentorShareRate', '0.2'],
                ['talentShareRate', '0.6'],
            ],
        ],
        ['spaces around the name', '  fee-distribution  ', [['bat-ky', '1']]],
    ] as [string, string, [string, string][]][])(
        'refuses a fee-distribution config with %s',
        async (_case, name, pairs) => {
            mockConfigs()
            const { user } = await openPage()

            await fillCreate(user, pairs, name)
            await user.click(create())

            // One message, whatever its wording; nothing is sent and the form stays.
            await waitFor(() => expect(toasts()).toHaveLength(1))
            expect(sent).toEqual([])
            expect(dialog()).toBeInTheDocument()
        },
    )

    it('accepts a fee-distribution config that has all three rates', async () => {
        mockConfigs()
        const { user } = await openPage()

        await fillCreate(
            user,
            Object.entries(RATES).map(([key, value]): [string, string] => [key, String(value)]),
            'fee-distribution',
        )
        await user.click(create())

        await waitFor(() =>
            expect(sent).toEqual([
                write('POST', '/api/v1/system-configs', {
                    name: 'fee-distribution',
                    description: 'Mô tả thử',
                    properties: RATES,
                }),
            ]),
        )
    })

    it('enables the button only with a name, a description and every key filled', async () => {
        mockConfigs()
        const { user } = await openPage()
        await openCreate(user)

        expect(create()).toBeDisabled()
        await user.type(nameInput(), 'a')
        await user.type(descriptionInput(), '   ')
        fireEvent.change(nth(keys(), 0), { target: { value: 'k' } })
        expect(create()).toBeDisabled()
        await user.type(descriptionInput(), 'b')
        expect(create()).toBeEnabled()
        await user.click(form().getByRole('button', { name: 'Thêm property' }))
        expect(create()).toBeDisabled()
    })

    it('keeps at least one property row', async () => {
        mockConfigs()
        const { user } = await openPage()
        await openCreate(user)

        expect(removeButtons()).toHaveLength(1)
        expect(removeButtons()[0]).toBeDisabled()

        await user.click(form().getByRole('button', { name: 'Thêm property' }))
        fireEvent.change(nth(keys(), 1), { target: { value: 'thu-hai' } })
        await user.click(nth(removeButtons(), 0))

        expect(keys()).toHaveLength(1)
        expect(keys()[0]).toHaveValue('thu-hai')
    })

    it.each([
        [
            'a key used twice',
            [
                ['a', '1'],
                ['a', '2'],
            ],
            'Các key sau bị trùng: a',
        ],
        [
            'currently: a single key named "constructor", as a duplicate',
            [['constructor', '1']],
            'Các key sau bị trùng: constructor',
        ],
    ] as [string, [string, string][], string][])('refuses %s', async (_case, pairs, message) => {
        mockConfigs()
        const { user } = await openPage()

        await fillCreate(user, pairs)
        await user.click(create())

        expect(await screen.findByText(message)).toBeInTheDocument()
        expect(dialog()).toBeInTheDocument()
        expect(sent).toEqual([])
    })

    it('clears what was typed after Hủy', async () => {
        mockConfigs()
        const { user } = await openPage()

        await fillCreate(user, [['a', '1']])
        await user.click(form().getByRole('button', { name: 'Hủy' }))
        expect(dialog()).not.toBeInTheDocument()

        await openCreate(user)
        expect(nameInput()).toHaveValue('')
        expect(keys()[0]).toHaveValue('')
        expect(sent).toEqual([])
    })

    it.each([
        [500, ['Lỗi máy chủ thử']],
        [400, ['Lỗi máy chủ thử']],
    ])('[#232] on status %i, keeps the dialog and shows %j', async (status, expected) => {
        mockConfigs(failure(status))
        const { user } = await openPage()

        await fillCreate(user, [['a', '1']])
        await user.click(create())

        await waitFor(() => expect(toasts().sort()).toEqual(expected))
        expect(nameInput()).toHaveValue('cau-hinh-thu')
        expect(create()).toBeEnabled()
        expect(lists).toHaveLength(1)
    })
})

describe('system config: guard', () => {
    it.each([
        ['LAB_ADMIN', /^\/lab-admin/],
        ['MENTOR', /^\/mentor/],
        ['COMPANY', /^\/company-manage/],
        ['USER', /^\/talent/],
    ])('sends role %s away without listing the configs', async (role, home) => {
        mockOtherPages()
        mockSession(role)
        mockConfigs()
        const { router } = renderApp(PATH)

        await waitFor(() => expect(router.state.location.pathname).toMatch(home), {
            timeout: 5000,
        })
        expect(lists).toEqual([])
    })

    it('sends a signed-out visitor to sign-in without listing the configs', async () => {
        mockOtherPages()
        mockConfigs()
        const { router } = renderApp(PATH, { signedIn: false })

        await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/sign-in/), {
            timeout: 5000,
        })
        expect(lists).toEqual([])
    })
})

describe('system config: keyboard (#363)', () => {
    it.each(['{Enter}', ' '])('opens a setting with %j', async (key) => {
        mockConfigs()
        const { user } = await openPage()

        nth(bodyRows(), 0).focus()
        await user.keyboard(key)

        expect(await screen.findByRole('button', { name: 'Lưu thay đổi' })).toBeInTheDocument()
    })
})
