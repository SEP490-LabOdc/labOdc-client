import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiResponse, fakeAccessToken } from '@/test/fixtures'
import { renderApp } from '@/test/render-app'
import { API, server } from '@/test/server'
import {
    fakeTemplate,
    hold,
    mockOtherPages,
    mockSession,
    SEARCH_URL,
} from '@/test/systemTemplates'

// Characterisation: what the screen does today (#194).

const PATH = '/lab-admin/templates'
const UPLOADED = { fileUrl: `${API}/files/tep-moi.docx`, fileName: 'tep-moi.docx' }

let stored = [fakeTemplate(1), fakeTemplate(2)]
let searches: unknown[] = []
let sent: { method: string; path: string; body: string; authorization: string | null }[] = []
let uploads: { path: string; contentType: string | null }[] = []

type Reply = () => Response | Promise<Response>

const ok: Reply = () => HttpResponse.json(apiResponse(null))
const serverError = (status: number) => () =>
    HttpResponse.json({ message: 'Lỗi máy chủ thử' }, { status })

const record = async (request: Request) =>
    sent.push({
        method: request.method,
        path: new URL(request.url).pathname,
        body: await request.text(),
        authorization: request.headers.get('Authorization'),
    })

/** A successful write changes what the next search returns. */
function mockTemplates(writeReply: Reply = ok) {
    server.use(
        http.post(SEARCH_URL, async ({ request }) => {
            searches.push(await request.json())
            return HttpResponse.json(apiResponse({ data: stored }))
        }),
        http.delete(`${API}/api/v1/system-templates/:id`, async ({ request, params }) => {
            await record(request)
            const response = await writeReply()
            if (response.ok) stored = stored.filter((t) => t.id !== params.id)
            return response
        }),
        http.post(`${API}/api/v1/system-templates`, async ({ request }) => {
            await record(request)
            const response = await writeReply()
            if (response.ok) stored = [...stored, fakeTemplate(3)]
            return response
        }),
        http.post(`${API}/api/v1/files/upload`, ({ request }) => {
            // The multipart body is not read: jsdom's File does not survive the trip.
            uploads.push({
                path: new URL(request.url).pathname,
                contentType: request.headers.get('Content-Type'),
            })
            return HttpResponse.json(apiResponse(UPLOADED))
        }),
    )
}

const search = (filters: unknown[] = []) => ({ filters, sorts: [], page: 1, size: 100 })
const equals = (key: string, value: string) => ({ key, operator: 'EQUAL', value, valueTo: {} })

beforeEach(() => {
    stored = [fakeTemplate(1), fakeTemplate(2)]
    searches = []
    sent = []
    uploads = []
    mockSession('SYSTEM_ADMIN')
})

afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
})

async function openPage() {
    const app = renderApp(PATH)
    await screen.findByRole('heading', { name: 'Quản lý Template Hệ thống' }, { timeout: 5000 })
    return app
}

