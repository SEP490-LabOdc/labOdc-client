import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { apiResponse, fakeAccessToken } from '@/test/fixtures'
import { renderApp } from '@/test/render-app'
import { API, server } from '@/test/server'
import {
    fakeTemplate,
    hold,
    LATEST_URL,
    mockOtherPages,
    mockSession,
    SEARCH_URL,
} from '@/test/systemTemplates'

// Characterisation: what the screen does today (#194).

let latest: Record<string, ReturnType<typeof fakeTemplate>> = {}
let found: ReturnType<typeof fakeTemplate>[] = []
let latestReads: string[] = []
let searches: unknown[] = []
let authorizations: (string | null)[] = []

const serverError = (status: number) => () =>
    HttpResponse.json({ message: 'Lỗi máy chủ thử' }, { status })

function mockTemplates() {
    server.use(
        http.get(LATEST_URL, ({ request }) => {
            const url = new URL(request.url)
            latestReads.push(url.pathname + url.search)
            authorizations.push(request.headers.get('Authorization'))
            return HttpResponse.json(
                apiResponse(latest[url.searchParams.get('type') ?? ''] ?? null),
            )
        }),
        http.post(SEARCH_URL, async ({ request }) => {
            searches.push(await request.json())
            return HttpResponse.json(apiResponse({ data: found }))
        }),
    )
}

const latestPath = (type: string) => `/api/v1/system-templates/latest?type=${type}`
const search = (filters: unknown[]) => ({ filters, sorts: [], page: 1, size: 100 })
const equals = (key: string, value: string) => ({ key, operator: 'EQUAL', value, valueTo: {} })

beforeEach(() => {
    latest = {
        REPORT_WEEKLY: fakeTemplate(1),
        TASK_MANAGEMENT: fakeTemplate(2, { type: 'TASK_MANAGEMENT' }),
    }
    found = [fakeTemplate(3), fakeTemplate(4, { type: 'REPORT_MILESTONE' })]
    latestReads = []
    searches = []
    authorizations = []
    mockSession('USER')
})

afterEach(() => {
    vi.restoreAllMocks()
})

async function openPage(base = 'talent') {
    const app = renderApp(`/${base}/projects/project-1/templates`)
    await screen.findByRole('heading', { name: 'Template Hệ thống' }, { timeout: 5000 })
    return app
}

const templateNames = () => screen.queryAllByText(/^Mẫu thử \d+$/).map((el) => el.textContent)
const shows = (...names: string[]) => waitFor(() => expect(templateNames()).toEqual(names))

const searchBox = () => screen.getByPlaceholderText('Tìm kiếm template...')
const categorySelect = () => screen.getByRole('combobox')
const typeButton = (name: string) => screen.getByRole('button', { name })
const downloadButton = () => screen.getByRole('button', { name: 'Tải xuống Template' })
const errorText = () =>
    screen.queryByText('Không thể tải danh sách template. Vui lòng thử lại sau.')

async function chooseCategory(user: Awaited<ReturnType<typeof openPage>>['user'], name: string) {
    await user.click(categorySelect())
    await user.click(await screen.findByRole('option', { name }))
}

describe.each([
    ['USER', 'talent'],
    ['COMPANY', 'company-manage'],
    ['MENTOR', 'mentor'],
    ['LAB_ADMIN', 'lab-admin'],
    ['SYSTEM_ADMIN', 'admin'],
])('project templates for %s on /%s', (role, base) => {
    beforeEach(() => {
        mockOtherPages()
        mockSession(role)
        mockTemplates()
    })

    it('shows the latest weekly report template', async () => {
        await openPage(base)
        await shows('Mẫu thử 1')

        expect(latestReads).toEqual([latestPath('REPORT_WEEKLY')])
        // Currently: the search request is sent too, although its result is not shown.
        expect(searches).toEqual([search([equals('type', 'REPORT_WEEKLY')])])
        expect(authorizations).toEqual([`Bearer ${fakeAccessToken}`])
    })

    it('goes back to the project on the same base path', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {})
        const { user, router } = await openPage(base)
        await shows('Mẫu thử 1')

        await user.click(screen.getByRole('button', { name: 'Quay lại' }))

        await waitFor(() =>
            expect(router.state.location.pathname).toBe(`/${base}/projects/project-1`),
        )
    })
})

