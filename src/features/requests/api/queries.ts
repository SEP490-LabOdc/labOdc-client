import { type RequestList, type UpdateDetailRequest } from '@/features/requests/utils/requestSchema';
import { useQuery } from "@tanstack/react-query";
import apiRequest from "@/shared/api/request";
import type { ApiResponse, PaginatedResult } from "@/shared/api/types";
import { requestKeys } from './queryKeys';

export const useGetRequests = (
  payload = {
    filters: [],
    sorts: [],
  }
) => {
  return useQuery({
    queryKey: requestKeys.list(payload),
    queryFn: async (): Promise<RequestList> => {
      const res = await apiRequest.post<ApiResponse<PaginatedResult<RequestList[number]>>>(
        "/api/v1/update-requests/search",
        payload
      );
      return res.data.data.data;
    },
  });
};

export const useGetRequestDetail = (requestId: string) => {
  return useQuery({
    queryKey: requestKeys.byId(requestId),
    queryFn: async () => {
      const { data } = await apiRequest.get<ApiResponse<UpdateDetailRequest>>(`/api/v1/update-requests/${requestId}`)
      return data.data
    },
    enabled: !!requestId,
  })
};



