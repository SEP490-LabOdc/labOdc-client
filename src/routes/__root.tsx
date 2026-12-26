import { Toaster } from "@/components/ui/sonner";
import { replayConnectionError } from '@/config/request'
import { useEffect } from 'react'
import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import type { useAuthStore } from '@/stores/auth-store.ts'
import { userKeys } from '@/hooks/api/users'
import { fetchUserById } from '@/hooks/api/users/queries.ts'

// Rendered after the Toaster, so its effect runs once the Toaster listens.
function ReplayConnectionError() {
    useEffect(replayConnectionError, [])
    return null
}

export const Route = createRootRouteWithContext<{
    queryClient: QueryClient
    authStore: typeof useAuthStore
}>()({
  beforeLoad: async ({ context }) => {
    const userId = localStorage.getItem("user_id");

    if (userId) {
      try {
        const { data } = await context.queryClient.fetchQuery({
          queryKey: userKeys.getUserById(userId),
          queryFn: () => fetchUserById(userId),
        });

        context.authStore.setState({
          user: {
            userId: data.id,
            role: data.role,
            sub: context.authStore.getState().user?.sub || "",
            iat: context.authStore.getState().user?.iat || 0,
            exp: context.authStore.getState().user?.exp || 0,
          }
        });
      } catch (error) {
        // Keep the user from the token so the page still opens. There is none
        // after a rejected refresh: the request client is then signing out.
        const { user } = context.authStore.getState();
        if (!user) throw error;

        // useUser reads this query and would throw the failure again. The next
        // navigation fetches the user again and replaces this.
        context.queryClient.setQueryData(
          userKeys.getUserById(userId),
          (cached: unknown) => cached ?? { data: { id: user.userId, role: user.role } },
        );
      }
    }
  },
  component: () => {
        return (
            <>
                <Outlet />
                <Toaster
                    duration={5000}
                    richColors
                />
                <ReplayConnectionError />
                {import.meta.env.MODE === 'development' && (
                    <>
                        <ReactQueryDevtools buttonPosition="bottom-left" />
                        <TanStackRouterDevtools position="bottom-right" />
                    </>
                )}
            </>
        )
    },
})