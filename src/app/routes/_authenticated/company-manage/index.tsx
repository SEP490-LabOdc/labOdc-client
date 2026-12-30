import { createFileRoute } from "@tanstack/react-router";
import Dashboard from '@/features/dashboard/company-manage/components/DashboardPage'

export const Route = createFileRoute('/_authenticated/company-manage/')({
    component: Dashboard
})