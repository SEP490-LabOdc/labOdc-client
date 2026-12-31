import apiRequest from '@/shared/api/request'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { checklistKeys } from './queryKeys'
import type { ApiResponse, Checklist, CreateChecklistPayload, UpdateChecklistPayload } from './types'

/** ---------- Mutations ---------- */
export const useCreateCompanyChecklist = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: CreateChecklistPayload) => {
      const { data } = await apiRequest.post<ApiResponse<Checklist>>(
        '/api/v1/checklist-templates',
        payload
      )
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: checklistKeys.lists() })
    },
  })
}

export const useUpdateCompanyChecklist = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...payload }: UpdateChecklistPayload) => {
      const { data } = await apiRequest.put<ApiResponse<Checklist>>(
        `/api/v1/checklist-templates/${id}`,
        payload
      )
      return data
    },
    onSuccess: (response, variables) => {
      // Shows the saved checklist even if the reload below fails.
      queryClient.setQueryData(checklistKeys.detail(variables.id), response)
      queryClient.invalidateQueries({ queryKey: checklistKeys.detail(variables.id) })
      queryClient.invalidateQueries({ queryKey: checklistKeys.lists() })
    },
  })
}

export const useDeleteCompanyChecklist = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiRequest.delete<ApiResponse<null>>(
        `/api/v1/checklist-templates/${id}`
      )
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: checklistKeys.lists() })
    },
  })
}
