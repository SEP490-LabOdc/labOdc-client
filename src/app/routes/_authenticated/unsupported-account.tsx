import { createFileRoute, redirect } from '@tanstack/react-router'
import { UnsupportedAccount } from '@/features/errors/UnsupportedAccount'
import { getRoleBasePath, UNSUPPORTED_ACCOUNT_PATH } from '@/shared/lib/role'

export const Route = createFileRoute('/_authenticated/unsupported-account')({
  beforeLoad: ({ context }) => {
    const role = context.authStore.getState().user?.role
    const homePath = role ? getRoleBasePath(role) : UNSUPPORTED_ACCOUNT_PATH

    if (homePath !== UNSUPPORTED_ACCOUNT_PATH) {
      throw redirect({ to: homePath })
    }
  },
  component: UnsupportedAccount,
})
