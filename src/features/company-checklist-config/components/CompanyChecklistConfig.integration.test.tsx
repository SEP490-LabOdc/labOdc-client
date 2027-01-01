import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiResponse, fakeAccessToken } from '@/test/fixtures'
import { renderApp } from '@/test/render-app'
import { API, server } from '@/test/server'
import { hold, mockOtherPages, mockSession } from '@/test/systemTemplates'
import { nth } from '@/test/nth'

// Characterisation: what the screen does today (#195). This checklist feeds company approval.

const PATH = '/admin/company-checklist-config'
const CHECKLIST_ID = '20ec46f7-c336-416c-a0ac-7820040531df'
const ENDPOINT = `${API}/api/v1/checklist-templates/${CHECKLIST_ID}`

const item = (id: string, content: string, displayOrder: number, extra: object = {}) => ({
    id,
    content,
    displayOrder,
    required: false,
    isDeleted: false,
    ...extra,
})

/** Groups and items are deliberately out of display order. */
const fakeChecklist = () => ({
    id: CHECKLIST_ID,
    name: 'Checklist thử',
    description: 'Mô tả checklist thử',
    entityType: 'COMPANY_REGISTRATION',
    createdAt: '2026-03-01T08:05:00',
    groups: [
        { id: 'g2', title: 'Nhóm hai', displayOrder: 2, items: [item('i3', 'Mục ba', 1)] },
        {
            id: 'g1',
            title: 'Nhóm một',
            displayOrder: 1,
            items: [
                item('i2', 'Mục hai', 2),
                item('i1', 'Mục một', 1, { required: true }),
                item('ix', 'Mục đã bỏ', 3, { isDeleted: true }),
            ],
        },
    ],
})

type Checklist = ReturnType<typeof fakeChecklist>
type UpdateBody = Omit<Checklist, 'id' | 'createdAt'>

let stored = fakeChecklist()
let reads = 0
let sent: { method: string; path: string; body: UpdateBody; authorization: string | null }[] = []

type Reply = () => Response | null | Promise<Response | null>

const ok: Reply = () => null
const failure =
    (status: number, body: object = { message: 'Lỗi máy chủ thử' }) =>
    () =>
        HttpResponse.json(body, { status })

/** A successful update stores the body and answers with it. */
function mockChecklist(writeReply: Reply = ok) {
    server.use(
        http.get(ENDPOINT, () => {
            reads++
            return HttpResponse.json(apiResponse(stored))
        }),
        http.put(ENDPOINT, async ({ request }) => {
            const body = (await request.json()) as UpdateBody
            sent.push({
                method: request.method,
                path: new URL(request.url).pathname,
                body,
                authorization: request.headers.get('Authorization'),
            })
            const reply = await writeReply()
            if (reply) return reply
            stored = { ...stored, ...body }
            return HttpResponse.json(apiResponse(stored))
        }),
    )
}

/** What an unchanged save sends: the API order, without id and createdAt. */
const unchanged = () => {
    const { name, description, entityType, groups } = fakeChecklist()
    return { name, description, entityType, groups }
}

const update = (body: unknown) => ({
    method: 'PUT',
    path: `/api/v1/checklist-templates/${CHECKLIST_ID}`,
    body,
    authorization: `Bearer ${fakeAccessToken}`,
})

