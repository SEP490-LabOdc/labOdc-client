import { createFileRoute } from '@tanstack/react-router'
import { SettingsProfile } from '@/features/settings/components/SettingsProfile'

export const Route = createFileRoute('/_authenticated/lab-admin/settings/')({
  component: SettingsProfile,
})
