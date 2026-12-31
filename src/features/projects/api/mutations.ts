import apiRequest from '@/shared/api/request.ts'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { milestoneKeys } from '@/features/projects/milestones/api'
import { projectKeys } from './queryKeys'
import type { Milestone } from '../milestones/api/types'
import type { MilestoneReport, ProjectDocument, SubmittedApplication } from './types'
import type { ApiResponse } from '@/shared/api/types'

// export function useCreateProject() {
//   return useMutation({
//     mutationFn: async (payload: {
//       title: string
//       description: string
//       skillIds: string[]
//     }) => {
//       const res = await apiRequest.post('/api/v1/projects', payload)
//       return res.data
//     },
//   })
// }

export function useUpdateStatusHiring() {
  return useMutation({
    mutationFn: async (payload: {
      projectId: string
      isHiring: boolean
    }) => {
      const { data } = await apiRequest.patch<ApiResponse<null>>(
        `/api/v1/projects/${payload.projectId}/open-for-applications`,
        { isOpenForApplications: payload.isHiring },
      )
      return data
    }
  })
}

export function useCreateProjectApplication() {
  return useMutation({
    mutationFn: async (payload: {
      userId: string
      projectId: string
      cvUrl: string
    }) => {
      const { data } = await apiRequest.post<ApiResponse<SubmittedApplication>>(
        `/api/v1/project-applications/apply`,
        payload,
      )
      return data
    }
  })
}

export function useApproveProjectApplication() {
  return useMutation({
    mutationFn: async (projectApplicationId: string) => {
      const { data } = await apiRequest.post<ApiResponse<null>>(
        `/api/v1/project-applications/${projectApplicationId}/approve`
      )
      return data
    },
  })
}

export function useRejectProjectApplication() {
  return useMutation({
    mutationFn: async (payload: { projectApplicationId: string, reviewNotes: string }) => {
      const { data } = await apiRequest.post<ApiResponse<null>>(
        `/api/v1/project-applications/${payload.projectApplicationId}/reject`,
        { reviewNotes: payload.reviewNotes }
      )
      return data
    }
  })
}

export function useCreateMilestone() {
  return useMutation({
    mutationFn: async (payload: {
      projectId: string
      title: string
      description: string
      percentage: number
      startDate: string
      endDate: string
      attachmentUrls?: Array<{
        name: string
        fileName: string
        url: string
      }>
    }) => {
      const { data } = await apiRequest.post<ApiResponse<Milestone>>(
        `/api/v1/project-milestones`,
        payload
      )
      return data
    }
  })
}


export function useAddTalentToMilestone() {
  return useMutation({
    mutationFn: async (payload: {
      milestoneId: string
      projectMemberIds: string[]
    }) => {
      const { data } = await apiRequest.post<ApiResponse<null>>(
        `/api/v1/milestone-members/talent`,
        payload
      )
      return data
    }
  })
}

export function useAddProjectDocuments() {
  return useMutation({
    mutationFn: async (payload: {
      projectId: string
      documentName: string
      documentUrl: string
      documentType: string
    }) => {
      const { data } = await apiRequest.post<ApiResponse<ProjectDocument>>(
        `/api/v1/project-documents`,
        payload
      )
      return data
    }
  })
}

export function useApproveMilestone() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (milestoneId: string) => {
      const { data } = await apiRequest.patch<ApiResponse<null>>(
        `/api/v1/project-milestones/${milestoneId}/approve`
      )
      return data
    },
    onSuccess: async (_, milestoneId) => {
      await queryClient.invalidateQueries({
        queryKey: milestoneKeys.detail(milestoneId)
      })
    }
  })
}

export function useRejectMilestone() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: {
      milestoneId: string
      feedbackContent: string
      attachmentUrls: string[]
    }) => {
      const { data } = await apiRequest.patch<ApiResponse<null>>(
        `/api/v1/project-milestones/${payload.milestoneId}/reject`,
        {
          feedbackContent: payload.feedbackContent,
          attachmentUrls: payload.attachmentUrls
        }
      )
      return data
    },
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({
        queryKey: milestoneKeys.detail(variables.milestoneId)
      })
    }
  })
}

export function useStartMilestone() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (milestoneId: string) => {
      const { data } = await apiRequest.patch<ApiResponse<Milestone>>(
        `/api/v1/project-milestones/${milestoneId}/start`
      )
      return data
    },
    onSuccess: async (_, milestoneId) => {
      await queryClient.invalidateQueries({
        queryKey: milestoneKeys.detail(milestoneId)
      })
    }
  })
}

export function useCreateReport() {
  // const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: {
      projectId: string
      reportType: string
      content: string
      attachmentsUrl: string[]
      milestoneId: string
      recipientId: string
    }) => {
      const { data } = await apiRequest.post<ApiResponse<MilestoneReport>>(
        `/api/v1/reports`,
        payload
      )
      return data
    },
    // onSuccess: async () => {
    //   await queryClient.invalidateQueries({
    //     queryKey: ['reports']
    //   })
    // }
  })
}

