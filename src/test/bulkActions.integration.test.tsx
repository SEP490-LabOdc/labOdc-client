import { screen, within } from '@testing-library/react'
import type { UserEvent } from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { apiResponse, fakeTokenFor, fakeUser } from '@/test/fixtures'
import { renderApp } from '@/test/render-app'
import { API, server } from '@/test/server'
import { nth } from '@/test/nth'

// Issue #180: the bulk activate, lock and delete actions call no API, yet report success.
// Approved: hide them until a real API exists. Row selection stays, and so would any bulk
// action that does call the API (there is none today).

const uuid = (n: number) => `00000000-0000-4000-8000-00000000000${n}`

const user = (n: number) => ({
    id: uuid(n),
    fullName: `Tài Khoản Thử ${n}`,
    email: `taikhoan${n}@example.test`,
    phone: '0000000000',
    role: 'USER',
    status: 'ACTIVE',
})

const company = (n: number) => ({
    id: `company-${n}`,
    name: `Công ty Thử ${n}`,
    description: 'Mô tả thử',
    email: `congty${n}@example.test`,
    taxCode: '0000000000',
    address: 'Địa chỉ thử',
    phone: '000000',
    status: 'ACTIVE',
    logo: null,
    banner: null,
    createdAt: '2026-03-05T08:09:00',
})

const project = (n: number) => ({
    id: `project-${n}`,
    title: `Dự án thử ${n}`,
    description: 'Mô tả thử',
    status: 'ON_GOING',
    startDate: '2026-03-05',
    endDate: '2026-04-05',
    budget: '1000000',
    skills: [],
})

const reply = (path: string, data: unknown) =>
    http.get(`${API}/api/v1/${path}`, () => HttpResponse.json(apiResponse(data)))

type Table = {
    path: string
    role: string
    /** Text of the second row, shown once the data has arrived. */
    last: string
    mock: () => ReturnType<typeof reply>
}

const users = () => reply('users', [user(1), user(2)])
const projects = () => reply('projects', [project(1), project(2)])

const TABLES: Table[] = [
    { path: '/admin/users', role: 'SYSTEM_ADMIN', last: 'Tài Khoản Thử 2', mock: users },
    { path: '/lab-admin/users', role: 'LAB_ADMIN', last: 'Tài Khoản Thử 2', mock: users },
    {
        path: '/lab-admin/companies',
        role: 'LAB_ADMIN',
        last: 'Công ty Thử 2',
        mock: () => reply('companies', [company(1), company(2)]),
    },
    { path: '/admin/projects', role: 'SYSTEM_ADMIN', last: 'Dự án thử 2', mock: projects },
    { path: '/lab-admin/projects', role: 'LAB_ADMIN', last: 'Dự án thử 2', mock: projects },
    {
        path: '/company-manage/projects',
        role: 'COMPANY',
        last: 'Dự án thử 2',
        mock: () =>
            reply('projects/my-company-projects', {
                companyId: 'company-1',
                companyName: 'Công ty Thử 1',
                projectResponses: [project(1), project(2)],
            }),
    },
]

/** Opens the screen and ticks the checkbox of the first row. */
async function openWithOneRowSelected({ path, role, last, mock }: Table) {
    server.use(
        // The root route reads the role from this request; the layout reads notifications.
        reply(`users/${fakeUser.id}`, { ...fakeUser, role }),
        reply(`notifications/users/${fakeUser.id}`, []),
        reply(`notifications/users/${fakeUser.id}/unread`, []),
        mock(),
    )
    const app = renderApp(path, { token: fakeTokenFor(role) })
    // Some screens draw the table before the data arrives: wait for the last row.
    await screen.findByText(last, {}, { timeout: 5000 })
    const checkboxes = () => within(screen.getByRole('table')).getAllByRole('checkbox')
    // The first checkbox is the header one.
    await app.user.click(nth(checkboxes(), 1))
    return { user: app.user as UserEvent, checkboxes }
}

describe.each(TABLES)('bulk actions on $path', (table) => {
    it('keeps row selection: one row, then all rows', async () => {
        const { user, checkboxes } = await openWithOneRowSelected(table)

        expect(checkboxes()[1]).toBeChecked()
        expect(checkboxes()[2]).not.toBeChecked()

        await user.click(nth(checkboxes(), 0))

        expect(checkboxes()[1]).toBeChecked()
        expect(checkboxes()[2]).toBeChecked()
    })

    it.for(['Kích hoạt', 'Khóa', 'Xóa'])(
        'APPROVED CHANGE (#180): does not offer "%s" for the selected rows',
        async (verb) => {
            const { checkboxes } = await openWithOneRowSelected(table)
            expect(checkboxes()[1]).toBeChecked()

            expect(
                screen.queryByRole('button', { name: new RegExp(`^${verb}.*đã chọn$`) }),
            ).not.toBeInTheDocument()
        },
    )
})
