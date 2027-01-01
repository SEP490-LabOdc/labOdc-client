import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Button } from '@/shared/components/ui/button'
import { ChevronLeft, Loader2 } from 'lucide-react'
import { getRoleBasePath } from '@/shared/lib/role'
import { useUser } from '@/features/users'
import { usePermission } from '@/shared/hooks/usePermission'
import { ProjectStatus, useCloseProject, useCompleteProject } from '@/features/projects/api'
import type { ProjectDetail } from '@/features/projects/api/types'
import { Badge } from '@/shared/components/ui/badge'
import { getStatusColor, getStatusLabel } from '@/features/projects/utils/projectStatus'
import { PageHeader } from '@/shared/components/PageHeader'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { RequestCloseProjectModal } from './RequestCloseProject'

interface ProjectPageHeaderProps {
  projectData: ProjectDetail
}

export const ProjectPageHeader = ({ projectData }: ProjectPageHeaderProps) => {
  const navigate = useNavigate()
  const { user } = useUser()
  const { isCompany, isLabAdmin, isMentor } = usePermission()

  const completeProjectMutation = useCompleteProject()
  const closeProjectMutation = useCloseProject()
  const [isCompleteDialogOpen, setIsCompleteDialogOpen] = useState(false)
  const [isRequestCloseDialogOpen, setIsRequestCloseDialogOpen] = useState(false)

  const handleGoBack = () => {
    navigate({ to: `${getRoleBasePath(user?.role)}/projects` })
  }

  const handleCompleteProject = async (projectId: string) => {
    await completeProjectMutation.mutateAsync(projectId)
    setIsCompleteDialogOpen(false)
  }

  const handleCloseProject = async (projectId: string) => {
    await closeProjectMutation.mutateAsync(projectId)
  }

  const projectStatus = projectData?.status
  const isOngoing = projectStatus === ProjectStatus.ON_GOING
  const isPaused = projectStatus === ProjectStatus.PAUSED

  // Condition to show complete button
  const showCompleteButton = isOngoing && isCompany

  // Condition to show close button
  const showCloseButton = (isOngoing || isPaused) && isLabAdmin

  // Condition to show request close button (Mentor only)
  const showRequestCloseButton = isOngoing && isMentor

  return (
    <div className="bg-card px-4 py-4 border-b border-primary/20">
      <PageHeader
        className="mb-0"
        title={projectData?.title}
        status={projectData && (
          <Badge className={getStatusColor(projectData.status)}>{getStatusLabel(projectData.status)}</Badge>
        )}
        back={
          <Button variant="ghost" size="sm" onClick={handleGoBack} className="hover:bg-muted text-muted-foreground hover:text-foreground">
            <ChevronLeft className="h-4 w-4 mr-2" />
            Quay lại
          </Button>
        }
        actions={
          <>
            {showRequestCloseButton && (
              <>
                <Button
                  variant="outline"
                  className="border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                  onClick={() => setIsRequestCloseDialogOpen(true)}
                >
                  Yêu cầu đóng dự án
                </Button>
                <RequestCloseProjectModal
                  open={isRequestCloseDialogOpen}
                  onOpenChange={setIsRequestCloseDialogOpen}
                  projectId={projectData?.id}
                />
              </>
            )}

            {showCompleteButton && (
              <>
                <Button
                  onClick={() => setIsCompleteDialogOpen(true)}
                  className="bg-secondary hover:bg-secondary/90 text-secondary-foreground"
                  disabled={completeProjectMutation.isPending}
                >
                  Hoàn thành
                </Button>
                <ConfirmDialog
                  open={isCompleteDialogOpen}
                  onOpenChange={setIsCompleteDialogOpen}
                  title="Xác nhận hoàn thành dự án"
                  desc={
                    <div className="space-y-2">
                      <p>Bạn có chắc chắn muốn hoàn thành dự án <strong>{projectData?.title}</strong>?</p>
                      <p className="text-sm text-muted-foreground">
                        Sau khi hoàn thành, dự án sẽ được đánh dấu là hoàn thành và không thể chỉnh sửa thêm.
                      </p>
                    </div>
                  }
                  cancelBtnText="Hủy"
                  confirmText={
                    completeProjectMutation.isPending ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Đang xử lý...
                      </>
                    ) : (
                      'Xác nhận hoàn thành'
                    )
                  }
                  handleConfirm={() => handleCompleteProject(projectData?.id)}
                  isLoading={completeProjectMutation.isPending}
                />
              </>
            )}

            {showCloseButton && (
              <Button
                onClick={() => handleCloseProject(projectData?.id)}
                variant="destructive"
                disabled={closeProjectMutation.isPending}
              >
                {closeProjectMutation.isPending ? (
                  <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Đang đóng dự án...</>
                ) : (
                  'Đóng dự án'
                )}
              </Button>
            )}
          </>
        }
      />
    </div>
  )
}