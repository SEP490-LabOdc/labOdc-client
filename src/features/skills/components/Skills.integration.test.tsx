import { screen, waitFor, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ProjectsForm from '@/features/company-manage/project/components/project-create-form'
import { apiResponse, fakeAccessToken, fakeUser } from '@/test/fixtures'
import { renderApp, renderPage } from '@/test/render-app'
import { API, server } from '@/test/server'

// Characterisation: what the screen does today, before it moves (#193).

const SKILLS_URL = `${API}/api/v1/skills`

type Skill = { id: string; name: string; description: string | null; isDeleted: boolean }

const skill = (n: number, overrides: Partial<Skill> = {}): Skill => ({
    id: `skill-${n}`,
    name: `Kỹ năng ${n}`,
    description: `Mô tả ${n}`,
    isDeleted: false,
    ...overrides,
})

let stored: Skill[] = []
let listReads = 0
let sent: { method: string; path: string; body: unknown; authorization: string | null }[] = []

/** A successful write changes what the next list request returns. */
function mockSkills(writeReply: () => Response | Promise<Response> = () => HttpResponse.json(apiResponse(null))) {
    const write = async (request: Request, apply: (body: Partial<Skill>) => void) => {
        const text = await request.text()
        const body = text ? JSON.parse(text) : undefined
        sent.push({
            method: request.method,
            path: new URL(request.url).pathname,
            body,
            authorization: request.headers.get('Authorization'),
        })
        const response = await writeReply()
        if (response.ok) apply(body)
        return response
    }
    server.use(
        http.get(SKILLS_URL, () => {
            listReads += 1
            return HttpResponse.json(apiResponse(stored))
        }),
        http.post(SKILLS_URL, ({ request }) =>
            write(request, (body) => {
                stored = [...stored, skill(9, body)]
            }),
        ),
        http.put(`${SKILLS_URL}/:id`, ({ request, params }) =>
            write(request, (body) => {
                stored = stored.map((s) => (s.id === params.id ? { ...s, ...body } : s))
            }),
        ),
        http.delete(`${SKILLS_URL}/:id`, ({ request, params }) =>
            write(request, () => {
                stored = stored.filter((s) => s.id !== params.id)
            }),
        ),
    )
}

/** The root route reads the role from this request; the layout reads notifications. */
function mockSession(role: 'LAB_ADMIN' | 'SYSTEM_ADMIN') {
    server.use(
        http.get(`${API}/api/v1/users/${fakeUser.id}`, () =>
            HttpResponse.json(apiResponse({ ...fakeUser, role })),
        ),
        http.get(`${API}/api/v1/notifications/users/${fakeUser.id}`, () =>
            HttpResponse.json(apiResponse([])),
        ),
        http.get(`${API}/api/v1/notifications/users/${fakeUser.id}/unread`, () =>
            HttpResponse.json(apiResponse([])),
        ),
    )
}

beforeEach(() => {
    stored = [skill(1), skill(2, { description: null, isDeleted: true })]
    listReads = 0
    sent = []
    mockSession('LAB_ADMIN')
})

const write = (method: string, path: string, body: unknown) => ({
    method,
    path,
    body,
    authorization: `Bearer ${fakeAccessToken}`,
})

async function openSkills(path = '/lab-admin/skills') {
    const app = renderApp(path)
    await screen.findByRole('table', {}, { timeout: 5000 })
    return app
}

/** Text of the name, description and status cells of each body row. */
const rows = () =>
    within(screen.getByRole('table'))
        .getAllByRole('row')
        .slice(1)
        .map((row) =>
            within(row)
                .getAllByRole('cell')
                .slice(1, 4)
                .map((cell) => cell.textContent),
        )

const names = () => rows().map(([name]) => name)

const rowOf = (name: string) => screen.getByRole('row', { name: new RegExp(name) })
const nameInput = () => screen.getByRole('textbox', { name: 'Tên kỹ năng *' })
const descriptionInput = () => screen.getByRole('textbox', { name: 'Mô tả' })
const inactiveBox = () => screen.getByRole('checkbox', { name: 'Đánh dấu là không hoạt động' })
const createDialog = () => screen.queryByRole('dialog', { name: 'Tạo kỹ năng mới' })
const editDialog = () => screen.queryByRole('dialog', { name: 'Chỉnh sửa kỹ năng' })
const deleteDialog = () => screen.queryByRole('alertdialog', { name: 'Xác nhận xóa kỹ năng' })

const confirmDelete = (user: UserEvent) =>
    user.click(
        within(screen.getByRole('alertdialog', { name: 'Xác nhận xóa kỹ năng' })).getByRole(
            'button',
            { name: 'Xóa' },
        ),
    )

const openCreate = (user: UserEvent) =>
    user.click(screen.getByRole('button', { name: 'Tạo kỹ năng mới' }))
const openEdit = (user: UserEvent, name: string) =>
    user.click(within(rowOf(name)).getByRole('button', { name: 'Chỉnh sửa' }))
const openDelete = (user: UserEvent, name: string) =>
    user.click(within(rowOf(name)).getByRole('button', { name: 'Xóa' }))

const serverError = (status: number) => () =>
    HttpResponse.json({ message: 'Lỗi máy chủ thử' }, { status })

describe('skills screen: list', () => {
    it('shows every skill, deleted ones included, in reverse of the API order', async () => {
        mockSkills()
        await openSkills()

        expect(screen.getByRole('heading', { name: 'Quản lý kỹ năng' })).toBeInTheDocument()
        expect(rows()).toEqual([
            ['Kỹ năng 2', '-', 'Không hoạt động'],
            ['Kỹ năng 1', 'Mô tả 1', 'Hoạt động'],
        ])
        expect(listReads).toBe(1)
    })

    it('opens for a system admin on the lab-admin path', async () => {
        mockSkills()
        mockSession('SYSTEM_ADMIN')
        await openSkills()

        expect(names()).toEqual(['Kỹ năng 2', 'Kỹ năng 1'])
    })

    it('currently: /admin/skills shows the error page, not the skills screen', async () => {
        const log = vi.spyOn(console, 'error').mockImplementation(() => {})
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        mockSkills()
        mockSession('SYSTEM_ADMIN')
        const { router } = renderApp('/admin/skills')

        // The app's error component; the page asks for the lab-admin route's search params.
        expect(
            await screen.findByText(/Đã xảy ra lỗi/, {}, { timeout: 5000 }),
        ).toBeInTheDocument()
        const logged = [...log.mock.calls, ...warn.mock.calls].flat().map(String).join('\n')
        expect(logged).toContain('Could not find an active match')
        expect(screen.queryByRole('heading', { name: 'Quản lý kỹ năng' })).not.toBeInTheDocument()
        expect(router.state.location.pathname).toBe('/admin/skills')
        expect(listReads).toBe(0)
        log.mockRestore()
        warn.mockRestore()
    })

    it('shows a loading line until the list arrives', async () => {
        let release = () => {}
        const held = new Promise<void>((resolve) => (release = resolve))
        server.use(
            http.get(SKILLS_URL, async () => {
                await held
                return HttpResponse.json(apiResponse(stored))
            }),
        )
        renderApp('/lab-admin/skills')

        expect(
            await screen.findByText('Đang tải dữ liệu...', {}, { timeout: 5000 }),
        ).toBeInTheDocument()
        expect(screen.queryByRole('table')).not.toBeInTheDocument()

        release()
        expect(await screen.findByRole('table')).toBeInTheDocument()
    })

    it('says there are no skills when the list is empty', async () => {
        stored = []
        mockSkills()
        await openSkills()

        expect(screen.getByRole('cell', { name: 'Không có kỹ năng nào.' })).toBeInTheDocument()
    })

    it('currently: a failed list request replaces the page and shows the raw English error', async () => {
        server.use(http.get(SKILLS_URL, serverError(500)))
        renderApp('/lab-admin/skills')

        expect(
            await screen.findByRole('heading', { name: 'Lỗi Tải Dữ Liệu' }, { timeout: 5000 }),
        ).toBeInTheDocument()
        expect(
            screen.getByText('Chi tiết lỗi: Request failed with status code 500'),
        ).toBeInTheDocument()
        expect(screen.queryByText('Lỗi máy chủ thử')).not.toBeInTheDocument()
        expect(screen.queryByRole('button', { name: 'Tạo kỹ năng mới' })).not.toBeInTheDocument()
    })

    it('filters by name in the browser and keeps the term in the URL', async () => {
        mockSkills()
        const { user, router } = await openSkills()
        const search = screen.getByPlaceholderText('Tìm kiếm kỹ năng...')

        await user.type(search, 'năng 1')

        await waitFor(() => expect(names()).toEqual(['Kỹ năng 1']))
        expect(router.state.location.search).toEqual({ name: 'năng 1' })
        expect(listReads).toBe(1)

        await user.click(screen.getByRole('button', { name: 'Xóa bộ lọc' }))
        await waitFor(() => expect(names()).toHaveLength(2))
    })

    it('shows ten rows a page and takes the page from the URL', async () => {
        stored = Array.from({ length: 11 }, (_, i) => skill(i + 1))
        mockSkills()
        const { user, router } = await openSkills('/lab-admin/skills?page=2')

        expect(names()).toEqual(['Kỹ năng 1'])

        await user.click(screen.getByRole('button', { name: 'Go to previous page' }))
        await waitFor(() => expect(names()).toHaveLength(10))
        expect(names()[0]).toBe('Kỹ năng 11')
        expect(router.state.location.search).toEqual({})
    })
})

describe('skills screen: create', () => {
    it('sends name and description once, closes and reloads the list', async () => {
        mockSkills()
        const { user } = await openSkills()

        await openCreate(user)
        await user.type(nameInput(), 'Rust')
        await user.type(descriptionInput(), 'Mô tả Rust')
        await user.click(screen.getByRole('button', { name: 'Tạo mới' }))

        expect(await screen.findByText('Tạo kỹ năng thành công!')).toBeInTheDocument()
        expect(createDialog()).not.toBeInTheDocument()
        await waitFor(() => expect(names()).toEqual(['Rust', 'Kỹ năng 2', 'Kỹ năng 1']))
        expect(listReads).toBe(2)
        expect(sent).toEqual([
            write('POST', '/api/v1/skills', { name: 'Rust', description: 'Mô tả Rust' }),
        ])
    })

    it('currently: drops the inactive tick and sends an empty description', async () => {
        mockSkills()
        const { user } = await openSkills()

        await openCreate(user)
        await user.type(nameInput(), 'Rust')
        await user.click(inactiveBox())
        expect(inactiveBox()).toBeChecked()
        await user.click(screen.getByRole('button', { name: 'Tạo mới' }))

        await waitFor(() => expect(createDialog()).not.toBeInTheDocument())
        expect(sent).toEqual([
            write('POST', '/api/v1/skills', { name: 'Rust', description: '' }),
        ])
    })

    it('requires a name and sends nothing without it', async () => {
        mockSkills()
        const { user } = await openSkills()

        await openCreate(user)
        await user.click(screen.getByRole('button', { name: 'Tạo mới' }))

        expect(await screen.findByText('Tên kỹ năng là bắt buộc')).toBeInTheDocument()
        expect(createDialog()).toBeInTheDocument()
        expect(sent).toEqual([])
    })

    it('shows the sending state and blocks a second send', async () => {
        let release = () => {}
        const held = new Promise<void>((resolve) => (release = resolve))
        mockSkills(async () => {
            await held
            return HttpResponse.json(apiResponse(null))
        })
        const { user } = await openSkills()

        await openCreate(user)
        await user.type(nameInput(), 'Rust')
        await user.click(screen.getByRole('button', { name: 'Tạo mới' }))

        expect(await screen.findByRole('button', { name: 'Đang xử lý...' })).toBeDisabled()
        expect(screen.getByRole('button', { name: 'Hủy' })).toBeDisabled()

        release()
        await waitFor(() => expect(createDialog()).not.toBeInTheDocument())
        expect(sent).toHaveLength(1)
    })

    it('on status 500, keeps the dialog and the input and does not reload', async () => {
        mockSkills(serverError(500))
        const { user } = await openSkills()

        await openCreate(user)
        await user.type(nameInput(), 'Rust')
        await user.click(screen.getByRole('button', { name: 'Tạo mới' }))

        expect(await screen.findByText('Tạo kỹ năng thất bại!')).toBeInTheDocument()
        expect(screen.queryByText('Lỗi máy chủ thử')).not.toBeInTheDocument()
        expect(createDialog()).toBeInTheDocument()
        expect(nameInput()).toHaveValue('Rust')
        expect(listReads).toBe(1)
    })

    it('currently: on status 400, shows both the server message and its own', async () => {
        mockSkills(serverError(400))
        const { user } = await openSkills()

        await openCreate(user)
        await user.type(nameInput(), 'Rust')
        await user.click(screen.getByRole('button', { name: 'Tạo mới' }))

        expect(await screen.findByText('Tạo kỹ năng thất bại!')).toBeInTheDocument()
        expect(await screen.findByText('Lỗi máy chủ thử')).toBeInTheDocument()
        expect(createDialog()).toBeInTheDocument()
    })
})

describe('skills screen: edit', () => {
    it('prefills the form, sends the whole skill to its id and reloads the list', async () => {
        mockSkills()
        const { user } = await openSkills()

        await openEdit(user, 'Kỹ năng 1')
        expect(nameInput()).toHaveValue('Kỹ năng 1')
        expect(descriptionInput()).toHaveValue('Mô tả 1')
        expect(inactiveBox()).not.toBeChecked()

        await user.clear(nameInput())
        await user.type(nameInput(), 'Go')
        await user.click(inactiveBox())
        await user.click(screen.getByRole('button', { name: 'Cập nhật' }))

        expect(await screen.findByText('Cập nhật kỹ năng thành công!')).toBeInTheDocument()
        expect(editDialog()).not.toBeInTheDocument()
        await waitFor(() => expect(rows()[1]).toEqual(['Go', 'Mô tả 1', 'Không hoạt động']))
        expect(listReads).toBe(2)
        expect(sent).toEqual([
            write('PUT', '/api/v1/skills/skill-1', {
                id: 'skill-1',
                name: 'Go',
                description: 'Mô tả 1',
                isDeleted: true,
            }),
        ])
    })

    it('sends an empty description for a skill that has none', async () => {
        mockSkills()
        const { user } = await openSkills()

        await openEdit(user, 'Kỹ năng 2')
        expect(inactiveBox()).toBeChecked()
        await user.click(screen.getByRole('button', { name: 'Cập nhật' }))

        await waitFor(() => expect(editDialog()).not.toBeInTheDocument())
        expect(sent).toEqual([
            write('PUT', '/api/v1/skills/skill-2', {
                id: 'skill-2',
                name: 'Kỹ năng 2',
                description: '',
                isDeleted: true,
            }),
        ])
    })

    it('on status 500, keeps the dialog and the input and does not reload', async () => {
        mockSkills(serverError(500))
        const { user } = await openSkills()

        await openEdit(user, 'Kỹ năng 1')
        await user.type(nameInput(), ' mới')
        await user.click(screen.getByRole('button', { name: 'Cập nhật' }))

        expect(await screen.findByText('Cập nhật kỹ năng thất bại!')).toBeInTheDocument()
        expect(editDialog()).toBeInTheDocument()
        expect(nameInput()).toHaveValue('Kỹ năng 1 mới')
        expect(listReads).toBe(1)
        expect(sent).toHaveLength(1)
    })
})

describe('skills screen: delete', () => {
    it('asks first, then deletes by id and reloads the list', async () => {
        mockSkills()
        const { user } = await openSkills()

        await openDelete(user, 'Kỹ năng 1')
        expect(deleteDialog()).toHaveTextContent('Bạn có chắc chắn muốn xóa kỹ năng "Kỹ năng 1"?')
        expect(sent).toEqual([])
        await confirmDelete(user)

        expect(await screen.findByText('Xóa kỹ năng thành công!')).toBeInTheDocument()
        expect(deleteDialog()).not.toBeInTheDocument()
        await waitFor(() => expect(names()).toEqual(['Kỹ năng 2']))
        expect(listReads).toBe(2)
        expect(sent).toEqual([write('DELETE', '/api/v1/skills/skill-1', undefined)])
    })

    it('sends nothing when cancelled', async () => {
        mockSkills()
        const { user } = await openSkills()

        await openDelete(user, 'Kỹ năng 1')
        await user.click(screen.getByRole('button', { name: 'Hủy' }))

        expect(deleteDialog()).not.toBeInTheDocument()
        expect(sent).toEqual([])
    })

    it('currently: closes the dialog on confirm, before the request ends', async () => {
        let release = () => {}
        const held = new Promise<void>((resolve) => (release = resolve))
        mockSkills(async () => {
            await held
            return HttpResponse.json(apiResponse(null))
        })
        const { user } = await openSkills()

        await openDelete(user, 'Kỹ năng 1')
        await confirmDelete(user)

        await waitFor(() => expect(sent).toHaveLength(1))
        expect(deleteDialog()).not.toBeInTheDocument()
        expect(screen.queryByText('Xóa kỹ năng thành công!')).not.toBeInTheDocument()

        release()
        expect(await screen.findByText('Xóa kỹ năng thành công!')).toBeInTheDocument()
    })

    it('on status 500, says it failed, keeps the row and does not reload', async () => {
        mockSkills(serverError(500))
        const { user } = await openSkills()

        await openDelete(user, 'Kỹ năng 1')
        await confirmDelete(user)

        expect(await screen.findByText('Xóa kỹ năng thất bại!')).toBeInTheDocument()
        expect(deleteDialog()).not.toBeInTheDocument()
        expect(names()).toContain('Kỹ năng 1')
        expect(listReads).toBe(1)
    })
})

describe('project create form: skill list', () => {
    const CreateForm = () => <ProjectsForm mode='create' />

    it('offers the skills that are not deleted, in API order', async () => {
        stored = [skill(1), skill(2, { isDeleted: true }), skill(3)]
        mockSkills()
        const { user } = renderPage(CreateForm, '/company-manage/projects/create')

        const trigger = await screen.findByRole('button', { name: /Chưa có kỹ năng nào được chọn/ })
        await waitFor(() => expect(trigger).toBeEnabled())
        await user.click(trigger)

        expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
            'Kỹ năng 1',
            'Kỹ năng 3',
        ])
        expect(listReads).toBe(1)
    })
})
