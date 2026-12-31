import { createFileRoute, redirect, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: ({ context, location }) => {
    const isAuthenticated = context.authStore.getState().isAuthenticated()

    if (!isAuthenticated) {
      throw redirect({
        to: '/sign-in',
        search: {
          // The guarded page: window.location still holds the page being left.
          redirect: location.href,
        },
      })
    }
  },
  component: () => <Outlet />,
})
