import { useGetProjectById } from '@/features/projects/api/queries'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { formatVND } from '@/shared/lib/currency'
import React, { useState } from 'react'
import { Button } from '@/shared/components/ui/button'
import { ChevronLeft, Edit } from 'lucide-react'
import type { MilestoneDetail } from '@/features/projects/milestones/api/types'
import { useApproveMilestone, useStartMilestone } from '@/features/projects/api/mutations'
import { toast } from 'sonner'
import { usePermission } from '@/shared/hooks/usePermission'
import { MilestoneStatus } from '@/features/projects/milestones/api/enums'
import { RejectMilestoneModal } from './RejectMilestoneModal'
import { ExtensionRequestModal } from './extension-request/ExtensionRequestModal'
import { useQueryClient } from '@tanstack/react-query'
import { milestoneKeys } from '@/features/projects/milestones/api/queryKeys'
import { useNavigate } from '@tanstack/react-router'
import { usePopUp } from '@/shared/hooks/usePopUp'
import { useUser } from '@/features/users'
import { getRoleBasePath } from '@/shared/lib/role'

interface MilestonePageHeaderProps {
  milestone: MilestoneDetail
}

export const MilestonePageHeader: React.FC<MilestonePageHeaderProps> = ({ milestone }) => {
  const { isCompany, isMentor } = usePermission()
  const { data: project } = useGetProjectById(milestone.projectId)
  const [rejectModalOpen, setRejectModalOpen] = useState(false)
  const [approveOpen, setApproveOpen] = useState(false)
  const { popUp, handlePopUpOpen, handlePopUpClose } = usePopUp<{ extensionRequest: undefined }>(['extensionRequest'])
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const approveMutation = useApproveMilestone()
  const startMutation = useStartMilestone()
  const { user } = useUser();

  const handleApprove = async () => {
    try {
      await approveMutation.mutateAsync(milestone.id)
      toast.success('Milestone đã được phê duyệt')
      await queryClient.invalidateQueries({ queryKey: milestoneKeys.detail(milestone.id) })
    } catch (error) {
      console.error(error)
      toast.error('Không thể phê duyệt milestone')
    }
    setApproveOpen(false)
  }

  const handleStart = async () => {
    try {
      await startMutation.mutateAsync(milestone.id)
      toast.success('Milestone đã được bắt đầu')
      await queryClient.invalidateQueries({ queryKey: milestoneKeys.detail(milestone.id) })
    } catch (error) {
      console.error(error)
      toast.error('Không thể bắt đầu milestone')
    }
  }

  const handleRejectSuccess = async () => {
    toast.success('Milestone đã bị từ chối')
    await queryClient.invalidateQueries({ queryKey: milestoneKeys.detail(milestone.id) })
  }

  const handleExtensionRequestSuccess = async () => {
    await queryClient.invalidateQueries({ queryKey: milestoneKeys.detail(milestone.id) })
  }

  return (
    <>
      <div className="bg-card px-6 lg:px-18 py-4 border-b border-primary/20 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const basePath = getRoleBasePath(user?.role || '')
              navigate({
                to: `${basePath}/projects/${milestone.projectId}`,
              })
            }}
            className="hover:bg-muted text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Quay lại
          </Button>
          <nav aria-label="Đường dẫn" className="text-sm">
            <span className="text-muted-foreground">{project?.data?.title ?? 'Dự án'} › </span>
            <h1 className="inline font-semibold text-foreground">{milestone.title}</h1>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {isCompany && milestone.status === MilestoneStatus.PENDING && (
            <>
              <Button
                variant="outline"
                className="text-secondary border-secondary hover:bg-secondary/10 dark:hover:bg-secondary/20"
                onClick={() => setApproveOpen(true)}
                disabled={approveMutation.isPending}
              >
                Phê duyệt
              </Button>
              <Button
                variant="outline"
                className="text-destructive border-destructive hover:bg-destructive/10 dark:hover:bg-destructive/20"
                onClick={() => setRejectModalOpen(true)}
              >
                Từ chối
              </Button>
            </>
          )}
          {isMentor && milestone.status === MilestoneStatus.PENDING_START && (
            <>
              <Button
                variant="outline"
                className="text-primary border-primary hover:bg-primary/10 dark:hover:bg-primary/20"
                onClick={handleStart}
                disabled={startMutation.isPending}
              >
                Bắt đầu
              </Button>
            </>
          )}
          {isMentor && milestone.status === MilestoneStatus.UPDATE_REQUIRED && (
            <>
              <Button variant="outline" onClick={() => navigate({ to: '/mentor/projects/$projectId/$milestoneId/update', params: { projectId: milestone.projectId, milestoneId: milestone.id } })}>
                <Edit className="h-4 w-4 mr-2" />
                Sửa Milestone
              </Button>
            </>
          )}
          {isMentor && milestone.status === MilestoneStatus.ON_GOING && (
            <>
              <Button
                variant="outline"
                className="text-amber-700 border-amber-600 hover:bg-accent/10 dark:text-accent dark:border-accent dark:hover:bg-accent/20"
                onClick={() => handlePopUpOpen('extensionRequest')}>
                Gia hạn cột mốc
              </Button>
            </>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={approveOpen}
        onOpenChange={(open) => { if (!open && !approveMutation.isPending) setApproveOpen(false) }}
        title="Phê duyệt cột mốc?"
        desc={`Cột mốc "${milestone.title}" với ngân sách ${formatVND(milestone.budget)}.`}
        cancelBtnText="Hủy"
        confirmText="Phê duyệt cột mốc"
        isLoading={approveMutation.isPending}
        handleConfirm={handleApprove}
      />

      <RejectMilestoneModal
        open={rejectModalOpen}
        onOpenChange={setRejectModalOpen}
        milestoneId={milestone.id}
        onSuccess={handleRejectSuccess}
      />

      <ExtensionRequestModal
        open={popUp.extensionRequest.isOpen}
        onOpenChange={(open) => {
          if (!open) {
            handlePopUpClose('extensionRequest')
          }
        }}
        milestone={milestone}
        onSuccess={handleExtensionRequestSuccess}
      />
    </>
  )
}
