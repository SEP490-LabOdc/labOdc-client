import { createFileRoute } from '@tanstack/react-router'
import MilestoneMembersPage from '@/features/projects/milestones/components/members/MilestoneMembersPage'

export const Route = createFileRoute(
  '/_authenticated/company-manage/projects/$projectId/$milestoneId/members/',
)({
  component: MilestoneMembersPage,
})
