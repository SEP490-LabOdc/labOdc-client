import { createFileRoute } from '@tanstack/react-router'
import { SettingsAppearance } from '@/features/settings/components/SettingsAppearance'

export const Route = createFileRoute('/_authenticated/admin/settings/appearance')({
    component: SettingsAppearance,
})
