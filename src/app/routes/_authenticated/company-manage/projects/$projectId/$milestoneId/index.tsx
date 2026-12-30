import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import MilestoneDetailPage from '@/features/projects/milestones/components/MilestoneDetailPage'

const milestoneSearchSchema = z.object({
    companyId: z.string().optional(),
})

export const Route = createFileRoute('/_authenticated/company-manage/projects/$projectId/$milestoneId/')({
    component: MilestoneDetailPage,
    validateSearch: (search) => milestoneSearchSchema.parse(search),
})