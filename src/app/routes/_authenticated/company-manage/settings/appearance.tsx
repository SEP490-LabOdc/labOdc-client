import { createFileRoute } from '@tanstack/react-router'
import { SettingsAppearance } from '@/features/settings/components/SettingsAppearance'

export const Route = createFileRoute('/_authenticated/company-manage/settings/appearance')({
    component: SettingsAppearance,
})
