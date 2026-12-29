import apiRequest from '@/shared/api/request'
import { useQuery } from '@tanstack/react-query'
import { checklistKeys } from './queryKeys'
import type { ApiResponse, Checklist, ChecklistSearchPayload, PageData } from './types'

/** ---------- Queries ---------- */
export const useGetCompanyChecklists = (
  page: number = 1,
  limit: number = 10,
  entityType: string = 'COMPANY_REGISTRATION'
) => {
  return useQuery({
    queryKey: checklistKeys.list(page, limit, entityType),
    queryFn: async () => {
      const payload: ChecklistSearchPayload = {
        filters: [
          {
            key: 'entityType',
            operator: 'LIKE',
            value: entityType,
            valueTo: {},
          },
        ],
        sorts: [{ key: 'createdAt', direction: 'ASC' }],
        page,
        size: limit,
      }

      const { data } = await apiRequest.post<ApiResponse<PageData<Checklist>>>(
        '/api/v1/checklist-templates/search',
        payload
      )
      return data
    },
    staleTime: 5 * 60 * 1000,
    retry: 1,
  })
}

export const useGetCompanyChecklist = (id: string) => {
  return useQuery({
    queryKey: checklistKeys.detail(id),
    queryFn: async () => {
      const { data } = await apiRequest.get<ApiResponse<Checklist>>(
        `/api/v1/checklist-templates/${id}`
      )
      return data
    },
    enabled: !!id,
    staleTime: 5 * 60 * 1000,
  })
}

export const CHECKLIST_FIXED_ID = '20ec46f7-c336-416c-a0ac-7820040531df'

export const useGetCompanyChecklistFixed = () => {
  return useGetCompanyChecklist(CHECKLIST_FIXED_ID)
}
