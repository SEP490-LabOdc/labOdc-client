import { useMutation } from '@tanstack/react-query'
import apiRequest from '@/shared/api/request.ts'
import type { ApiResponse } from '@/shared/api/types'

export interface UploadedFile {
  id: string
  fileName: string
  fileUrl: string
  s3Key: string
  uploadedAt: string
  entityId: string | null
}

export const useUploadFile = () => {
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await apiRequest.post<ApiResponse<UploadedFile>>('/api/v1/files/upload', formData)

      return data
    }
  })
}