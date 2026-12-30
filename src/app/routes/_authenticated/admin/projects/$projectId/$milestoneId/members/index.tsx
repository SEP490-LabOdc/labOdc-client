import { createFileRoute } from '@tanstack/react-router'
import MilestoneMembersPage from '@/features/projects/milestones/components/members/MilestoneMembersPage'

export const Route = createFileRoute(
  '/_authenticated/admin/projects/$projectId/$milestoneId/members/',
)({
  component: MilestoneMembersPage,
})
