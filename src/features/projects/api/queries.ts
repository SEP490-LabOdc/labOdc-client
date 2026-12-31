import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { projectKeys } from './queryKeys.ts'
import apiRequest from '@/shared/api/request';
import { useAuthStore } from '@/shared/stores/authStore.ts'
import { toLocalISOString } from '@/shared/lib/datetime.ts';
import type { Milestone } from '../milestones/api/types'
import type {
  AvailableMentor,
  ClosureRequestView,
  CompanyProjects,
  MilestoneDocument,
  MilestoneReport,
  Project,
  ProjectApplicant,
  ProjectApplicationStatus,
  ProjectDetail,
  ProjectDocument,
  ProjectMemberDetail,
  ProjectMentor,
  ReportRecipient,
  TalentApplication,
} from './types'
import type { ApiResponse, PaginatedResult } from '@/shared/api/types'

/** A project payload with its dates already formatted as strings. */
type ProjectRequestBody<T> = Omit<T, 'startDate' | 'endDate'> & {
  startDate?: string
  endDate?: string
}

export const useGetProjectHiring = (page: number = 1, pageSize: number = 3) =>
  useQuery({
    queryKey: [...projectKeys.getProjectHiring, page, pageSize],
    queryFn: async () => {
      const { data } = await apiRequest.get<ApiResponse<PaginatedResult<Project>>>('/api/v1/projects/hiring', {
        params: { page, pageSize }
      });
      return data;
    },
  });


/** The API cannot search, so the public list loads every page and filters here (#352). */
export const useGetAllProjectsHiring = () =>
  useQuery({
    queryKey: [...projectKeys.getProjectHiring, 'all'],
    queryFn: async () => {
      const all: Project[] = []
      let hasNext = true
      for (let page = 1; hasNext; page += 1) {
        const { data } = await apiRequest.get<ApiResponse<PaginatedResult<Project>>>('/api/v1/projects/hiring', {
          params: { page, pageSize: 100 }
        })
        all.push(...data.data.data)
        hasNext = data.data.hasNext
      }
      return all
    },
  })

export function useGetMyCompanyProjects() {
  return useQuery({
    queryKey: projectKeys.myCompany(),
    queryFn: async () => {
      const res = await apiRequest.get<ApiResponse<CompanyProjects>>('/api/v1/projects/my-company-projects');
      return res.data;
    }
  });
}

export function useCreateProject() {
  return useMutation({
    mutationFn: async (payload: {
      title: string
      description: string
      skillIds: string[]
      budget: number
      startDate?: Date | string
      endDate?: Date | string
    }) => {
      // Format dates to ISO string if they are Date objects
      const requestBody: ProjectRequestBody<typeof payload> = {
        title: payload.title,
        description: payload.description,
        skillIds: payload.skillIds,
        budget: payload.budget,
      }

      if (payload.startDate) {
        requestBody.startDate = payload.startDate instanceof Date
          ? toLocalISOString(payload.startDate)
          : payload.startDate
      }
      if (payload.endDate) {
        requestBody.endDate = payload.endDate instanceof Date
          ? toLocalISOString(payload.endDate)
          : payload.endDate
      }

      const res = await apiRequest.post<ApiResponse<ProjectDetail>>('/api/v1/projects', requestBody)
      return res.data
    },
  })
}

export const getProjectByIdQueryOptions = (projectId: string) => ({
  queryKey: projectKeys.byId(projectId),
  queryFn: async () => {
    const res = await apiRequest.get<ApiResponse<ProjectDetail>>(`/api/v1/projects/${projectId}`)
    return res.data
  },
  enabled: !!projectId,
})

export function useGetProjectById(projectId: string) {
  return useQuery({
    queryKey: projectKeys.byId(projectId),
    queryFn: async () => {
      const res = await apiRequest.get<ApiResponse<ProjectDetail>>(`/api/v1/projects/${projectId}`)
      return res.data
    },
    enabled: !!projectId,
  })
}

export function useGetProjects() {
  return useQuery({
    queryKey: projectKeys.list(),
    queryFn: async () => {
      const res = await apiRequest.get<ApiResponse<ProjectDetail[]>>('/api/v1/projects')
      return res.data
    },
  })
}

export function useLabAdminApproveProject() {
  const queryClient = useQueryClient();;
  return useMutation({
    mutationFn: async (payload: {
      projectId: string
      userIds: string[]
    }) => {
      const res = await apiRequest.post<ApiResponse<null>>('/api/v1/project-members', payload)
      return res.data
    },
    onSuccess: (_, payload) => {
      queryClient.invalidateQueries({
        queryKey: projectKeys.byId(payload.projectId),
      });
    },
  })
}

export function useGetProjectsParticipants(projectId: string) {
  return useQuery({
    queryKey: projectKeys.getProjectParticipants(projectId),
    queryFn: async () => {
      const { data } = await apiRequest.get<ApiResponse<ProjectMentor[]>>(`/api/v1/projects/${projectId}/participants`);
      return data;
    }
  })
}

export function useGetProjectMilestones(projectId: string) {
  return useQuery({
    queryKey: projectKeys.getProjectMilestones(projectId),
    queryFn: async () => {
      const { data } = await apiRequest.get<ApiResponse<Milestone[]>>(`/api/v1/projects/${projectId}/milestones`);
      return data;
    },
    enabled: !!projectId,
  })
}

export function useGetProjectApplicants(projectId: string) {
  return useQuery({
    queryKey: projectKeys.getProjectApplicants(projectId),
    queryFn: async () => {
      const { data } = await apiRequest.get<ApiResponse<ProjectApplicant[]>>(`/api/v1/projects/${projectId}/applicants`);
      return data;
    }
  })
}

