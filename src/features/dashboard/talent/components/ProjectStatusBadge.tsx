import { Badge } from '@/shared/components/ui/badge'
import { labAdminCallTypes as callTypes } from '@/features/projects'
import { LAB_ADMIN_PROJECT_STATUS_LABEL as PROJECT_STATUS_LABEL } from '@/features/projects'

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
