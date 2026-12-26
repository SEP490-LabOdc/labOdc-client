import { Suspense } from 'react'
import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import {
    createMemoryHistory,
    createRootRoute,
    createRoute,
    createRouter,
    type RouteComponent,
    RouterProvider,
} from '@tanstack/react-router'
import { act, render } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { Toaster } from '@/components/ui/sonner'
import { onRequestError } from '@/hooks/api/reactQuery'
import { useAuthStore } from '@/stores/auth-store'
import { fakeAccessToken } from './fixtures'

/**
 * Mounts one page, signed in as the fake user, with a real router, query client,
 * auth store and toaster. The app's layout and route guards are not mounted.
 */
export function renderPage(Page: RouteComponent, path: string) {
    useAuthStore.getState().setTokens(fakeAccessToken, 'fake-refresh-token')

    const queryClient = new QueryClient({
        // Same global mutation error handler as the app.
        mutationCache: new MutationCache({ onError: onRequestError }),
        defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
    })

    const rootRoute = createRootRoute()
    const pageRoute = createRoute({ getParentRoute: () => rootRoute, path, component: Page })
    const router = createRouter({
        routeTree: rootRoute.addChildren([pageRoute]),
        history: createMemoryHistory({ initialEntries: [path] }),
    })

    render(
        <QueryClientProvider client={queryClient}>
            <Suspense fallback={null}>
                <RouterProvider router={router} />
            </Suspense>
            <Toaster />
        </QueryClientProvider>,
    )

    return { user: userEvent.setup() }
}

const nextFrame = () =>
    act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())))

/**
 * Types one key at a time and lets a frame pass after each, as with a person typing:
 * the money input moves the cursor in requestAnimationFrame.
 */
export async function typeByKey(user: UserEvent, element: Element, text: string) {
    await user.click(element)
    for (const key of text) {
        await user.keyboard(key)
        await nextFrame()
    }
}
