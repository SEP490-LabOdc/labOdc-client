import Skills from '@/features/skills/components/SkillsPage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/admin/skills/')({
  component: Skills,
})