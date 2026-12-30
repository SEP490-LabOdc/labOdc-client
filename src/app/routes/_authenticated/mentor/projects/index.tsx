import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import MentorProjectPage from '@/features/projects/mentor/components/MentorProjectPage'

const projectSearchSchema = z.object({
  status: z.enum([
    'PENDING',
    'UPDATE_REQUIRED',
    'REJECTED',
    'PLANNING',
    'ON_GOING',
    'CLOSED',
    'COMPLETED',
    'PAUSED',
  ]).optional(),
})

export const Route = createFileRoute('/_authenticated/mentor/projects/')({
  component: MentorProjectPage,
  validateSearch: (search) => projectSearchSchema.parse(search),
})
