import { getLastNameForAvatar } from '@/helpers/stringUtils.ts'

export const getAvatarUrl = (fullName: string) => {
  const lastName = getLastNameForAvatar(fullName)
  return `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(lastName)}`
}