beforeEach(() => {
    stored = fakeChecklist()
    reads = 0
    sent = []
    mockSession('SYSTEM_ADMIN')
    vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => vi.restoreAllMocks())

const button = (name: string | RegExp) => screen.getByRole('button', { name })
const noButton = (name: string | RegExp) =>
    expect(screen.queryByRole('button', { name })).not.toBeInTheDocument()
const toasts = () =>
    [...document.querySelectorAll('[data-sonner-toast]')].map((toast) => toast.textContent)

async function openPage() {
    const app = renderApp(PATH)
    await screen.findByRole('heading', { name: 'Checklist thử' }, { timeout: 5000 })
    return app
}

/** The group headers, in screen order: title followed by the item count. */
const groupHeaders = () => screen.getAllByRole('button', { name: /mục$/ })
const toggleGroup = (user: UserEvent, index: number) =>
    user.click(within(nth(groupHeaders(), index)).getByText(/mục$/))

const textInputs = () =>
    [...document.querySelectorAll<HTMLInputElement>('input:not([type])')].map((i) => i.value)
const inputWith = (value: string) => screen.getByDisplayValue(value)
const retype = (value: string, next: string) =>
    fireEvent.change(inputWith(value), { target: { value: next } })
/** The controls that belong to the item whose text input holds this value. */
const itemRow = (content: string) => within(inputWith(content).parentElement!)

async function editFirstGroup() {
    mockChecklist()
    const { user } = await openPage()
    await user.click(button('Chỉnh sửa'))
    await toggleGroup(user, 0)
    return user
}

const saveAndWait = async (user: UserEvent) => {
    await user.click(button('Lưu'))
    await screen.findByText('Cập nhật checklist template thành công')
}

describe('checklist config: view', () => {
    it('reads the one fixed checklist and shows its groups by display order', async () => {
        mockChecklist()
        await openPage()

        expect(reads).toBe(1)
        expect(screen.getByText('Mô tả checklist thử')).toBeInTheDocument()
        expect(screen.getByText('Đăng ký công ty')).toBeInTheDocument()
        expect(screen.getByText('01/03/2026 08:05')).toBeInTheDocument()
        expect(screen.getByText('Nhóm kiểm tra (2)')).toBeInTheDocument()
        expect(groupHeaders().map((h) => h.textContent)).toEqual([
            'Nhóm một2/3 mục',
            'Nhóm hai1/1 mục',
        ])
        expect(screen.queryByText('Mục một')).not.toBeInTheDocument()
    })

    it('shows items by display order, and soft-deleted ones only on request', async () => {
        mockChecklist()
        const { user } = await openPage()

        await toggleGroup(user, 0)

        const shownItems = () =>
            screen.getAllByText(/^Mục (một|hai|đã bỏ)$/).map((e) => e.textContent)
        expect(shownItems()).toEqual(['Mục một', 'Mục hai'])
        expect(screen.getAllByText('Bắt buộc')).toHaveLength(1)

        await user.click(button(/Ẩn đã xóa/))

        expect(shownItems()).toEqual(['Mục một', 'Mục hai', 'Mục đã bỏ'])
        expect(screen.getByText('Mục đã bỏ')).toHaveClass('line-through')
        expect(groupHeaders()[0]).toHaveTextContent('3/3 mục')
    })

    it('offers no list, create or delete of checklists', async () => {
        mockChecklist()
        await openPage()

        expect(screen.queryByRole('table')).not.toBeInTheDocument()
        noButton(/^(Tạo|Xóa|Xoá)/)
        noButton('Thêm nhóm')
        noButton('Lưu')
    })

    it('shows Loading until the checklist arrives', async () => {
        const { held, release } = hold()
        server.use(
            http.get(ENDPOINT, async () => {
                await held
                return HttpResponse.json(apiResponse(stored))
            }),
        )
        renderApp(PATH)

        expect(await screen.findByText('Đang tải...', undefined, { timeout: 5000 })).toBeVisible()

        release()
        expect(await screen.findByRole('heading', { name: 'Checklist thử' })).toBeInTheDocument()
    })

    it('says there is no data when the reply carries none', async () => {
        server.use(http.get(ENDPOINT, () => HttpResponse.json(apiResponse(null))))
        renderApp(PATH)

        expect(
            await screen.findByText('Không có dữ liệu checklist.', undefined, { timeout: 5000 }),
        ).toBeInTheDocument()
    })

    it.each([400, 500])(
        'on a load failing with %i, shows the server message and can retry',
        async (status) => {
            server.use(http.get(ENDPOINT, failure(status)))
            const { user } = renderApp(PATH)

            expect(
                await screen.findByText('Lỗi tải checklist', undefined, { timeout: 5000 }),
            ).toBeInTheDocument()
            expect(screen.getByText('Lỗi máy chủ thử')).toBeInTheDocument()
            noButton('Chỉnh sửa')

            mockChecklist()
            await user.click(button('Thử lại'))

            expect(
                await screen.findByRole('heading', { name: 'Checklist thử' }),
            ).toBeInTheDocument()
        },
    )
})

describe('checklist config: edit', () => {
    it('saves an untouched checklist in API order, then reads it again', async () => {
        mockChecklist()
        const { user } = await openPage()
        await user.click(button('Chỉnh sửa'))

        await saveAndWait(user)

        expect(sent).toEqual([update(unchanged())])
        await waitFor(() => expect(reads).toBe(2))
        expect(button('Chỉnh sửa')).toBeInTheDocument()
        noButton('Lưu')
    })

    it('sends a renamed group and item and shows them after saving', async () => {
        const user = await editFirstGroup()

        retype('Nhóm một', 'Pháp lý')
        retype('Mục một', 'Giấy phép')
        await saveAndWait(user)

        const expected = unchanged()
        nth(expected.groups, 1).title = 'Pháp lý'
        nth(nth(expected.groups, 1).items, 1).content = 'Giấy phép'
        expect(sent).toEqual([update(expected)])
        expect(screen.getByText('Pháp lý')).toBeInTheDocument()
        expect(screen.getByText('Giấy phép')).toBeInTheDocument()
    })

    it.each([
        ['its checkbox', (row: ReturnType<typeof itemRow>) => row.getByLabelText('Bắt buộc')],
        [
            'its round icon',
            () =>
                within(inputWith('Mục một').parentElement!.parentElement!.parentElement!).getByTitle(
                    'Toggle bắt buộc',
                ),
        ],
    ])('can make a required item optional with %s', async (_case, control) => {
        const user = await editFirstGroup()

        await user.click(control(itemRow('Mục một')))
        await saveAndWait(user)

        expect(nth(nth(nth(sent, 0).body.groups, 1).items, 1)).toEqual(item('i1', 'Mục một', 1))
    })

    it('can delete an item only by marking it, and still sends it', async () => {
        const user = await editFirstGroup()

        await user.click(itemRow('Mục hai').getByLabelText('Đã xoá'))

        expect(screen.queryByDisplayValue('Mục hai')).not.toBeInTheDocument()
        expect(groupHeaders()[0]).toHaveTextContent('1/3 mục')
        await saveAndWait(user)
        expect(nth(nth(nth(sent, 0).body.groups, 1).items, 0)).toEqual(
            item('i2', 'Mục hai', 2, { isDeleted: true }),
        )
        expect(nth(nth(sent, 0).body.groups, 1).items).toHaveLength(3)
    })

    it('currently: has no action to delete a group', async () => {
        await editFirstGroup()

        noButton(/^(Xóa|Xoá)/)
    })

    it('adds an item with a client-made id, after the last one', async () => {
        const user = await editFirstGroup()

        await user.click(button('Thêm mục'))
        expect(groupHeaders()[0]).toHaveTextContent('3/4 mục')
        await saveAndWait(user)

        expect(nth(nth(nth(sent, 0).body.groups, 1).items, 3)).toEqual(
            item(expect.stringMatching(/^[0-9a-f-]{36}$/) as unknown as string, 'Mục mới', 4),
        )
    })

    it('[#229] adds an open, empty group and refuses to save it empty', async () => {
        mockChecklist()
        const { user } = await openPage()
        await user.click(button('Chỉnh sửa'))

        await user.click(button('Thêm nhóm'))

        expect(screen.getByText('Nhóm kiểm tra (3)')).toBeInTheDocument()
        await user.click(button('Lưu'))
        expect(
            await screen.findByText('Nhóm "Nhóm mới" phải có ít nhất một mục'),
        ).toBeInTheDocument()
        expect(sent).toEqual([])

        await user.click(button('Thêm mục'))
        await saveAndWait(user)
        expect(nth(nth(sent, 0).body.groups, 2)).toMatchObject({
            title: 'Nhóm mới',
            displayOrder: 3,
            items: [{ content: 'Mục mới' }],
        })
    })

    it.each([
        ['a blank group name', () => retype('Nhóm một', '  '), 'Tên nhóm không được để trống'],
        [
            'a blank item',
            () => retype('Mục một', ''),
            'Nội dung mục trong nhóm "Nhóm một" không được để trống',
        ],
        [
            'an empty order',
            () =>
                fireEvent.change(itemRow('Mục hai').getByTitle('Thứ tự hiển thị'), {
                    target: { value: '' },
                }),
            'Thứ tự hiển thị không được để trống',
        ],
    ])('[#229] refuses to save %s', async (_case, change, message) => {
        const user = await editFirstGroup()

        change()
        await user.click(button('Lưu'))

        expect(await screen.findByText(message)).toBeInTheDocument()
        expect(sent).toEqual([])
    })

    it('reorders the items on screen as their order number changes', async () => {
        await editFirstGroup()
        expect(textInputs()).toEqual(['Nhóm một', 'Mục một', 'Mục hai', 'Nhóm hai'])

        fireEvent.change(itemRow('Mục một').getByTitle('Thứ tự hiển thị'), {
            target: { value: '5' },
        })

        expect(textInputs()).toEqual(['Nhóm một', 'Mục hai', 'Mục một', 'Nhóm hai'])
    })

    it('currently: offers no field for the name, the description or the type', async () => {
        mockChecklist()
        const { user } = await openPage()

        await user.click(button('Chỉnh sửa'))

        expect(textInputs()).toEqual(['Nhóm một', 'Nhóm hai'])
        expect(screen.queryByRole('textbox', { name: /Mô tả|Tên/ })).not.toBeInTheDocument()
        expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
    })

    it('drops every change on Hủy and sends nothing', async () => {
        const user = await editFirstGroup()

        retype('Mục một', 'Bỏ đi')
        await user.click(button('Thêm nhóm'))
        await user.click(button('Hủy'))

        expect(screen.getByText('Nhóm kiểm tra (2)')).toBeInTheDocument()
        expect(screen.getByText('Mục một')).toBeInTheDocument()
        expect(screen.queryByText('Bỏ đi')).not.toBeInTheDocument()
        expect(button('Chỉnh sửa')).toBeInTheDocument()
        expect(sent).toEqual([])
    })

    it('blocks the save button while saving, then reports success', async () => {
        const { held, release } = hold()
        mockChecklist(async () => {
            await held
            return null
        })
        const { user } = await openPage()
        await user.click(button('Chỉnh sửa'))

        await user.click(button('Lưu'))

        expect(await screen.findByRole('button', { name: 'Đang lưu...' })).toBeDisabled()
        release()

        expect(
            await screen.findByText('Cập nhật checklist template thành công'),
        ).toBeInTheDocument()
        expect(sent).toHaveLength(1)
    })
    it('disables Hủy while saving', async () => {
        const { held, release } = hold()
        mockChecklist(async () => {
            await held
            return null
        })
        const { user } = await openPage()
        await user.click(button('Chỉnh sửa'))

        await user.click(button('Lưu'))
        await screen.findByRole('button', { name: 'Đang lưu...' })

        try {
            expect(button('Hủy')).toBeDisabled()
        } finally {
            release()
        }
    })
})

describe('checklist config: save failures', () => {
    async function renameAndSave(reply: Reply) {
        mockChecklist(reply)
        const { user } = await openPage()
        await user.click(button('Chỉnh sửa'))
        retype('Nhóm một', 'Chưa lưu')
        await user.click(button('Lưu'))
        return user
    }

    const stillEditing = () => {
        expect(inputWith('Chưa lưu')).toBeInTheDocument()
        expect(button('Lưu')).toBeEnabled()
        expect(reads).toBe(1)
    }

    it('on status 500, shows the server message once and keeps the draft', async () => {
        await renameAndSave(failure(500))

        await waitFor(() => expect(toasts()).toEqual(['Lỗi máy chủ thử']))
        stillEditing()
    })

    it('[#232] on status 500 without a message, shows a Vietnamese message', async () => {
        await renameAndSave(failure(500, {}))

        await waitFor(() => expect(toasts()).toEqual(['Lỗi cập nhật checklist']))
        stillEditing()
    })

    it('[#232] on status 400, shows the server message once', async () => {
        await renameAndSave(failure(400))

        await waitFor(() => expect(toasts()).toEqual(['Lỗi máy chủ thử']))
        stillEditing()
    })

    it('on status 401, refreshes the token and sends the same update again', async () => {
        let attempts = 0
        server.use(
            http.post(`${API}/api/v1/auth/refresh`, () =>
                HttpResponse.json(apiResponse({ accessToken: fakeAccessToken })),
            ),
        )
        await renameAndSave(() => (++attempts === 1 ? failure(401)() : null))

        expect(
            await screen.findByText('Cập nhật checklist template thành công'),
        ).toBeInTheDocument()
        expect(sent).toHaveLength(2)
        expect(sent[1]).toEqual(sent[0])
    })

    it('[#231] keeps the saved checklist on screen when the reload fails', async () => {
        mockChecklist()
        const { user } = await openPage()
        await user.click(button('Chỉnh sửa'))
        retype('Nhóm một', 'Đã lưu')
        server.use(http.get(ENDPOINT, failure(500)))

        await user.click(button('Lưu'))

        expect(
            await screen.findByRole('alert', undefined, { timeout: 5000 }),
        ).toHaveTextContent('Không tải lại được dữ liệu mới nhất')
        expect(screen.getByRole('heading', { name: 'Checklist thử' })).toBeInTheDocument()
        expect(screen.getByText('Đã lưu')).toBeInTheDocument()
        expect(sent).toHaveLength(1)
    })
})

describe('checklist config: guard', () => {
    it.each([
        ['LAB_ADMIN', /^\/lab-admin/],
        ['MENTOR', /^\/mentor/],
        ['COMPANY', /^\/company-manage/],
        ['USER', /^\/talent/],
    ])('sends role %s away without reading the checklist', async (role, home) => {
        mockOtherPages()
        mockSession(role)
        mockChecklist()
        const { router } = renderApp(PATH)

        await waitFor(() => expect(router.state.location.pathname).toMatch(home), {
            timeout: 5000,
        })
        expect(reads).toBe(0)
    })

    it('sends a signed-out visitor to sign-in without reading the checklist', async () => {
        mockOtherPages()
        mockChecklist()
        const { router } = renderApp(PATH, { signedIn: false })

        await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/sign-in/), {
            timeout: 5000,
        })
        expect(reads).toBe(0)
    })
})
