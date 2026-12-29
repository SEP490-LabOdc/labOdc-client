import { createFileRoute } from "@tanstack/react-router";
import { Settings } from '@/features/settings/lab-admin/components/SettingsPage'

export const Route = createFileRoute('/_authenticated/lab-admin/settings')({
    component: Settings
})