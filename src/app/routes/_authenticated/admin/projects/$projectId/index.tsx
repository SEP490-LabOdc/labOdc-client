import { createFileRoute } from '@tanstack/react-router'
import ViewProject from '@/features/projects/admin/components/ViewProject'

export const Route = createFileRoute('/_authenticated/admin/projects/$projectId/')({
  component: ViewProject,
})