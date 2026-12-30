import Dashboard from "@/features/dashboard/admin/components/DashboardPage";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute('/_authenticated/admin/')({
    component: Dashboard
})