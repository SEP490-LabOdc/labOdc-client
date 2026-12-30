import { createFileRoute } from '@tanstack/react-router'
import ViewProject from '@/features/projects/company-manage/components/ViewProject'

export const Route = createFileRoute('/_authenticated/company-manage/projects/$projectId/')({
  component: ViewProject,
})