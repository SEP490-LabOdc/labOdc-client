import { Settings } from "@/features/settings/admin/components/SettingsPage";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute('/_authenticated/admin/settings')({
    component: Settings
})