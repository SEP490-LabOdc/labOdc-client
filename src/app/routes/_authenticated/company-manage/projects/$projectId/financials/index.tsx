import { createFileRoute } from '@tanstack/react-router'
import ProjectFinancialPage from '@/features/projects/components/financial/ProjectFinancialPage'

export const Route = createFileRoute(
  '/_authenticated/company-manage/projects/$projectId/financials/',
)({
  component: ProjectFinancialPage,
})
