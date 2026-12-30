import apiRequest from "@/shared/api/request"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { systemTemplateKeys } from "./queryKeys"
import type { SystemTemplate } from "./types"
import type { ApiResponse } from "@/shared/api/types"

export function useCreateSystemTemplate() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async (payload: {
            name: string,
            category: string,
            type: string,
            fileUrl: string,
            fileName: string,
            description: string
        }) => {
            const { data } = await apiRequest.post<ApiResponse<SystemTemplate>>(
                `/api/v1/system-templates`,
                payload
            )
            return data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: systemTemplateKeys.all,
            })
        }
    })
}

export function useDeleteSystemTemplate() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: async (templateId: string) => {
            const { data } = await apiRequest.delete<ApiResponse<null>>(
                `/api/v1/system-templates/${templateId}`,
            )
            return data
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: systemTemplateKeys.all,
            })
        }
    })
}

