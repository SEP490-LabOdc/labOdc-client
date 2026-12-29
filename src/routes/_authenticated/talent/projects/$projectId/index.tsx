import { createFileRoute } from '@tanstack/react-router'
import ProjectDetailPage from '@/features/projects/components/detail/ProjectDetailPage'

export const Route = createFileRoute('/_authenticated/talent/projects/$projectId/')({
  component: ProjectDetailPage,
})
