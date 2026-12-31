import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import { milestoneKeys, projectKeys } from '@/features/projects'
import { walletKeys } from '@/features/wallet'
import { apiResponse } from '@/test/fixtures'
import { API, server } from '@/test/server'
import { usePayMilestone } from './mutations'

describe('usePayMilestone', () => {
    it('reloads the milestone, its wallet, the wallet and the project list after paying', async () => {
        server.use(
            http.post(`${API}/api/v1/payment/pay-milestone`, () =>
                HttpResponse.json(apiResponse(null)),
            ),
        )
        const queryClient = new QueryClient()
        const keys = [
            milestoneKeys.detail('m1'),
            walletKeys.getMilestoneWallet('m1'),
            walletKeys.getMyWallet,
            projectKeys.getProjectMilestones('p1'),
        ]
        keys.forEach((key) => queryClient.setQueryData(key, {}))
        const wrapper = ({ children }: { children: ReactNode }) => (
            <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
        )
        const { result } = renderHook(() => usePayMilestone(), { wrapper })

        await act(() =>
            result.current.mutateAsync({
                milestoneId: 'm1',
                projectId: 'p1',
                milestoneTitle: 'Cột mốc thử',
                amount: 100000,
            }),
        )

        expect(keys.map((key) => queryClient.getQueryState(key)?.isInvalidated)).toEqual([
            true,
            true,
            true,
            true,
        ])
    })
})
