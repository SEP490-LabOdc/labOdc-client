import React from 'react'
import { MilestoneStatus } from '@/features/projects/milestones/api'

interface PaymentStatusRendererProps {
    status: MilestoneStatus
    children: {
        completed?: React.ReactNode
        paid?: React.ReactNode
        distributed?: React.ReactNode
        fallback?: React.ReactNode
    }
}

export const PaymentStatusRenderer: React.FC<PaymentStatusRendererProps> = ({
    status,
    children,
}) => {
    switch (status) {
        case MilestoneStatus.COMPLETED:
            return <>{children.completed || children.fallback}</>
        case MilestoneStatus.PAID:
            return <>{children.paid || children.fallback}</>
        case MilestoneStatus.DISTRIBUTED:
            return <>{children.distributed || children.fallback}</>
        default:
            return <>{children.fallback}</>
    }
}

