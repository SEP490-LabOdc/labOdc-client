import Dashboard from "@/features/dashboard/lab-admin/components/DashboardPage";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute('/_authenticated/lab-admin/')({
    component: Dashboard
})