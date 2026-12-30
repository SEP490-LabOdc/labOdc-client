import { createFileRoute } from "@tanstack/react-router";
import { Settings } from '@/features/settings/talent/components/SettingsPage'

export const Route = createFileRoute('/_authenticated/talent/settings')({
    component: Settings
})