import { PageHeader } from '@/shared/components/PageHeader'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useGetProjectMembers } from '@/features/projects/api/queries'
import { type ProjectMember } from '@/features/projects/api'
import { Button } from '@/shared/components/ui/button'
import { ChevronLeft, Loader2 } from 'lucide-react'
import { ProjectMembersTable } from './ProjectMembersTable'
import { getRoleBasePath } from '@/shared/lib/role'
import { useUser } from '@/features/users'

export default function ProjectMembersPage() {
  const { projectId } = useParams({ strict: false })
  const navigate = useNavigate()
  const { user } = useUser()

  const { data: projectMembersData, isLoading } = useGetProjectMembers(projectId as string)
  const projectMembers = projectMembersData?.data || []

  // Group members by role
  const mentors = projectMembers.filter((m: ProjectMember) => m.roleName === 'MENTOR')
  const talents = projectMembers.filter((m: ProjectMember) => m.roleName === 'TALENT')

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-brand-green-teal" />
          <p className="text-gray-500 mt-4">Đang tải...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 pt-4 pb-6">
      <div>
        {/* Header */}
        <PageHeader
            title='Thành viên dự án'
            description='Quản lý và xem danh sách thành viên tham gia dự án'
            back={
                <Button variant='ghost' size='sm' onClick={() => {
                      const basePath = getRoleBasePath(user?.role || '')
                      navigate({ to: `${basePath}/projects/${projectId}` })
                    }}>
                    <ChevronLeft className='h-4 w-4 mr-2' />
                    Quay lại dự án
                </Button>
            }
        />

        {/* Mentors Section */}
        <ProjectMembersTable
          members={mentors}
          title="Mentors"
          emptyMessage="Chưa có mentor nào trong dự án"
          iconColor="#2a9d8f"
        />

        {/* Talents Section */}
        <ProjectMembersTable
          members={talents}
          title="Talents"
          emptyMessage="Chưa có talent nào trong dự án"
          iconColor="#e76f51"
        />
      </div>
    </div>
  )
}