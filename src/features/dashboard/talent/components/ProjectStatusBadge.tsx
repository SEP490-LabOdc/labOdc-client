import { Badge } from '@/shared/components/ui/badge'
import { labAdminCallTypes as callTypes } from '@/features/projects'
import { LAB_ADMIN_PROJECT_STATUS_LABEL as PROJECT_STATUS_LABEL, type LabAdminProjectStatus as ProjectStatus } from '@/features/projects'

export default function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
    const className =
        callTypes.get(status) ??
        'bg-muted text-muted-foreground border-border'

    const label = PROJECT_STATUS_LABEL[status] ?? status

    return (
        <Badge variant="outline" className={className}>
            {label}
        </Badge>
    )
}
