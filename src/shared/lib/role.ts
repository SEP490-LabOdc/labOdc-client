import { ROLE } from '@/shared/config/constants.ts'

// Define helper function inside component
export const getRoleBasePath = (role: string): string => {
  const rolePathMap: Record<string, string> = {
    [ROLE.SYSTEM_ADMIN]: '/admin',
    [ROLE.LAB_ADMIN]: '/lab-admin',
    [ROLE.MENTOR]: '/mentor',
    [ROLE.COMPANY]: '/company-manage',
    [ROLE.USER]: '/talent'
  }
  return rolePathMap[role] || '/talent'
}
