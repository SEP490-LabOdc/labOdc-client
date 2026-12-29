import { Badge } from '@/shared/components/ui/badge'
import { COMPANY_PROJECT_STATUS_LABEL as PROJECT_STATUS_LABEL, type CompanyProjectStatus as ProjectStatus } from '@/features/projects'
import { companyManageCallTypes as callTypes } from '@/features/projects'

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
