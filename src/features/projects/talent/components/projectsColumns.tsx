import { type ColumnDef } from '@tanstack/react-table'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { Badge } from '@/shared/components/ui/badge'
import { Link } from '@tanstack/react-router'
import type { Project } from '@/features/projects/utils/projectSchema.ts'
import { getStatusColor, getStatusLabel } from '@/helpers/projectStatus.ts'
import { MembersAvatarList } from '@/features/projects/components/MembersAvatarList'
import type { ProjectMember } from '@/features/projects/api'
import { ROLE } from '@/shared/config/constants'

export const projectsColumns: ColumnDef<Project>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Chọn tất cả"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Chọn hàng"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'title',
    header: 'Tên dự án',
    cell: ({ row }) => {
      const title = row.getValue('title') as string
      const projectId = row.original.id
      return (
        <Link
          to="/talent/projects/$projectId"
          params={{ projectId }}
          className="font-medium hover:underline"
        >
          {title}
        </Link>
      )
    },
  },
  {
    accessorKey: 'mentors',
    header: 'Giảng Viên',
    cell: ({ row }) => {
      const mentors = row.getValue('mentors') as Project['mentors']

      // Map mentors to ProjectMember format
      const mentorMembers: ProjectMember[] = mentors.map((mentor) => ({
        projectMemberId: mentor.id,
        userId: mentor.id,
        fullName: mentor.name,
        email: '',
        avatarUrl: (mentor as any).avatar && (mentor as any).avatar.trim() !== ''
          ? (mentor as any).avatar
          : undefined,
        roleName: ROLE.MENTOR as 'MENTOR',
        isActive: true,
        joinedAt: new Date().toISOString(),
        leftAt: null,
      }))

      return (
        <MembersAvatarList
          members={mentorMembers}
          maxVisible={3}
          size="sm"
          showLeaderBadge={false}
          emptyMessage="Chưa có"
        />
      )
    },
  },
  {
    accessorKey: 'talents',
    header: 'Đội ngũ',
    cell: ({ row }) => {
      const project = row.original
      // Check if talents exists in the project data
      const talents = (project as any).talents || []

      // Map talents to ProjectMember format
      const talentMembers: ProjectMember[] = talents.map((talent: any) => ({
        projectMemberId: talent.id || talent.userId,
        userId: talent.userId || talent.id,
        fullName: talent.name || talent.fullName,
        email: talent.email || '',
        avatarUrl: talent.avatar && talent.avatar.trim() !== ''
          ? talent.avatar
          : undefined,
        roleName: ROLE.TALENT as 'TALENT',
        isLeader: talent.leader || talent.isLeader || false,
      }))

      return (
        <MembersAvatarList
          members={talentMembers}
          maxVisible={3}
          size="sm"
          showLeaderBadge={false}
          emptyMessage="Chưa có"
        />
      )
    },
  },
  {
    accessorKey: 'endDate',
    header: 'Ngày kết thúc',
    cell: ({ row }) => {
      const endDate = row.getValue('endDate')
      if (!endDate) return <span className="text-sm text-gray-400">Chưa xác định</span>

      return (
        <div className="text-sm">
          {new Date(endDate as string).toLocaleDateString('vi-VN')}
        </div>
      )
    },
  },
  {
    accessorKey: 'status',
    header: 'Trạng thái',
    cell: ({ row }) => {
      const status = row.getValue('status') as string

      return (
        <Badge className={`${getStatusColor(status)} rounded-full`}>
          {getStatusLabel(status)}
        </Badge>
      )
    },
  },
]
