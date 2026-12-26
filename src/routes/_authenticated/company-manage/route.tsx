import { AuthenticatedLayout } from "@/components/layout/authenticated-layout";
import { createFileRoute, redirect } from '@tanstack/react-router'
import { ROLE } from '@/shared/config/constants.ts'
import { getRoleBasePath } from '@/shared/lib/role.ts'

export const Route = createFileRoute('/_authenticated/company-manage')({
  beforeLoad: ({ context }) => {
    const user = context.authStore.getState().user

    if (!user || user.role !== ROLE.COMPANY) {
      const redirectPath = user?.role ? getRoleBasePath(user.role) : '/'

      throw redirect({
        to: redirectPath,
      })
    }
  },
  component: AuthenticatedLayout
})