import { http, HttpResponse } from 'msw'
import { apiResponse, fakeUser } from './fixtures'
import { API, server } from './server'

// Fake data only, shared by the two system template screens.

export const SEARCH_URL = `${API}/api/v1/system-templates/search`
export const LATEST_URL = `${API}/api/v1/system-templates/latest`

export const fakeTemplate = (n: number, overrides: Record<string, unknown> = {}) => ({
    id: `template-${n}`,
    name: `Mẫu thử ${n}`,
    type: 'REPORT_WEEKLY',
    fileUrl: `${API}/files/mau-${n}.docx`,
    fileName: `mau-${n}.docx`,
    description: `Mô tả mẫu ${n}`,
    createdAt: '2026-03-01T08:00:00',
    updatedAt: '2026-03-05T08:00:00',
    ...overrides,
})

/** The root route reads the role from this request; the layouts read notifications. */
export function mockSession(role: string) {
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

/**
 * Answers whatever another page asks for after a redirect or a "back" click.
 * Call it before mockSession, so that the specific handlers win.
 */
export function mockOtherPages() {
    server.use(
        http.get(`${API}/*`, () => HttpResponse.json(apiResponse([]))),
        http.post(`${API}/*`, () => HttpResponse.json(apiResponse({ data: [] }))),
    )
}

/** Holds a reply back until release() is called. */
export function hold() {
    let release = () => {}
    const held = new Promise<void>((resolve) => (release = resolve))
    return { held, release: () => release() }
}
