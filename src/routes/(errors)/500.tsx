import ComingSoon from '@/shared/components/ComingSoon'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/(errors)/500')({
  component: ComingSoon,
})
