import { createFileRoute } from '@tanstack/react-router'
import { SettingsProfile } from '@/features/settings/components/SettingsProfile'

export const Route = createFileRoute('/_authenticated/company-manage/settings/')({
  component: SettingsProfile,
})
