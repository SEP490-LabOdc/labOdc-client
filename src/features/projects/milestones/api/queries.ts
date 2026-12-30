import { useQuery } from '@tanstack/react-query'
import { milestoneKeys } from './queryKeys'
import apiRequest from '@/shared/api/request';
import type {
    ExtensionRequest,
    ExtensionRequestParams,
    Milestone,
    MilestoneDetail,
    MilestoneFeedback,
    MilestoneMembersResponse,
    PaidMilestone,
} from './types';
import type { ApiResponse, PaginatedResult } from '@/shared/api/types';

export function useGetMilestonesByProjectId(projectId: string) {
    return useQuery({
        queryKey: milestoneKeys.list(projectId),
        queryFn: async () => {
            const res = await apiRequest.get<ApiResponse<Milestone[]>>(
                `/api/v1/projects/${projectId}/milestones`
            )
            return res.data.data
        },
        enabled: !!projectId,
    })
}

export function useGetMilestoneById(milestoneId: string) {
    return useQuery({
        queryKey: milestoneKeys.detail(milestoneId),
        queryFn: async () => {
            const res = await apiRequest.get<ApiResponse<MilestoneDetail>>(`/api/v1/project-milestones/${milestoneId}`)
            return res.data
        },
        enabled: !!milestoneId,
    })
}

export function useGetMilestonesById(milestoneId: string) {
    return useQuery({
        queryKey: milestoneKeys.detail(milestoneId),
        queryFn: async () => {
            const res = await apiRequest.get<ApiResponse<MilestoneDetail>>(
                `/api/v1/project-milestones/${milestoneId}`
            );
            return res.data.data;
        },
        enabled: !!milestoneId,
    });
}


export function useGetMilestonesMembers(milestoneId: string) {
    return useQuery<MilestoneMembersResponse>({
        queryKey: milestoneKeys.milestoneMembers(milestoneId),
        queryFn: async () => {
            const { data } = await apiRequest.get<MilestoneMembersResponse>(
                `/api/v1/project-milestones/${milestoneId}/milestone-members`
            );
            return data;
        },
        enabled: !!milestoneId,
    });
}

export function useGetMilestonesMembersByRole(milestoneId: string, role: string) {
    return useQuery<MilestoneMembersResponse>({
        queryKey: milestoneKeys.milestoneMembersByRole(milestoneId, role),
        queryFn: async () => {
            const { data } = await apiRequest.get<MilestoneMembersResponse>(
                `/api/v1/project-milestones/${milestoneId}/milestone-members/by-role?role=${role}`
            );
            return data;
        },
        enabled: !!milestoneId && !!role,
    });
}

export function useGetMilestonesFeedbacks(milestoneId: string) {
    return useQuery<MilestoneFeedback[]>({
        queryKey: milestoneKeys.milestoneFeedbacks(milestoneId),
        queryFn: async () => {
            const { data } = await apiRequest.get<ApiResponse<{ data: MilestoneFeedback[] }>>(
                `/api/v1/project-milestones/${milestoneId}/feedbacks`
            );
            return data.data.data;
        },
        enabled: !!milestoneId,
    });
}

export function useGetMyMilestoneExtensionRequests(milestoneId: string) {
    return useQuery({
        queryKey: milestoneKeys.milestoneExtensionRequests(milestoneId),
        queryFn: async () => {
            const { data } = await apiRequest.get<ApiResponse<PaginatedResult<ExtensionRequest>>>(
                `/api/v1/project-milestones/${milestoneId}/extension-requests/my`
            );
            return data;
        },
        enabled: !!milestoneId,
    });
}

export function useGetExtensionRequestsOfCompany(params: ExtensionRequestParams) {
    return useQuery({
        queryKey: milestoneKeys.extensionRequests(params),
        queryFn: async () => {
            const { data } = await apiRequest.get<ApiResponse<PaginatedResult<ExtensionRequest>>>(
                `/api/v1/project-milestones/${params.milestoneId}/extension-requests?projectId=${params.projectId}&companyId=${params.companyId}&page=${params?.page}&size=${params?.size}&sortDir=${params?.sortDir}`,
            );
            return data;
        },
        enabled: !!params.milestoneId && !!params.projectId && !!params.companyId,
    });
}

export function useGetMilestonesPaid(projectId: string) {
    return useQuery({
        queryKey: milestoneKeys.getMilestonesPaid(projectId),
        queryFn: async () => {
            const { data } = await apiRequest.get<ApiResponse<PaidMilestone[]>>(`/api/v1/project-milestones/${projectId}/paid`);
            return data;
        },
        enabled: !!projectId,
    });
}