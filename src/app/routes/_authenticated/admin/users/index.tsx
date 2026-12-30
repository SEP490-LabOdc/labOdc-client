import User from '@/features/users/admin/components/UsersPage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/admin/users/')({
  component: User,
})