async function openList() {
    const app = await openPage()
    await screen.findByRole('table')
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

/** The row buttons have no accessible name: download first, delete second. */
const rowButton = (n: number, which: 'download' | 'delete') =>
    within(bodyRows()[n - 1]).getAllByRole('button')[which === 'download' ? 0 : 1]

const emptyState = () => screen.queryByRole('heading', { name: 'Chưa có template nào' })
const toasts = () =>
    [...document.querySelectorAll('[data-sonner-toast]')].map((toast) => toast.textContent)

/** The selects have no accessible name; on the page they are category, then type. */
const filterSelect = (which: 'category' | 'type') =>
    screen.getAllByRole('combobox')[which === 'category' ? 0 : 1]

async function choose(user: UserEvent, trigger: HTMLElement, option: string) {
    await user.click(trigger)
    await user.click(await screen.findByRole('option', { name: option }))
}

const dialog = () => screen.queryByRole('dialog', { name: 'Tạo Template Mới' })
const form = () => within(dialog()!)
const nameInput = () => form().getByPlaceholderText('Nhập tên template')
const descriptionInput = () => form().getByPlaceholderText('Nhập mô tả template')
const submit = () => form().getByRole('button', { name: 'Tạo Template' })
const fileInput = () => dialog()!.querySelector('input[type="file"]') as HTMLInputElement
const docx = () => new File(['noi dung thu'], 'tep-moi.docx')

const openCreate = async (user: UserEvent) => {
    await user.click(screen.getAllByRole('button', { name: 'Tạo Template Mới' })[0])
}

async function fillForm(user: UserEvent, { name = 'Mẫu mới', description = '' } = {}) {
    await openCreate(user)
    if (name) await user.type(nameInput(), name)
    const [category, type] = form().getAllByRole('combobox')
    await choose(user, category, 'Dự án')
    await choose(user, type, 'Báo cáo Tuần')
    if (description) await user.type(descriptionInput(), description)
    await user.upload(fileInput(), docx())
    await form().findByText(`File Name: ${UPLOADED.fileName}`)
}

const creation = (name: string, description: string) => ({
    method: 'POST',
    path: '/api/v1/system-templates',
    body: JSON.stringify({
        name,
        category: 'PROJECT',
        type: 'REPORT_WEEKLY',
        fileUrl: UPLOADED.fileUrl,
        fileName: UPLOADED.fileName,
        description,
    }),
    authorization: `Bearer ${fakeAccessToken}`,
})

const deletion = (n: number) => ({
    method: 'DELETE',
    path: `/api/v1/system-templates/template-${n}`,
    body: '',
    authorization: `Bearer ${fakeAccessToken}`,
})

describe('templates management: list', () => {
    it('searches page 1 of 100 without filters and shows the templates in API order', async () => {
        stored = [
            fakeTemplate(1),
            fakeTemplate(2, { type: 'OTHER_TYPE', description: '', updatedAt: '' }),
        ]
        mockTemplates()
        await openList()

        expect(rows()).toEqual([
            ['Mẫu thử 1', 'Báo cáo Tuần', 'mau-1.docx', 'Mô tả mẫu 1', '5 tháng 3, 2026'],
            ['Mẫu thử 2', 'OTHER_TYPE', 'mau-2.docx', 'Không có mô tả', '-'],
        ])
        expect(searches).toEqual([search()])
    })

    it('shows neither table nor empty text until the list arrives', async () => {
        const { held, release } = hold()
        server.use(
            http.post(SEARCH_URL, async () => {
                await held
                return HttpResponse.json(apiResponse({ data: stored }))
            }),
        )
        await openPage()

        expect(screen.queryByRole('table')).not.toBeInTheDocument()
        expect(emptyState()).not.toBeInTheDocument()

        release()
        expect(await screen.findByRole('table')).toBeInTheDocument()
    })

    it('shows the empty state, whose button also opens the create dialog', async () => {
        stored = []
        mockTemplates()
        const { user } = await openPage()

        expect(await screen.findByRole('heading', { name: 'Chưa có template nào' })).toBeVisible()
        await user.click(screen.getAllByRole('button', { name: 'Tạo Template Mới' })[1])

        expect(dialog()).toBeInTheDocument()
    })

    it.each([400, 500])(
        'currently: a list request failing with %i looks like an empty list, with no error',
        async (status) => {
            server.use(http.post(SEARCH_URL, serverError(status)))
            await openPage()

            expect(
                await screen.findByRole('heading', { name: 'Chưa có template nào' }),
            ).toBeInTheDocument()
            expect(screen.queryByText('Lỗi máy chủ thử')).not.toBeInTheDocument()
            expect(toasts()).toEqual([])
        },
    )
})

describe('templates management: filters', () => {
    it('sends a category filter, disables the type select and searches again on clear', async () => {
        mockTemplates()
        const { user } = await openList()

        await choose(user, filterSelect('category'), 'Báo cáo')

        await waitFor(() =>
            expect(searches.at(-1)).toEqual(search([equals('category', 'REPORT')])),
        )
        await screen.findByRole('table')
        expect(filterSelect('type')).toBeDisabled()

        await user.click(screen.getByRole('button', { name: 'Xóa bộ lọc' }))

        await waitFor(() => expect(searches).toHaveLength(3))
        expect(searches.at(-1)).toEqual(search())
        expect(filterSelect('type')).toBeEnabled()
        // Currently: the select keeps showing the cleared choice.
        expect(filterSelect('category')).toHaveTextContent('Báo cáo')
        expect(screen.queryByRole('button', { name: 'Xóa bộ lọc' })).not.toBeInTheDocument()
    })

    it('sends a type filter and drops it when a category is then chosen', async () => {
        mockTemplates()
        const { user } = await openList()

        await choose(user, filterSelect('type'), 'Quản lý Công việc')

        await waitFor(() =>
            expect(searches.at(-1)).toEqual(search([equals('type', 'TASK_MANAGEMENT')])),
        )
        await screen.findByRole('table')

        await choose(user, filterSelect('category'), 'Dự án')

        await waitFor(() =>
            expect(searches.at(-1)).toEqual(search([equals('category', 'PROJECT')])),
        )
        // Currently: the dropped type is still displayed, in the disabled select.
        expect(filterSelect('type')).toHaveTextContent('Quản lý Công việc')
        expect(filterSelect('type')).toBeDisabled()
    })
})

describe('templates management: delete', () => {
    const confirmWith = (answer: boolean) => {
        const confirm = vi.fn(() => answer)
        vi.stubGlobal('confirm', confirm)
        return confirm
    }

    it('asks first and sends nothing when the user says no', async () => {
        mockTemplates()
        const confirm = confirmWith(false)
        const { user } = await openList()

        await user.click(rowButton(1, 'delete'))

        expect(confirm).toHaveBeenCalledWith('Bạn có chắc chắn muốn xóa template này?')
        expect(sent).toEqual([])
        expect(rows()).toHaveLength(2)
    })

    it('currently: deletes, says so, but does not reload: the deleted row stays', async () => {
        mockTemplates()
        confirmWith(true)
        const { user } = await openList()

        await user.click(rowButton(1, 'delete'))

        expect(await screen.findByText('Xóa template thành công')).toBeInTheDocument()
        expect(sent).toEqual([deletion(1)])
        expect(searches).toHaveLength(1)
        expect(rows().map((row) => row[0])).toEqual(['Mẫu thử 1', 'Mẫu thử 2'])
    })

    it.fails('APPROVED CHANGE (#222): the deleted row disappears without a reload', async () => {
        mockTemplates()
        confirmWith(true)
        const { user } = await openList()

        await user.click(rowButton(1, 'delete'))

        await screen.findByText('Xóa template thành công')
        await waitFor(() => expect(rows().map((row) => row[0])).toEqual(['Mẫu thử 2']))
    })

    it('on status 500, shows the failure message and keeps the row', async () => {
        mockTemplates(serverError(500))
        confirmWith(true)
        const { user } = await openList()

        await user.click(rowButton(1, 'delete'))

        expect(await screen.findByText('Xóa template thất bại')).toBeInTheDocument()
        expect(toasts()).toEqual(['Xóa template thất bại'])
        expect(rows()).toHaveLength(2)
        expect(searches).toHaveLength(1)
    })

    it('currently: on status 400, shows two error messages', async () => {
        mockTemplates(serverError(400))
        confirmWith(true)
        const { user } = await openList()

        await user.click(rowButton(1, 'delete'))

        await waitFor(() =>
            expect(toasts().sort()).toEqual(['Lỗi máy chủ thử', 'Xóa template thất bại']),
        )
    })
})

describe('templates management: download', () => {
    const spyOnLinks = () => {
        const clicked: { href: string; download: string }[] = []
        vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
            this: HTMLAnchorElement,
        ) {
            clicked.push({ href: this.href, download: this.download })
        })
        return clicked
    }

    it('clicks a temporary link with the file address and name', async () => {
        mockTemplates()
        const { user } = await openList()
        const clicked = spyOnLinks()

        await user.click(rowButton(1, 'download'))

        expect(clicked).toEqual([{ href: `${API}/files/mau-1.docx`, download: 'mau-1.docx' }])
    })

    it('does nothing for a template without a file address', async () => {
        stored = [fakeTemplate(1, { fileUrl: '' })]
        mockTemplates()
        const { user } = await openList()
        const clicked = spyOnLinks()

        await user.click(rowButton(1, 'download'))

        expect(clicked).toEqual([])
    })
})

