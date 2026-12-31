import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { apiResponse } from '@/test/fixtures'
import { API, server } from '@/test/server'
import { useCancelClosureRequest } from './mutations'

describe('useCancelClosureRequest', () => {
    it('calls the address the backend maps for cancelling', async () => {
        const paths: string[] = []
        server.use(
            http.put(`${API}/api/v1/projects/projects/p1/closure-requests/r1/cancel`, ({ request }) => {
                paths.push(new URL(request.url).pathname)
                return HttpResponse.json(apiResponse(null))
            }),
        )
        const queryClient = new QueryClient()
        const wrapper = ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        )
        const { result } = renderHook(() => useCancelClosureRequest(), { wrapper })

        await act(() => result.current.mutateAsync({ projectId: 'p1', requestId: 'r1' }))

        expect(paths).toHaveLength(1)
    })
})
