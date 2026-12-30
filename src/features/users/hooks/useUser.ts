import { userKeys } from "../api/queryKeys"
import type { UserResponse } from "../api/types"
import { fetchUserById } from "../api/queries"
import { useAuthStore } from "@/shared/stores/authStore"
import { useQuery } from "@tanstack/react-query"

export type UserRole = 'SYSTEM_ADMIN' | 'LAB_ADMIN' | 'MENTOR' | 'COMPANY' | 'USER';

export const useUser = () => {
  const userId = localStorage.getItem("user_id")

  const { data: queryResult } = useQuery({
    queryKey: userKeys.getUserById(userId || "default-id"),
    queryFn: () => fetchUserById(userId!),
    staleTime: Infinity,
    enabled: !!userId,
  })

  // Until the profile is fetched: only the id and role from the token. This must
  // not go into the query cache, where a form would take it for the profile.
  const tokenUser = useAuthStore.getState().user

  const user: Partial<UserResponse> = queryResult?.data ?? { id: tokenUser?.userId, role: tokenUser?.role }

  return { user };
}
