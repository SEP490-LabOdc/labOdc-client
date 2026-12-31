import {
  IconLayoutDashboard,
  IconClockHour4,
  IconCircleCheck,
  IconCircleX,
  IconClipboardList,
  IconList,
  IconWallet,
  IconHistory,
  IconSearch,
} from '@tabler/icons-react'
import type { SidebarData } from '@/shared/types/navigation.ts'
import { ProjectStatus } from '@/features/projects'

export const talentSidebarData: SidebarData = {
  navGroups: [
    {
      title: 'Talent dashboard',
      items: [
        {
          title: 'Tìm dự án',
          url: '/projects',
          icon: IconSearch,
        },
        {
          title: 'Dashboard',
          url: '/talent',
          icon: IconLayoutDashboard,
        },
        {
          title: 'Dự án',
          icon: IconClipboardList,
          items: [
            {
              title: 'Tất cả',
              url: '/talent/projects',
              icon: IconList,
            },
            {
              title: 'Đã ứng tuyển',
              url: `/talent/my-applications`,
              icon: IconClockHour4,
            },
            {
              title: 'Đang lên kế hoạch',
              url: `/talent/projects?status=${ProjectStatus.PLANNING}`,
              icon: IconClockHour4,
            },
            {
              title: 'Đang tiến hành',
              url: `/talent/projects?status=${ProjectStatus.ON_GOING}`,
              icon: IconCircleCheck,
            },
            {
              title: 'Đã tạm dừng',
              url: `/talent/projects?status=${ProjectStatus.PAUSED}`,
              icon: IconCircleX,
            },
            {
              title: 'Đã đóng',
              url: `/talent/projects?status=${ProjectStatus.CLOSED}`,
              icon: IconCircleX,
            },
          ]
        },
        {
          title: 'Quỹ nhóm',
          url: '/talent/team-fund-distribution',
          icon: IconWallet,
        },
        {
          title: 'Ví',
          url: '/talent/wallet',
          icon: IconWallet,
        },
        {
          title: "Giao dịch của tôi",
          url: '/talent/my-transactions',
          icon: IconHistory,
        }
      ]
    },
  ],
}
