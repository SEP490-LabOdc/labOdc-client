import { createFileRoute } from '@tanstack/react-router'
import { TeamFundPage } from '@/features/team-fund-distribution/components/TeamFundPage'

export const Route = createFileRoute(
  '/_authenticated/talent/team-fund-distribution/',
)({
  component: TeamFundPage,
})
