export { ProjectStatus } from './api/enums'
export { callTypes as labAdminCallTypes } from './lab-admin/utils/projectOptions'
export {
    PROJECT_STATUS as LAB_ADMIN_PROJECT_STATUS,
    PROJECT_STATUS_LABEL as LAB_ADMIN_PROJECT_STATUS_LABEL,
    type ProjectStatus as LabAdminProjectStatus,
} from './lab-admin/utils/projectSchema'
export type { Milestone } from './lab-admin/utils/projectMockData'
export { callTypes as companyManageCallTypes } from './company-manage/utils/projectOptions'
export {
    PROJECT_STATUS as COMPANY_PROJECT_STATUS,
    PROJECT_STATUS_LABEL as COMPANY_PROJECT_STATUS_LABEL,
    type ProjectStatus as CompanyProjectStatus,
} from './company-manage/utils/projectSchema'
export { getProjectByIdQueryOptions, useGetMyApplications, useGetMyCompanyProjects, useGetMyProjects, useGetProjectsByCompanyId } from './api/queries'
export { projectKeys } from './api/queryKeys'
export type { ProjectMember } from './api/types'
export { CandidateDetailModal } from './components/candidates/CandidateDetailModal'
