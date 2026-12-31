import { useMutation } from "@tanstack/react-query"
import apiRequest from '@/shared/api/request'
import type { UpdatePayload } from "@/shared/types/update";
import type { ApiResponse } from "@/shared/api/types";
import { toast } from "sonner";
import axios from "axios";

export const useUpdateCompanyInfo = (
  onSuccessCallback?: () => void
) => {
  return useMutation({
    mutationFn: (payload: UpdatePayload) =>
      apiRequest.post<ApiResponse<null>>("/api/v1/update-requests", payload).then(res => res.data),

    onSuccess: () => {
      toast.success("Đã gửi yêu cầu, chờ duyệt");
      onSuccessCallback?.();
    },

    onError: (error) => {
      const message =
        (axios.isAxiosError<{ message?: string } | undefined>(error) &&
          error.response?.data?.message) ||
        "Cập nhật thông tin công ty thất bại";
      toast.error(message);
    },
  });
};