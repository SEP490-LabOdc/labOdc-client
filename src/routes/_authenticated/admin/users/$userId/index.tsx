import { createFileRoute } from '@tanstack/react-router'
import UserInfo from '@/features/users/admin/components/EditUserPage'

export const Route = createFileRoute('/_authenticated/admin/users/$userId/')({
    component: UserInfo,
})