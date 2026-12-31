import { Badge } from '@/shared/components/ui/badge'
import type { TransactionStatus } from '../api/enums'
import { TRANSACTION_STATUS_CONFIG } from '../utils/transactionDisplay'

export function TransactionStatusBadge({ status }: { status: string }) {
    const config = TRANSACTION_STATUS_CONFIG[status as TransactionStatus]
    if (!config) return null
    const Icon = config.icon
    return (
        <Badge className={config.className}>
            <Icon className="h-3 w-3 mr-1" />
            {config.label}
        </Badge>
    )
}