export function useReviewReport() {
  // const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: {
      reportId: string
      status: string
      feedback?: string
      milestoneId: string
    }) => {
      const { data } = await apiRequest.patch<ApiResponse<null>>(
        `/api/v1/reports/${payload.reportId}/review`,
        {
          status: payload.status,
          ...(payload.feedback && { feedback: payload.feedback }),
          milestoneId: payload.milestoneId
        }
      )
      return data
    },
    // onSuccess: async () => {
    //   await queryClient.invalidateQueries({
    //     queryKey: ['reports']
    //   })
    // }
  })
}

/**
 * Make a talent become leader in a project
 */
export function useUpdateTalentLeader() {
  return useMutation({
    mutationFn: async (payload: {
      projectId: string
      talentId: string
      isLeader: boolean
    }) => {
      const { data } = await apiRequest.patch<ApiResponse<null>>(
        `/api/v1/projects/${payload.projectId}/talents/${payload.talentId}/leader`,
        { isLeader: payload.isLeader }
      )
      return data
    }
  })
}

/**
 * Make a mentor become leader in a project
 */
export function useUpdateMentorLeader() {
  return useMutation({
    mutationFn: async (payload: {
      projectId: string
      mentorId: string
      isLeader: boolean
    }) => {
      const { data } = await apiRequest.patch<ApiResponse<null>>(
        `/api/v1/projects/${payload.projectId}/mentors/${payload.mentorId}/leader`,
        { isLeader: payload.isLeader }
      )
      return data
    }
  })
}

export function useCreateMilestoneDocument() {
  return useMutation({
    mutationFn: async (payload: {
      milestoneId: string
      attachmentsUrl: Array<{
        name: string
        fileName: string
        url: string
      }>
    }) => {
      const { data } = await apiRequest.post<ApiResponse<Milestone>>(
        `/api/v1/project-milestones/${payload.milestoneId}/milestone-attachments`,
        { attachments: payload.attachmentsUrl }
      )
      return data
    }
  })
}

export function useCompleteProject() {
  return useMutation({
    mutationFn: async (projectId: string) => {
      const { data } = await apiRequest.patch<ApiResponse<null>>(
        `/api/v1/projects/${projectId}/complete`
      )
      return data
    }
  })
}

export function useCloseProject() {
  return useMutation({
    mutationFn: async (projectId: string) => {
      const { data } = await apiRequest.patch<ApiResponse<null>>(
        `/api/v1/projects/${projectId}/complete`
      )
      return data
    }
  })
}

export function useDeleteProjectDocument() {
  return useMutation({
    mutationFn: async (documentId: string) => {
      const { data } = await apiRequest.delete<ApiResponse<null>>(
        `/api/v1/project-documents/${documentId}`
      )
      return data
    }
  })
}

export function useClosureRequests() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      projectId: string
      reason: string
      summary: string
    }) => {
      const { data } = await apiRequest.post<ApiResponse<null>>(
        `/api/v1/projects/${payload.projectId}/closure-requests`,
        {
          reason: payload.reason,
          summary: payload.summary
        }
      )
      return data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: projectKeys.getProjectClosureRequest(variables.projectId)
      })
    }
  })
}

export function useLabAdminReviewClosureRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      projectId: string
      requestId: string
      approved: boolean
      comment: string
    }) => {
      const { data } = await apiRequest.put<ApiResponse<null>>(
        `/api/v1/projects/${payload.projectId}/closure-requests/${payload.requestId}/lab-admin-review`,
        {
          approved: payload.approved,
          comment: payload.comment
        }
      )
      return data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: projectKeys.getProjectClosureRequest(variables.projectId)
      })
    }
  })
}

export function useCancelClosureRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      projectId: string
      requestId: string
    }) => {
      const { data } = await apiRequest.put<ApiResponse<null>>(
        // The backend maps this one with a second `projects` segment.
        `/api/v1/projects/projects/${payload.projectId}/closure-requests/${payload.requestId}/cancel`
      )
      return data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: projectKeys.getProjectClosureRequest(variables.projectId)
      })
    }
  })
}


export function useCompanyReviewClosureRequest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (payload: {
      projectId: string
      requestId: string
      approved: boolean
      comment: string
    }) => {
      const { data } = await apiRequest.put<ApiResponse<null>>(
        `/api/v1/projects/${payload.projectId}/closure-requests/${payload.requestId}/company-review`,
        {
          approved: payload.approved,
          comment: payload.comment
        }
      )
      return data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: projectKeys.getProjectClosureRequest(variables.projectId)
      })
    }
  })
}
