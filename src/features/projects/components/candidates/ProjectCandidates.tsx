import { PageHeader } from '@/shared/components/PageHeader'
import React from 'react'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useGetProjectApplicants } from '@/features/projects/api/queries'
import { CandidatesTable } from './CandidateTable'
import { Button } from '@/shared/components/ui/button'
import { ChevronLeft } from 'lucide-react'
import { getRoleBasePath } from '@/shared/lib/role'
import { useUser } from '@/features/users'

export const CandidateListPage: React.FC = () => {
  const { projectId } = useParams({ strict: false })
  const navigate = useNavigate()
  const { user } = useUser();

  const { data, isLoading } = useGetProjectApplicants(projectId as string)

  const candidates = data?.data ?? []

  const mockNavigate = () => { }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        Đang tải...
      </div>
    )
  }

  return (
    <div className="px-4 pt-4 pb-6">
      <div>
        {/* Header */}
        <PageHeader
            title='Danh sách Ứng viên'
            description='Quản lý các ứng viên cho dự án.'
            back={
                <Button variant='ghost' size='sm' onClick={() => navigate({ to: getRoleBasePath(user.role) + '/projects/' + projectId })}>
                    <ChevronLeft className='h-4 w-4 mr-2' />
                    Quay lại Dự án
                </Button>
            }
        />

        {/* Table với filters */}
        <CandidatesTable
          data={candidates}
          search={{}}
          navigate={mockNavigate}
        />
      </div>
    </div>
  )
}

export default CandidateListPage
