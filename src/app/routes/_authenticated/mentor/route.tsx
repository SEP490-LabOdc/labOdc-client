import { createFileRoute, redirect } from '@tanstack/react-router'
import { MentorLayout } from '@/app/layouts/mentor/MentorLayout'
import { ROLE } from '@/shared/config/constants.ts'
import { getRoleBasePath } from '@/shared/lib/role.ts'

export const Route = createFileRoute('/_authenticated/mentor')({
  beforeLoad: ({ context }) => {
    const user = context.authStore.getState().user

    if (!user || user.role !== ROLE.MENTOR) {
      const redirectPath = user?.role ? getRoleBasePath(user.role) : '/'

      throw redirect({
        to: redirectPath,
      })
    }
  },
  component: MentorLayout,
})
