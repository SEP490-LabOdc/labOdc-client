import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { withdrawalKeys } from "./queryKeys"
import apiRequest from "@/shared/api/request"
import type { WithdrawalFilter } from "./types"
import type { WithdrawalRequestItem } from "../utils/withdrawalSchema"
import type { ApiResponse, PaginatedResult } from "@/shared/api/types"

export const useGetWithdrawalRequests = (filters: WithdrawalFilter) => {
    return useQuery({
        queryKey: withdrawalKeys.getWithdrawalRequests(filters),
        queryFn: async () => {
            const { data } = await apiRequest.get<ApiResponse<PaginatedResult<WithdrawalRequestItem>>>(`/api/v1/admin/withdrawal-requests`, { params: filters })
            return data
        },
        // Keeps the table on screen while the next page loads
        placeholderData: keepPreviousData,
    })
}

export const useGetWithdrawalRequestById = (id: string) => {
    return useQuery({
        queryKey: withdrawalKeys.getWithdrawalRequestById(id),
        queryFn: async () => {
            const { data } = await apiRequest.get<ApiResponse<WithdrawalRequestItem>>(`/api/v1/admin/withdrawal-requests/${id}`)
            return data
        }
    })
}