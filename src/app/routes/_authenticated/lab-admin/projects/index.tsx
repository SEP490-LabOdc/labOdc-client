import { createFileRoute } from '@tanstack/react-router'
import ProjectList from '@/features/projects/lab-admin/components/ProjectsPage'

export const Route = createFileRoute('/_authenticated/lab-admin/projects/')({
  component: ProjectList,
})  