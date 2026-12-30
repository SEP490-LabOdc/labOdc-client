import { createFileRoute } from '@tanstack/react-router'
import Dashboard from "@/features/dashboard/talent/components/DashboardPage";

export const Route = createFileRoute('/_authenticated/talent/')({
  component: Dashboard,
})