describe('project templates: list and filters', () => {
    beforeEach(() => mockTemplates())

    it('shows the details of the template', async () => {
        await openPage()
        await shows('Mẫu thử 1')

        expect(screen.getByText('Mô tả mẫu 1')).toBeInTheDocument()
        expect(screen.getByText('mau-1.docx')).toBeInTheDocument()
        expect(screen.getByText('5 tháng 3, 2026')).toBeInTheDocument()
        expect(screen.getByText('Đang xem:').nextSibling).toHaveTextContent('Báo cáo Tuần')
    })

    it('loads another type with both requests', async () => {
        const { user } = await openPage()
        await shows('Mẫu thử 1')

        await user.click(typeButton('Quản lý Công việc'))
        await shows('Mẫu thử 2')

        expect(latestReads).toEqual([latestPath('REPORT_WEEKLY'), latestPath('TASK_MANAGEMENT')])
        expect(searches.at(-1)).toEqual(search([equals('type', 'TASK_MANAGEMENT')]))
    })

    it('says so when the type has no template', async () => {
        const { user } = await openPage()
        await shows('Mẫu thử 1')

        await user.click(typeButton('Báo cáo bàn giao'))

        expect(
            await screen.findByText('Hiện chưa có template cho loại "Báo cáo bàn giao"'),
        ).toBeInTheDocument()
        expect(screen.queryByText('Đang xem:')).not.toBeInTheDocument()
    })

    it('lists every search result for a category and disables the type buttons', async () => {
        const { user } = await openPage()
        await shows('Mẫu thử 1')

        await chooseCategory(user, 'Báo cáo')
        await shows('Mẫu thử 3', 'Mẫu thử 4')

        expect(searches.at(-1)).toEqual(search([equals('category', 'REPORT')]))
        expect(screen.getByText('Báo cáo (2 templates)')).toBeInTheDocument()
        expect(typeButton('Báo cáo Tuần')).toBeDisabled()
        // Currently: the "latest" request is also sent, with an empty type.
        expect(latestReads).toEqual([latestPath('REPORT_WEEKLY'), latestPath('')])
    })

    it('says so when the category has no template', async () => {
        found = []
        const { user } = await openPage()
        await shows('Mẫu thử 1')

        await chooseCategory(user, 'Dự án')

        expect(
            await screen.findByText('Hiện chưa có template cho category "Dự án"'),
        ).toBeInTheDocument()
    })

    it('goes back to the weekly report when the filters are cleared', async () => {
        const { user } = await openPage()
        await shows('Mẫu thử 1')
        await chooseCategory(user, 'Báo cáo')
        await shows('Mẫu thử 3', 'Mẫu thử 4')

        await user.click(screen.getByRole('button', { name: 'Xóa bộ lọc' }))
        await shows('Mẫu thử 1')

        // Currently: the select keeps showing the cleared category.
        expect(categorySelect()).toHaveTextContent('Báo cáo')
        expect(typeButton('Báo cáo Tuần')).toBeEnabled()
    })

    it('currently: ignores the same category chosen again after clearing', async () => {
        const { user } = await openPage()
        await shows('Mẫu thử 1')
        await chooseCategory(user, 'Báo cáo')
        await shows('Mẫu thử 3', 'Mẫu thử 4')
        await user.click(screen.getByRole('button', { name: 'Xóa bộ lọc' }))
        await shows('Mẫu thử 1')
        const requests = searches.length + latestReads.length

        await chooseCategory(user, 'Báo cáo')

        expect(templateNames()).toEqual(['Mẫu thử 1'])
        expect(typeButton('Báo cáo Tuần')).toBeEnabled()
        expect(searches.length + latestReads.length).toBe(requests)
    })

    it('shows placeholders until the template arrives', async () => {
        const { held, release } = hold()
        server.use(
            http.get(LATEST_URL, async () => {
                await held
                return HttpResponse.json(apiResponse(latest.REPORT_WEEKLY))
            }),
        )
        await openPage()

        expect(templateNames()).toEqual([])
        expect(document.querySelector('[data-slot="skeleton"]')).toBeInTheDocument()
        expect(screen.queryByText('Không tìm thấy template')).not.toBeInTheDocument()

        release()
        await shows('Mẫu thử 1')
    })
})

