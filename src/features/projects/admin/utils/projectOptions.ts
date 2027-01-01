import { ProjectStatus } from '../../api/enums'
import { getStatusColor } from '../../utils/projectStatus'

/** Status colours come from one place, so a status looks the same on every screen. */
export const callTypes = new Map<string, string>(
    Object.values(ProjectStatus).map((status) => [status, getStatusColor(status)]),
)
