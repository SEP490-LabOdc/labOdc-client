import { createFileRoute } from "@tanstack/react-router";
import { Settings } from '@/features/settings/company-manage/components/SettingsPage'

export const Route = createFileRoute('/_authenticated/company-manage/settings')({
    component: Settings
})