describe('templates management: create', () => {
    it('uploads the file, sends the template and closes, but does not reload', async () => {
        mockTemplates()
        const { user } = await openList()

        await fillForm(user, { description: 'Ghi chú thử' })
        await user.click(submit())

        expect(await screen.findByText('Tạo template thành công')).toBeInTheDocument()
        expect(dialog()).not.toBeInTheDocument()
        expect(uploads).toEqual([
            { path: '/api/v1/files/upload', contentType: expect.stringContaining('multipart/') },
        ])
        expect(sent).toEqual([creation('Mẫu mới', 'Ghi chú thử')])
        // Currently: the new template is missing from the table until something else reloads it.
        expect(searches).toHaveLength(1)
        expect(rows()).toHaveLength(2)

        await openCreate(user)
        expect(nameInput()).toHaveValue('')
        expect(descriptionInput()).toHaveValue('')
        expect(form().queryByText(/^File Name:/)).not.toBeInTheDocument()
    })

    it.fails('APPROVED CHANGE (#222): the created template appears without a reload', async () => {
        mockTemplates()
        const { user } = await openList()

        await fillForm(user)
        await user.click(submit())

        await screen.findByText('Tạo template thành công')
        await waitFor(() =>
            expect(rows().map((row) => row[0])).toEqual(['Mẫu thử 1', 'Mẫu thử 2', 'Mẫu thử 3']),
        )
    })

    it('currently: accepts a name of spaces only, and a category that does not fit the type', async () => {
        mockTemplates()
        const { user } = await openList()

        // fillForm chooses category "Dự án" with type "Báo cáo Tuần".
        await fillForm(user, { name: '   ' })
        await user.click(submit())

        await waitFor(() => expect(sent).toEqual([creation('   ', '')]))
    })

    it('sends nothing while required fields are missing', async () => {
        mockTemplates()
        const { user } = await openList()

        await openCreate(user)
        await user.type(nameInput(), 'Mẫu mới')
        await user.click(submit())

        expect(await screen.findByText('Vui lòng điền đầy đủ thông tin')).toBeInTheDocument()
        expect(dialog()).toBeInTheDocument()
        expect(sent).toEqual([])
    })

    it('requires the file again once it is removed', async () => {
        mockTemplates()
        const { user } = await openList()

        await fillForm(user)
        await user.click(form().getByTitle('Xóa file'))
        await user.click(submit())

        expect(await screen.findByText('Vui lòng điền đầy đủ thông tin')).toBeInTheDocument()
        expect(sent).toEqual([])
    })

    it('clears what was typed after Hủy', async () => {
        mockTemplates()
        const { user } = await openList()

        await openCreate(user)
        await user.type(nameInput(), 'Bỏ đi')
        await user.click(form().getByRole('button', { name: 'Hủy' }))
        expect(dialog()).not.toBeInTheDocument()

        await openCreate(user)
        expect(nameInput()).toHaveValue('')
    })

    it('blocks both buttons while sending', async () => {
        const { held, release } = hold()
        mockTemplates(async () => {
            await held
            return ok()
        })
        const { user } = await openList()

        await fillForm(user)
        await user.click(submit())

        expect(await screen.findByRole('button', { name: 'Đang tạo...' })).toBeDisabled()
        expect(form().getByRole('button', { name: 'Hủy' })).toBeDisabled()

        release()
        await waitFor(() => expect(dialog()).not.toBeInTheDocument())
        expect(sent).toHaveLength(1)
    })

    it('on status 500, keeps the dialog and its values', async () => {
        mockTemplates(serverError(500))
        const { user } = await openList()

        await fillForm(user)
        await user.click(submit())

        expect(await screen.findByText('Tạo template thất bại')).toBeInTheDocument()
        expect(toasts()).toEqual(['Tạo template thất bại'])
        expect(nameInput()).toHaveValue('Mẫu mới')
        expect(form().getByText(`File Name: ${UPLOADED.fileName}`)).toBeInTheDocument()
    })

    it('currently: on status 400, shows two error messages', async () => {
        mockTemplates(serverError(400))
        const { user } = await openList()

        await fillForm(user)
        await user.click(submit())

        await waitFor(() =>
            expect(toasts().sort()).toEqual(['Lỗi máy chủ thử', 'Tạo template thất bại']),
        )
    })

    it.each([
        [
            'of another type',
            () => new File(['x'], 'anh.png'),
            'Định dạng file không được hỗ trợ. Chỉ chấp nhận: .doc,.docx,.xls,.xlsx,.ppt,.pptx,.pdf',
        ],
        [
            'over 10MB',
            () => new File([new Uint8Array(10 * 1024 * 1024 + 1)], 'lon.pdf'),
            'Kích thước file không được vượt quá 10MB',
        ],
    ])('refuses a file %s without uploading it', async (_case, file, message) => {
        mockTemplates()
        const { user } = await openList()

        await openCreate(user)
        // fireEvent, because user.upload would filter the file by "accept" itself.
        fireEvent.change(fileInput(), { target: { files: [file()] } })

        expect(await form().findByText(message)).toBeInTheDocument()
        expect(uploads).toEqual([])
    })

    it('currently: shows the raw English error when the upload fails', async () => {
        mockTemplates()
        server.use(http.post(`${API}/api/v1/files/upload`, serverError(500)))
        vi.spyOn(console, 'log').mockImplementation(() => {})
        const { user } = await openList()

        await openCreate(user)
        await user.upload(fileInput(), docx())

        expect(
            await form().findByText('Request failed with status code 500'),
        ).toBeInTheDocument()
        expect(form().queryByText(/^File Name:/)).not.toBeInTheDocument()
    })
})

describe('templates management: roles', () => {
    it('currently: sends a lab admin away, although the route and the menu are theirs', async () => {
        mockOtherPages()
        mockSession('LAB_ADMIN')
        mockTemplates()
        const { router } = renderApp(PATH)

        await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/lab-admin\/?$/), {
            timeout: 5000,
        })
        expect(
            screen.queryByRole('heading', { name: 'Quản lý Template Hệ thống' }),
        ).not.toBeInTheDocument()
    })

    it.each([
        ['MENTOR', /^\/mentor/],
        ['COMPANY', /^\/company-manage/],
        ['USER', /^\/talent/],
    ])('sends role %s away without searching templates', async (role, home) => {
        mockOtherPages()
        mockSession(role)
        mockTemplates()
        vi.spyOn(console, 'error').mockImplementation(() => {})
        const { router } = renderApp(PATH)

        await waitFor(() => expect(router.state.location.pathname).toMatch(home), {
            timeout: 5000,
        })
        expect(searches).toEqual([])
    })
})
