import { createFileRoute } from '@tanstack/react-router'
import CreateUser from '@/features/users/admin/components/CreateUserPage'

export const Route = createFileRoute('/_authenticated/admin/users/create/')({
    component: CreateUser,
})

