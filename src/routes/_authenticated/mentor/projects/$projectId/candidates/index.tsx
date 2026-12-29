import { createFileRoute } from '@tanstack/react-router'
import ProjectCandidates from '@/features/projects/components/candidates/ProjectCandidates'

export const Route = createFileRoute(
  '/_authenticated/mentor/projects/$projectId/candidates/',
)({
  component: ProjectCandidates,
})
