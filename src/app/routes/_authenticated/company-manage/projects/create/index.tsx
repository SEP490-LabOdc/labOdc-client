import { createFileRoute } from '@tanstack/react-router'
import CreateProject from '@/features/projects/company-manage/components/CreateProject'

export const Route = createFileRoute(
  '/_authenticated/company-manage/projects/create/',
)({
  component: CreateProject,
})