describe('project templates: search box', () => {
    beforeEach(() => mockTemplates())

    async function openCategory() {
        const app = await openPage()
        await shows('Mẫu thử 1')
        await chooseCategory(app.user, 'Báo cáo')
        await shows('Mẫu thử 3', 'Mẫu thử 4')
        return app
    }

    it.each(['THỬ 4', 'mô tả mẫu 4', 'milestone'])(
        'filters on name, description or type code for "%s" without a request',
        async (text) => {
            const { user } = await openCategory()
            const requests = searches.length + latestReads.length

            await user.type(searchBox(), text)

            expect(templateNames()).toEqual(['Mẫu thử 4'])
            expect(searches.length + latestReads.length).toBe(requests)
        },
    )

    it('currently: does not match the type label the user sees', async () => {
        const { user } = await openCategory()

        await user.type(searchBox(), 'Báo cáo Tuần')

        expect(templateNames()).toEqual([])
        expect(
            screen.getByText(
                'Thử thay đổi từ khóa tìm kiếm hoặc chọn loại template khác',
            ),
        ).toBeInTheDocument()
    })

    it('currently: replaces the page with the error page when a description is null', async () => {
        latest.REPORT_WEEKLY = fakeTemplate(1, { description: null })
        vi.spyOn(console, 'error').mockImplementation(() => {})
        vi.spyOn(console, 'warn').mockImplementation(() => {})
        const { user } = await openPage()
        await shows('Mẫu thử 1')
        expect(screen.getByText('Không có mô tả')).toBeInTheDocument()

        await user.type(searchBox(), 'z')

        expect(await screen.findByText(/Đã xảy ra lỗi/)).toBeInTheDocument()
        expect(
            screen.queryByRole('heading', { name: 'Template Hệ thống' }),
        ).not.toBeInTheDocument()
    })
})

// The same page serves every role, so each route gets the approved behaviour.
describe.each([
    ['USER', 'talent'],
    ['COMPANY', 'company-manage'],
    ['MENTOR', 'mentor'],
    ['LAB_ADMIN', 'lab-admin'],
    ['SYSTEM_ADMIN', 'admin'],
])('project templates: search with a missing field for %s on /%s', (role, base) => {
    beforeEach(() => {
        mockOtherPages()
        mockSession(role)
        mockTemplates()
    })

    // The text matches no field, so every searched field is read.
    it.fails.each(['name', 'description', 'type'])(
        'APPROVED CHANGE (#224): searches when %s is null',
        async (field) => {
            latest.REPORT_WEEKLY = fakeTemplate(1, { [field]: null })
            vi.spyOn(console, 'error').mockImplementation(() => {})
            vi.spyOn(console, 'warn').mockImplementation(() => {})
            const { user } = await openPage(base)
            await waitFor(() => expect(downloadButton()).toBeInTheDocument())

            await user.type(searchBox(), 'zzz')

            expect(
                screen.getByRole('heading', { name: 'Template Hệ thống' }),
            ).toBeInTheDocument()
            expect(screen.getByText('Không tìm thấy template')).toBeInTheDocument()
        },
    )
})

describe('project templates: API failure', () => {
    beforeEach(() => mockTemplates())

    it.each([404, 500])('shows an error when the latest request fails with %i', async (status) => {
        server.use(http.get(LATEST_URL, serverError(status)))
        await openPage()

        await waitFor(() => expect(errorText()).toBeInTheDocument())
        expect(screen.queryByText('Lỗi máy chủ thử')).not.toBeInTheDocument()
    })

    it('shows an error when the category search fails', async () => {
        server.use(http.post(SEARCH_URL, serverError(500)))
        const { user } = await openPage()
        await shows('Mẫu thử 1')
        // The failed search is ignored while a type is selected.
        expect(errorText()).not.toBeInTheDocument()

        await chooseCategory(user, 'Báo cáo')

        await waitFor(() => expect(errorText()).toBeInTheDocument())
        expect(templateNames()).toEqual([])
    })
})

describe('project templates: download', () => {
    beforeEach(() => mockTemplates())

    it('opens the file address in a new tab', async () => {
        const open = vi.spyOn(window, 'open').mockImplementation(() => null)
        const { user } = await openPage()
        await shows('Mẫu thử 1')

        await user.click(downloadButton())

        expect(open).toHaveBeenCalledExactlyOnceWith(`${API}/files/mau-1.docx`, '_blank')
    })

    it('disables the button and shows N/A without a file', async () => {
        latest.REPORT_WEEKLY = fakeTemplate(1, { fileUrl: '', fileName: '' })
        await openPage()
        await shows('Mẫu thử 1')

        expect(downloadButton()).toBeDisabled()
        expect(screen.getByText('N/A')).toBeInTheDocument()
    })
})

describe('project templates: wrong role', () => {
    it('sends a mentor away from the talent path without asking for templates', async () => {
        mockOtherPages()
        mockSession('MENTOR')
        mockTemplates()
        vi.spyOn(console, 'error').mockImplementation(() => {})
        const { router } = renderApp('/talent/projects/project-1/templates')

        await waitFor(() => expect(router.state.location.pathname).toMatch(/^\/mentor/), {
            timeout: 5000,
        })
        expect(latestReads).toEqual([])
        expect(searches).toEqual([])
    })
})
