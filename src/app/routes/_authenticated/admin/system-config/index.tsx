import { createFileRoute } from '@tanstack/react-router'
import SystemConfigPage from '@/features/system-config/components/SystemConfigPage'

export const Route = createFileRoute('/_authenticated/admin/system-config/')({
  component: SystemConfigPage,
})
