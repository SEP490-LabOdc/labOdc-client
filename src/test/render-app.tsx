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
import { Toaster } from '@/shared/components/ui/sonner'
import { DirectionProvider } from '@/shared/context/DirectionProvider'
import { FontProvider } from '@/shared/context/FontProvider'
import { ThemeProvider } from '@/shared/context/ThemeProvider'
import { onRequestError } from '@/shared/api/queryClient'
import { routeTree } from '@/routeTree.gen'
import { GeneralError } from '@/features/errors/general-error'
import { useAuthStore } from '@/shared/stores/authStore'
import { fakeAccessToken } from './fixtures'

const createTestQueryClient = () =>
    new QueryClient({
        // Same global mutation error handler as the app.
        mutationCache: new MutationCache({ onError: onRequestError }),
        defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
    })

/**
 * Mounts one page, signed in as the fake user, with a real router, query client,
 * auth store and toaster. The app's layout and route guards are not mounted.
 */
export function renderPage(
    Page: RouteComponent,
    path: string,
    // For a path with params, `entry` is the address to open.
    { entry = path, token = fakeAccessToken } = {},
) {
    useAuthStore.getState().setTokens(token, 'fake-refresh-token')

    const queryClient = createTestQueryClient()

    const rootRoute = createRootRoute()
    const pageRoute = createRoute({ getParentRoute: () => rootRoute, path, component: Page })
    const router = createRouter({
        routeTree: rootRoute.addChildren([pageRoute]),
        history: createMemoryHistory({ initialEntries: [entry] }),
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

/**
 * Opens a path in the app's own route tree, so the guards, the layout and the
 * route ids are the real ones. The socket and Google providers are not mounted.
 * The caller mocks what the root route and the layout request.
 */
export function renderApp(path: string, { signedIn = true, token = fakeAccessToken } = {}) {
    if (signedIn) useAuthStore.getState().setTokens(token, 'fake-refresh-token')
    else useAuthStore.getState().logout()

    const queryClient = createTestQueryClient()
    const router = createRouter({
        routeTree,
        context: { queryClient, authStore: useAuthStore },
        defaultErrorComponent: GeneralError,
        history: createMemoryHistory({ initialEntries: [path] }),
    })

    render(
        <QueryClientProvider client={queryClient}>
            <ThemeProvider>
                <FontProvider>
                    <DirectionProvider>
                        <Suspense fallback={null}>
                            <RouterProvider router={router} />
                        </Suspense>
                    </DirectionProvider>
                </FontProvider>
            </ThemeProvider>
        </QueryClientProvider>,
    )

    return { user: userEvent.setup(), router }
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
