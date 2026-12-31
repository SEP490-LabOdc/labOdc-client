import { ROLE } from '@/shared/config/constants.ts'

/** Where a signed-in account goes when its role has no home page. */
export const UNSUPPORTED_ACCOUNT_PATH = '/unsupported-account'

export const getRoleBasePath = (role: string | undefined): string => {
  const rolePathMap: Record<string, string> = {
    [ROLE.SYSTEM_ADMIN]: '/admin',
    [ROLE.LAB_ADMIN]: '/lab-admin',
    [ROLE.MENTOR]: '/mentor',
    [ROLE.COMPANY]: '/company-manage',
    [ROLE.USER]: '/talent'
  }
  const path = role !== undefined && Object.hasOwn(rolePathMap, role) ? rolePathMap[role] : undefined
  return path ?? UNSUPPORTED_ACCOUNT_PATH
}
