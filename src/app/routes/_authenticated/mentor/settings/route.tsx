import { createFileRoute } from "@tanstack/react-router";
import { Settings } from '@/features/settings/mentor/components/SettingsPage'

export const Route = createFileRoute('/_authenticated/mentor/settings')({
    component: Settings
})