import { createFileRoute } from '@tanstack/react-router'
import CompanyChecklistConfigPage from '@/features/company-checklist-config/components/CompanyChecklistConfigPage'

export const Route = createFileRoute(
  '/_authenticated/admin/company-checklist-config/',
)({
  component: RouteComponent,
})

function RouteComponent() {
  return <CompanyChecklistConfigPage />
}
