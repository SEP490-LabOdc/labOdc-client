import { createFileRoute } from '@tanstack/react-router'
import Reports from '@/features/reports/components/ReportsPage'

export const Route = createFileRoute('/_authenticated/admin/reports/')({
  component: Reports,
})