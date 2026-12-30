import { createFileRoute } from '@tanstack/react-router'
import ProjectList from '@/features/projects/admin/components/ProjectsPage'

export const Route = createFileRoute('/_authenticated/admin/projects/')({
  component: ProjectList,
})  