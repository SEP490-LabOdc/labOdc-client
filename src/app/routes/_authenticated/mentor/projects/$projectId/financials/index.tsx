import { createFileRoute } from '@tanstack/react-router'
import ProjectFinancialPage from '@/features/projects/components/financial/ProjectFinancialPage'

export const Route = createFileRoute(
  '/_authenticated/mentor/projects/$projectId/financials/',
)({
  component: ProjectFinancialPage,
})
