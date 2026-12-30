import UpdateMilestonePage from '@/features/projects/milestones/components/update/UpdateMilestonePage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/_authenticated/mentor/projects/$projectId/$milestoneId/update/',
)({
  component: UpdateMilestonePage,
})
