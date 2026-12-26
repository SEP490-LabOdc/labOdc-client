import { createFileRoute } from '@tanstack/react-router'
import Reports from '@/features/reports/components/ReportsPage'

export const Route = createFileRoute('/_authenticated/lab-admin/reports/')({
  component: Reports,
})
