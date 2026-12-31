import { Badge } from '@/shared/components/ui/badge'
import { COMPANY_PROJECT_STATUS_LABEL as PROJECT_STATUS_LABEL } from '@/features/projects'
import { companyManageCallTypes as callTypes } from '@/features/projects'

const labels: Record<string, string> = PROJECT_STATUS_LABEL

export default function ProjectStatusBadge({ status }: { status: string }) {
    const className =
        callTypes.get(status) ??
        'bg-muted text-muted-foreground border-border'

    const label = labels[status] ?? status

    return (
        <Badge variant="outline" className={className}>
            {label}
        </Badge>
    )
}
