import { useNavigate } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import {
  ChevronsUpDown,
  Palette,
  UserCog2,
  Wrench,
} from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/shared/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu'
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/shared/components/ui/sidebar'
import { toast } from 'sonner'
import { useUser } from '@/features/users'
import { useAuthStore } from '@/shared/stores/authStore'
import { Button } from '@/shared/components/ui/button'

// Define helper function inside component
const getRoleBasePath = (role: string): string => {
  const rolePathMap: Record<string, string> = {
    'SYSTEM_ADMIN': '/admin',
    'LAB_ADMIN': '/lab-admin',
    'MENTOR': '/mentor',
    'COMPANY': '/company-manage',
    'USER': '/talent'
  }
  return rolePathMap[role] || '/talent'
}

export function NavUser() {
  const logout = useAuthStore(state => state.logout)
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { isMobile } = useSidebar()

  const { user } = useUser()

  const handleLogout = async () => {
    logout()
    await navigate({ to: '/sign-in' })
    // After navigating, so no mounted component refetches what is being removed
    queryClient.clear()
    toast.success('Đăng xuất thành công!')
  }

  const handleNavigation = (path: string) => {
    window.location.href = path
  }

  if (!user) {
    return (
      <Button variant="ghost" className="relative h-8 w-8 rounded-full">
        <Avatar className="size-10">
          <AvatarFallback>...</AvatarFallback>
        </Avatar>
      </Button>
    )
  }
  const basePath = getRoleBasePath(user.role!)

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size='lg'
              className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground'
            >
              <Avatar className='h-8 w-8 rounded-md'>
                <AvatarImage src={user.avatarUrl ?? undefined} alt={user.fullName} />
                <AvatarFallback className='rounded-md'>Avarta</AvatarFallback>
              </Avatar>
              <div className='grid flex-1 text-left text-sm leading-tight'>
                <span className='truncate font-semibold'>{user.fullName}</span>
                <span className='truncate text-xs'>{user.email}</span>
              </div>
              <ChevronsUpDown className='ml-auto size-4' />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className='w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-md'
            side={isMobile ? 'bottom' : 'right'}
            align='end'
            sideOffset={4}
          >
            <DropdownMenuLabel className='p-0 font-normal'>
              <div className='flex items-center gap-2 px-1 py-1.5 text-left text-sm'>
                <Avatar className='h-8 w-8 rounded-md'>
                  <AvatarImage src={user.avatarUrl ?? undefined} alt={user.fullName} />
                  <AvatarFallback className='rounded-md'>SN</AvatarFallback>
                </Avatar>
                <div className='grid flex-1 text-left text-sm leading-tight'>
                  <span className='truncate font-semibold'>{user.fullName}</span>
                  <span className='truncate text-xs'>{user.email}</span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={() => handleNavigation(`${basePath}/settings`)}>
                <UserCog2 />
                Hồ sơ
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleNavigation(`${basePath}/settings/account`)}>
                <Wrench />
                Tài khoản
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleNavigation(`${basePath}/settings/appearance`)}>
                <Palette />
                Giao diện
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
              Đăng xuất
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
