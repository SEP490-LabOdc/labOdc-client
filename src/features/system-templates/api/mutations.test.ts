import { createElement, type ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { apiResponse } from '@/test/fixtures'
import { API, server } from '@/test/server'
import { fakeTemplate, LATEST_URL, SEARCH_URL } from '@/test/systemTemplates'
import { useCreateSystemTemplate, useDeleteSystemTemplate } from './mutations'
import { useGetAllSystemTemplates, useSystemTemplates } from './queries'

let stored = [fakeTemplate(1), fakeTemplate(2)]

const ids = (templates: { id: string }[]) => templates.map((t) => t.id)
const weekly = [{ key: 'type', operator: 'EQUAL', value: 'REPORT_WEEKLY', valueTo: {} }]

beforeEach(() => {
    stored = [fakeTemplate(1), fakeTemplate(2)]
    server.use(
        http.get(LATEST_URL, () => HttpResponse.json(apiResponse(stored.at(-1)))),
        http.post(SEARCH_URL, () => HttpResponse.json(apiResponse({ data: stored }))),
        http.post(`${API}/api/v1/system-templates`, () => {
            stored = [...stored, fakeTemplate(3)]
            return HttpResponse.json(apiResponse(null))
        }),
        http.delete(`${API}/api/v1/system-templates/:id`, ({ params }) => {
            stored = stored.filter((t) => t.id !== params.id)
            return HttpResponse.json(apiResponse(null))
        }),
    )
})

/** Every list built on the templates, mounted on one query client. */
async function mountLists() {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const { result } = renderHook(
        () => ({
            // The project page and the report template dialog.
            latest: useSystemTemplates('REPORT_WEEKLY'),
            // The management page, without and with a filter; the project page search.
            all: useGetAllSystemTemplates(),
            filtered: useGetAllSystemTemplates(1, 100, weekly),
            create: useCreateSystemTemplate(),
            remove: useDeleteSystemTemplate(),
        }),
        {
            wrapper: ({ children }: { children: ReactNode }) =>
                createElement(QueryClientProvider, { client }, children),
        },
    )
    const shown = () => ({
        latest: result.current.latest.data?.data.id,
        all: ids(result.current.all.data?.data.data ?? []),
        filtered: ids(result.current.filtered.data?.data.data ?? []),
    })
    await waitFor(() => expect(shown()).toEqual(lists('template-1', 'template-2')))
    return { result, client, shown }
}

/** What all three lists show when the server holds these templates. */
const lists = (...all: string[]) => ({ latest: all.at(-1), all, filtered: all })

const newTemplate = {
    name: 'Mẫu mới',
    category: 'PROJECT',
    type: 'REPORT_WEEKLY',
    fileUrl: `${API}/files/mau-3.docx`,
    fileName: 'mau-3.docx',
    description: '',
}

describe('system template lists after a change', () => {
    it('currently: keep the old data after a create and a delete', async () => {
        const { result, client, shown } = await mountLists()

        await act(() => result.current.create.mutateAsync(newTemplate))
        await act(() => result.current.remove.mutateAsync('template-1'))

        expect(client.isFetching()).toBe(0)
        expect(shown()).toEqual(lists('template-1', 'template-2'))
    })

    it.fails('APPROVED CHANGE (#222): all show a created template', async () => {
        const { result, shown } = await mountLists()

        await act(() => result.current.create.mutateAsync(newTemplate))

        await waitFor(() =>
            expect(shown()).toEqual(lists('template-1', 'template-2', 'template-3')),
        )
    })

    it.fails('APPROVED CHANGE (#222): all drop a deleted template', async () => {
        const { result, shown } = await mountLists()

        await act(() => result.current.remove.mutateAsync('template-2'))

        await waitFor(() => expect(shown()).toEqual(lists('template-1')))
    })
})
