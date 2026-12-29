import apiRequest from '@/shared/api/request.ts'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { milestoneKeys } from '../milestones/query-keys.ts'
import { projectKeys } from '../projects/query-keys.ts'
import { transactionKeys } from '../transactions/query-keys.ts'
import { walletKeys } from '../wallet/query-keys.ts'
import { disbursementKeys } from './query-keys.ts'
import type {
    CalculateDisbursementPayload,
    CalculateDisbursementResponse,
    ExecuteDisbursementPayload,
    ExecuteDisbursementResponse,
} from './types.ts'
import type { ApiResponse } from '@/shared/api/types.ts'
import type { DisbursePayload } from './types.ts'

/**
 * Hook calculate disbursement
 */
export function useCalculateDisbursement() {
    return useMutation<CalculateDisbursementResponse, Error, CalculateDisbursementPayload>({
        mutationFn: async (payload: CalculateDisbursementPayload) => {
            const { data } = await apiRequest.post<CalculateDisbursementResponse>(
                '/api/v1/disbursement/calculate',
                payload
            )
            return data
        },
        onError: (error: Error) => {
            console.error('Calculate disbursement failed:', error)
            throw error
        },
    })
}

/**
 * Hook execute disbursement
 */
export function useExecuteDisbursement() {
    const queryClient = useQueryClient()

    return useMutation<ExecuteDisbursementResponse, Error, ExecuteDisbursementPayload>({
        mutationFn: async (payload: ExecuteDisbursementPayload) => {
            const { data } = await apiRequest.post<ExecuteDisbursementResponse>(
                `/api/v1/disbursement/execute/${payload.disbursementId}`,
                {}
            )
            return data
        },
        // Returned so the release stays pending until the new status is loaded
        onSuccess: () =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: milestoneKeys.all }),
                queryClient.invalidateQueries({ queryKey: projectKeys.allProjectMilestones }),
                queryClient.invalidateQueries({ queryKey: disbursementKeys.all }),
                queryClient.invalidateQueries({ queryKey: walletKeys.all }),
                queryClient.invalidateQueries({ queryKey: walletKeys.allMilestoneWallets }),
                queryClient.invalidateQueries({ queryKey: transactionKeys.getTransactions }),
            ]),
        onError: (error: Error) => {
            console.error('Execute disbursement failed:', error)
            throw error
        },
    })
}

export function useDisburse() {
    const queryClient = useQueryClient()

    return useMutation<{}, Error, DisbursePayload>({
        mutationFn: async (payload: DisbursePayload) => {
            const { data } = await apiRequest.post<ApiResponse<{}>>(
                `/api/v1/disbursement/milestones/${payload.milestoneId}/disburse`,
                {
                    disbursements: payload.disbursements,
                    walletId: payload.walletId
                }
            )
            return data
        },
        // Returned so the split stays pending until the new balance is loaded
        onSuccess: (_, variables) =>
            Promise.all([
                queryClient.invalidateQueries({ queryKey: milestoneKeys.all }),
                queryClient.invalidateQueries({
                    queryKey: disbursementKeys.getDisbursementByMilestoneId(variables.milestoneId),
                }),
                queryClient.invalidateQueries({ queryKey: walletKeys.all }),
                queryClient.invalidateQueries({
                    queryKey: walletKeys.getMilestoneWallet(variables.milestoneId),
                }),
                queryClient.invalidateQueries({ queryKey: transactionKeys.getTransactions }),
            ]),
        onError: (error: Error) => {
            console.error('Disburse failed:', error)
            throw error
        },
    })
}

