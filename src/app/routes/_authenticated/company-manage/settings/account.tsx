import { createFileRoute } from '@tanstack/react-router'
import { SettingsAccount } from '@/features/settings/components/SettingsAccount'

export const Route = createFileRoute('/_authenticated/company-manage/settings/account')({
  component: SettingsAccount,
})