export function useGetMyProjects(status: string) {
  return useQuery({
    queryKey: projectKeys.getMyProjects(status),
    queryFn: async () => {
      const { data } = await apiRequest.get<ApiResponse<ProjectDetail[]>>(`/api/v1/projects/my-projects?status=${status}`);
      return data;
    }
  })
}

export function useGetProjectDocuments(projectId: string) {
  return useQuery({
    queryKey: projectKeys.getProjectDocuments(projectId),
    queryFn: async () => {
      const { data } = await apiRequest.get<ApiResponse<ProjectDocument[]>>(`/api/v1/projects/${projectId}/documents`);
      return data;
    },
    enabled: !!projectId,
  })
}

export function useGetProjectApplicationStatus(projectId: string | undefined) {
  const { isAuthenticated } = useAuthStore();

  return useQuery({
    queryKey: projectKeys.getProjectApplicationStatus(projectId),
    queryFn: async () => {
      const { data } = await apiRequest.get<ApiResponse<ProjectApplicationStatus>>(`/api/v1/projects/${projectId}/application-status`);
      return data;
    },
    enabled: !!projectId && isAuthenticated(),
  })
}


export function useGetProjectMembers(projectId: string, milestoneId?: string) {
  return useQuery({
    queryKey: projectKeys.getProjectMembers(projectId, milestoneId),
    queryFn: async () => {
      const params = milestoneId ? { milestoneId } : {};
      const { data } = await apiRequest.get<ApiResponse<ProjectMemberDetail[]>>(
        `/api/v1/projects/${projectId}/project-members`,
        { params }
      );
      return data;
    },
    enabled: !!projectId,
  })
}

export function useGetProjectMilestoneDocuments(milestoneId: string) {
  return useQuery({
    queryKey: projectKeys.getProjectMilestoneDocuments(milestoneId),
    queryFn: async () => {
      const { data } = await apiRequest.get<ApiResponse<MilestoneDocument[]>>(`/api/v1/project-milestones/${milestoneId}/documents`);
      return data;
    },
    enabled: !!milestoneId,
  })
}

export function useGetProjectMilestoneReports(milestoneId: string) {
  return useQuery({
    queryKey: projectKeys.getProjectMilestoneReports(milestoneId),
    queryFn: async () => {
      const { data } = await apiRequest.get<ApiResponse<PaginatedResult<MilestoneReport>>>(`/api/v1/reports/milestone/${milestoneId}`);
      return data;
    },
    enabled: !!milestoneId,
  })
}

export function useUpdateProjectStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      projectId: string
      status: string
      notes?: string
    }) => {
      const { data } = await apiRequest.patch<ApiResponse<null>>(
        `/api/v1/projects/${payload.projectId}/status`,
        {
          status: payload.status,
          notes: payload.notes
        }
      )
      return data
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: projectKeys.byId(variables.projectId),
      });
    }
  })
}

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: {
      projectId: string;
      title: string;
      description: string;
      budget: number;
      skillIds: string[];
      startDate?: Date | string;
      endDate?: Date | string;
    }) => {
      const { projectId, startDate, endDate, ...body } = payload;

      // Format dates to ISO string if they are Date objects
      const requestBody: ProjectRequestBody<typeof body> = { ...body };
      if (startDate) {
        requestBody.startDate = startDate instanceof Date
          ? startDate.toISOString()
          : startDate;
      }
      if (endDate) {
        requestBody.endDate = endDate instanceof Date
          ? endDate.toISOString()
          : endDate;
      }

      const { data } = await apiRequest.put<ApiResponse<ProjectDetail>>(
        `/api/v1/projects/${projectId}`,
        requestBody
      );

      return data;
    },

    onSuccess: (_, payload) => {
      queryClient.invalidateQueries({
        queryKey: projectKeys.byId(payload.projectId),
      });
    },
  });
}

export function useGetMyApplications() {
  return useQuery({
    queryKey: projectKeys.getMyApplications(),
    queryFn: async () => {
      const { data } = await apiRequest.get<ApiResponse<PaginatedResult<TalentApplication>>>('/api/v1/projects/my-applications');
      return data;
    }
  })
}

export function useGetReportRecipients(projectId: string, milestoneId: string) {
  return useQuery({
    queryKey: projectKeys.getReportRecipients(projectId, milestoneId),
    queryFn: async () => {
      const { data } = await apiRequest.get<ApiResponse<ReportRecipient[]>>(`/api/v1/reports/recipients?projectId=${projectId}&milestoneId=${milestoneId}`);
      return data;
    }
  })
}

export function useGetProjectsByCompanyId(companyId: string) {
  return useQuery({
    queryKey: projectKeys.getProjectsByCompanyId(companyId),
    queryFn: async () => {
      const { data } = await apiRequest.get<ApiResponse<CompanyProjects>>(`/api/v1/projects/companies/${companyId}`);
      return data;
    }
  })
}

export function useGetProjectClosureRequest(payload: {
  projectId: string
  role: string
}) {
  return useQuery({
    queryKey: projectKeys.getProjectClosureRequest(payload.projectId),
    queryFn: async () => {
      const { data } = await apiRequest.get<ApiResponse<ClosureRequestView[]>>(`/api/v1/projects/${payload.projectId}/closure-requests?role=${payload.role}`);
      return data;
    }
  })
}

export function useGetProjectMentorAvailable(projectId: string) {
    return useQuery({
        queryKey: projectKeys.getProjectMentorAvailable(projectId),
        queryFn: async () => {
          const { data } = await apiRequest.get<ApiResponse<AvailableMentor[]>>(`/api/v1/project-members/available-mentors/${projectId}`);
          return data;
        }
    })
}





