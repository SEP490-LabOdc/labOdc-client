import { createFileRoute } from '@tanstack/react-router'
import ViewProject from '@/features/projects/lab-admin/components/ViewProject'

export const Route = createFileRoute('/_authenticated/lab-admin/projects/$projectId/')({
  component: ViewProject,
})