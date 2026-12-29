import { Toaster } from "@/shared/components/ui/sonner";
import { replayConnectionError } from '@/shared/api/request'
import { useEffect } from 'react'
import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import type { useAuthStore } from '@/shared/stores/authStore.ts'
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
        // The page still opens: useUser falls back to the token. There is no
        // token user after a rejected refresh: the request client is signing out.
        if (!context.authStore.getState().user) throw error;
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