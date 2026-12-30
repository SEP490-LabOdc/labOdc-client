import Dashboard from "@/features/dashboard/mentor/components/DashboardPage";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute('/_authenticated/mentor/')({
  component: Dashboard
})