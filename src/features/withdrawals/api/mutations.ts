import apiRequest from "@/shared/api/request"
import { useMutation, useQueryClient, type QueryClient } from "@tanstack/react-query"
import { transactionKeys } from "@/features/my-transactions"
import { walletKeys } from "@/features/wallet"
import { withdrawalKeys } from "./queryKeys"
import type { WithdrawalRequestItem } from "../utils/withdrawalSchema"
import type { ApiResponse } from "@/shared/api/types"

export interface ApproveWithdrawalPayload {
    withdrawalId: string
    adminNote?: string
}

export interface RejectWithdrawalPayload {
    withdrawalId: string
    adminNote: string
}

// Returned so the dialog stays pending until the decided request has left the list
const invalidateAfterDecision = (queryClient: QueryClient) =>
    Promise.all([
        queryClient.invalidateQueries({ queryKey: withdrawalKeys.all }),
        queryClient.invalidateQueries({ queryKey: walletKeys.all }),
        queryClient.invalidateQueries({ queryKey: transactionKeys.getTransactions }),
    ])

export const useApproveWithdrawal = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload: ApproveWithdrawalPayload) => {
            const { data } = await apiRequest.patch<ApiResponse<WithdrawalRequestItem>>(
                `/api/v1/admin/withdrawal-requests/${payload.withdrawalId}/approve`,
                { adminNote: '' }
            )
            return data
        },
        onSuccess: () => invalidateAfterDecision(queryClient),
    })
}

export const useRejectWithdrawal = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload: RejectWithdrawalPayload) => {
            const { data } = await apiRequest.patch<ApiResponse<WithdrawalRequestItem>>(
                `/api/v1/admin/withdrawal-requests/${payload.withdrawalId}/reject`,
                { adminNote: payload.adminNote }
            )
            return data
        },
        onSuccess: () => invalidateAfterDecision(queryClient),
    })
}