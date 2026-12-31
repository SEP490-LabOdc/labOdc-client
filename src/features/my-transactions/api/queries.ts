import { useQuery } from "@tanstack/react-query"
import apiRequest from "@/shared/api/request"
import { transactionKeys } from "./queryKeys"
import type { Sort } from "@/shared/api/types"
import type { ApiResponse, Transaction } from "./types"
import type { PaginatedResult } from "@/shared/api/types"

/**
 * Hook to get all transactions
 */
export const useGetTransactions = () => {
    return useQuery({
        queryKey: transactionKeys.getTransactions,
        queryFn: async () => {
            const { data } = await apiRequest.get<ApiResponse<PaginatedResult<Transaction>>>(`/api/v1/transactions`)
            return data
        }
    })
}

/**
 * Hook to get a transaction by id
 */
export const useGetTransactionById = (transactionId: string) => {
    return useQuery({
        queryKey: transactionKeys.getTransactionById(transactionId),
        queryFn: async () => {
            const { data } = await apiRequest.get<ApiResponse<Transaction>>(`/api/v1/transactions/${transactionId}`)
            return data
        }
    })
}

/**
 * Hook to get transactions by project id
 */
export interface GetTransactionsByProjectIdParams {
    page?: number;
    size?: number;
    sortBy?: string;
    sortDir?: 'ASC' | 'DESC';
}

export const useGetTransactionsByProjectId = (projectId: string, params?: GetTransactionsByProjectIdParams) => {
    return useQuery({
        queryKey: transactionKeys.getTransactionsByProjectId(projectId, params),
        queryFn: async () => {
            const queryParams = new URLSearchParams();
            if (params?.page !== undefined) queryParams.append('page', params.page.toString());
            if (params?.size !== undefined) queryParams.append('size', params.size.toString());
            if (params?.sortBy) queryParams.append('sortBy', params.sortBy);
            if (params?.sortDir) queryParams.append('sortDir', params.sortDir);

            const queryString = queryParams.toString();
            const url = `/api/v1/transactions/project/${projectId}${queryString ? `?${queryString}` : ''}`;
            const { data } = await apiRequest.get<ApiResponse<PaginatedResult<Transaction>>>(url);
            return data;
        },
        enabled: !!projectId, // Chỉ fetch khi có projectId
    });
}

/**
 * Hook to get my transactions with optional query params
 */
export interface GetMyTransactionsParams {
    page?: number
    size?: number
    sortBy?: string
    sortDir?: Sort
}

export const useGetMyTransactions = (params?: GetMyTransactionsParams) => {
    return useQuery({
        queryKey: transactionKeys.getMyTransactions(params),
        queryFn: async () => {
            const queryParams = new URLSearchParams()
            if (params?.page) queryParams.append('page', params.page.toString())
            if (params?.size) queryParams.append('size', params.size.toString())
            if (params?.sortBy) queryParams.append('sortBy', params.sortBy)
            if (params?.sortDir) queryParams.append('sortDir', params.sortDir)

            const queryString = queryParams.toString()
            const url = `/api/v1/transactions/my-transactions${queryString ? `?${queryString}` : ''}`
            const { data } = await apiRequest.get<ApiResponse<PaginatedResult<Transaction>>>(url)
            return data
        },
    })
}