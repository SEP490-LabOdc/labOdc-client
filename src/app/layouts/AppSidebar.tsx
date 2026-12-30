import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from '@/shared/components/ui/sidebar'
import { NavGroup } from '@/app/layouts/NavGroup'
import { NavUser } from '@/app/layouts/NavUser'
import { TeamSwitcher } from '@/app/layouts/TeamSwitcher'
import { companySidebarData, labAdminSidebarData, supervisorSidebarData, systemAmdminSidebarData, userSidebarData } from './data/sidebarData'
import { useUser } from '@/features/users'
import type { SidebarData } from '@/shared/types/navigation'

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { user } = useUser();

  type UserRole = 'SYSTEM_ADMIN' | 'LAB_ADMIN' | 'MENTOR' | 'COMPANY' | 'USER';

  let sidebar: SidebarData;

  const roleSidebar: Record<UserRole, SidebarData> = {
    SYSTEM_ADMIN: systemAmdminSidebarData,
    LAB_ADMIN: labAdminSidebarData,
    MENTOR: supervisorSidebarData,
    COMPANY: companySidebarData,
    USER: userSidebarData
  };

  const DEFAULT_SIDEBAR = userSidebarData;

  const role = user?.role as UserRole | undefined;

  sidebar = role ? roleSidebar[role] : DEFAULT_SIDEBAR;

  return (
    <Sidebar collapsible='icon' variant='floating' {...props}>
      <SidebarHeader>
        <TeamSwitcher />
      </SidebarHeader>
      <SidebarContent>
        {sidebar.navGroups.map((props) => (
          <NavGroup key={props.title} {...props} />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
