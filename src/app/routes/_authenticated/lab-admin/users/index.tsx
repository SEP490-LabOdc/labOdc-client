import User from '@/features/users/lab-admin/components/UsersPage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/lab-admin/users/')({
  component: User,
})

