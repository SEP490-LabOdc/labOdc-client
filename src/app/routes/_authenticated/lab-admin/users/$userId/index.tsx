import { createFileRoute } from '@tanstack/react-router'
import UserInfo from '@/features/users/lab-admin/components/EditUserPage'

export const Route = createFileRoute('/_authenticated/lab-admin/users/$userId/')({
    component: UserInfo,
})