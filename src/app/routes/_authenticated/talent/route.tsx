import { createFileRoute, redirect } from '@tanstack/react-router'
import { TalentLayout } from '@/app/layouts/talent/TalentLayout'
import { ROLE } from '@/shared/config/constants.ts'
import { getRoleBasePath } from '@/shared/lib/role.ts'

export const Route = createFileRoute('/_authenticated/talent')({
  beforeLoad: ({ context }) => {
    const user = context.authStore.getState().user

    if (!user || user.role !== ROLE.USER) {
      const redirectPath = user?.role ? getRoleBasePath(user.role) : '/'

      throw redirect({
        to: redirectPath,
      })
    }
  },
  component: TalentLayout,
})
