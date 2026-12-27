import type { ReactNode } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { apiResponse } from '@/test/fixtures'
import { API, server } from '@/test/server'
import {
    useAddMentorIntoMilestone,
    useCreateExtensionRequest,
    useUpdateExtensionRequest,
} from './mutations'
import { useGetMilestoneById, useGetMyMilestoneExtensionRequests } from './queries'

// Which reads each hook repeats by itself, without help from the screen that calls it (#176).

const MILESTONE_URL = `${API}/api/v1/project-milestones/ms-1`

let detailReads = 0
let requestReads = 0

beforeEach(() => {
    detailReads = 0
    requestReads = 0
    server.use(
        http.get(MILESTONE_URL, () => {
            detailReads += 1
            return HttpResponse.json(apiResponse({ id: 'ms-1' }))
        }),
        http.get(`${MILESTONE_URL}/extension-requests/my`, () => {
            requestReads += 1
            return HttpResponse.json(apiResponse([]))
        }),
        http.post(`${MILESTONE_URL}/extension-requests`, () =>
            HttpResponse.json(apiResponse(null)),
        ),
        http.patch(`${MILESTONE_URL}/extension-requests/ext-1`, () =>
            HttpResponse.json(apiResponse(null)),
        ),
        http.post(`${API}/api/v1/milestone-members/mentor`, () =>
            HttpResponse.json(apiResponse(null)),
        ),
    )
})

async function renderWithReads<T>(useSubject: () => T) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    const view = renderHook(
        () => ({
            subject: useSubject(),
            detail: useGetMilestoneById('ms-1'),
            requests: useGetMyMilestoneExtensionRequests('ms-1'),
        }),
        {
            wrapper: ({ children }: { children: ReactNode }) => (
                <QueryClientProvider client={client}>{children}</QueryClientProvider>
            ),
        },
    )
    await waitFor(() => {
        expect(view.result.current.detail.isSuccess).toBe(true)
        expect(view.result.current.requests.isSuccess).toBe(true)
    })
    return view.result
}

describe('milestone mutations: reloading', () => {
    // APPROVED CHANGE (#176): both keys are passed as one nested key, which matches nothing.
    it.fails('after an extension request, reads the milestone and the requests again', async () => {
        const result = await renderWithReads(useCreateExtensionRequest)

        await act(() =>
            result.current.subject.mutateAsync({
                milestoneId: 'ms-1',
                requestedEndDate: '2026-03-20',
                currentEndDate: '2026-03-10',
                requestReason: 'Lý do thử',
            }),
        )

        await waitFor(() => expect([detailReads, requestReads]).toEqual([2, 2]))
    })

    // APPROVED CHANGE (#176)
    it.fails('after an extension decision, reads the milestone and the requests again', async () => {
        const result = await renderWithReads(useUpdateExtensionRequest)

        await act(() =>
            result.current.subject.mutateAsync({
                milestoneId: 'ms-1',
                id: 'ext-1',
                status: 'APPROVED',
                reason: '',
            }),
        )

        await waitFor(() => expect([detailReads, requestReads]).toEqual([2, 2]))
    })

    // APPROVED CHANGE (#176)
    it.fails('after adding a mentor, reads the milestone again', async () => {
        const result = await renderWithReads(useAddMentorIntoMilestone)

        await act(() =>
            result.current.subject.mutateAsync({
                milestoneId: 'ms-1',
                projectMemberIds: ['pm-2'],
            }),
        )

        await waitFor(() => expect(detailReads).toBe(2))
    })
})
