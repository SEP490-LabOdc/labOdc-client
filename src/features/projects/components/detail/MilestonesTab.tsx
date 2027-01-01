import { useState } from 'react'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Progress } from '@/shared/components/ui/progress'
import { Button } from '@/shared/components/ui/button'
import { CalendarDays, CheckCircle2, Circle, Clock, Plus, UserPlus, Users } from 'lucide-react'
import { getRoleBasePath } from '@/shared/lib/role'
import { useNavigate } from '@tanstack/react-router'
import { MilestoneStatus, type Milestone } from '@/features/projects/milestones/api'
import type { ProjectDetail } from '@/features/projects/api/types'
import { CreateMilestoneModal } from '@/features/projects/milestones/components/CreateMilestoneModal'
import { AddMemberModal } from '@/features/projects/components/members/AddMemberModal'
import { useAddTalentToMilestone } from '@/features/projects/api/mutations'
import { useGetProjectMembers } from '@/features/projects/api/queries'
import { toast } from 'sonner'
import { usePermission } from '@/shared/hooks/usePermission'
import { calculateProgress, getMilestoneStatusBadge } from '@/features/projects/milestones/utils/milestone'
import { StatusRenderer } from '@/features/projects/components/StatusRenderer'
import { CURRENCY_SUFFIX } from '@/shared/config/constants'

interface MilestonesTabProps {
  milestones: Milestone[]
  projectId: string
  projectData?: ProjectDetail
  onRefresh?: () => void
  showApprovalActions?: boolean
}

const getStatusIcon = (status: string) => {
  return (
    <StatusRenderer
      status={status.toUpperCase()}
      renderers={{
        [MilestoneStatus.COMPLETED]: <CheckCircle2 className="h-4 w-4 text-secondary" />,
        [MilestoneStatus.ON_GOING]: <Clock className="h-4 w-4 text-secondary" />,
      }}
      fallback={<Circle className="h-4 w-4 text-muted-foreground" />}
    />
  )
}

export const MilestonesTab = ({
  milestones,
  projectId,
  projectData,
  onRefresh,
}: MilestonesTabProps) => {
  const navigate = useNavigate()
  const { user, isMentor } = usePermission()
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false)
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string | null>(null)

  const { data: projectMembersData, isLoading: isLoadingMembers } = useGetProjectMembers(
    projectId,
    selectedMilestoneId || undefined
  )
  const addTalentMutation = useAddTalentToMilestone()

  const projectMembers = projectMembersData?.data || []

  const handleAddMembers = async (selectedUserIds: string[]) => {
    if (!selectedMilestoneId) return

    try {
      await addTalentMutation.mutateAsync({
        milestoneId: selectedMilestoneId,
        projectMemberIds: selectedUserIds
      })
      toast.success('Thêm thành viên vào milestone thành công')
      onRefresh?.()
    } catch (error) {
      console.error(error)
      toast.error('Thêm thành viên thất bại')
    }
  }

  const openAddMemberModal = (milestoneId: string) => {
    setSelectedMilestoneId(milestoneId)
    setIsAddMemberModalOpen(true)
  }

  const handleNavigateToMilestone = (milestoneId: string) => {
    if (!projectData?.companyId) return

    const roleBasePath = user?.role ? getRoleBasePath(user.role) : '/talent'

    navigate({
      to: `${roleBasePath}/projects/$projectId/$milestoneId/`,
      params: { projectId, milestoneId },
      search: {
        companyId: projectData.companyId
      }
    })
  }

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Cột mốc</h2>
        {isMentor && (
          <Button onClick={() => setIsCreateModalOpen(true)} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Tạo cột mốc
          </Button>
        )}
      </div>

      {milestones.map((milestone: Milestone) => {
        const talents = milestone.talents || []
        const progress = calculateProgress(milestone.startDate, milestone.endDate)

        return (
          <Card key={milestone.id} className="hover:shadow-md transition-shadow">
            <CardContent>
              <div className="flex items-start gap-3">
                <div className="shrink-0 mt-0.5">
                  {getStatusIcon(milestone.status)}
                </div>

                <div className="flex-1 min-w-0 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h3
                        className="font-semibold text-sm truncate hover:text-secondary cursor-pointer text-foreground"
                        onClick={() => handleNavigateToMilestone(milestone.id)}
                      >
                        {milestone.title}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{milestone.description}</p>
                    </div>
                    <div className="shrink-0">
                      {getMilestoneStatusBadge(milestone.status)}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <CalendarDays className="h-3.5 w-3.5" />
                      <span>
                        {new Date(milestone.startDate).toLocaleDateString('vi-VN')} -{' '}
                        {new Date(milestone.endDate).toLocaleDateString('vi-VN')}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-muted-foreground">Ngân sách:</span>
                      <span className="font-medium text-foreground">
                        {(milestone.budget ?? 0).toLocaleString('vi-VN')} {CURRENCY_SUFFIX}
                      </span>
                    </div>

                    <span className="font-medium text-foreground">Đã qua {progress}% thời gian</span>
                  </div>

                  <Progress value={progress} className="h-1.5" />

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Users className="h-3.5 w-3.5" />
                          <span>Sinh viên</span>
                        </div>
                        <div className="flex -space-x-2">
                          {talents.length > 0 ? (
                            <span className="text-xs text-muted-foreground/70">{talents.length}</span>
                          ) : (
                            <span className="text-xs text-muted-foreground/70">Chưa có</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {(() => {
                        const addMemberButton = isMentor ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openAddMemberModal(milestone.id)}
                            disabled={isLoadingMembers}
                          >
                            <UserPlus className="h-4 w-4 mr-1" />
                            Thêm thành viên
                          </Button>
                        ) : null

                        return (
                          <StatusRenderer
                            status={milestone.status}
                            renderers={{
                              ON_GOING: addMemberButton,
                              PENDING_START: addMemberButton,
                            }}
                          />
                        )
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}

      {milestones.length === 0 && (
        <Card>
          <CardContent className="py-12">
            <div className="text-center text-muted-foreground">
              <Clock className="h-12 w-12 mx-auto mb-4 text-muted-foreground/50" />
              <p className="text-sm">Chưa có milestone nào được tạo</p>
            </div>
          </CardContent>
        </Card>
      )}

      <CreateMilestoneModal
        open={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        projectId={projectId}
        projectData={projectData}
        onSuccess={onRefresh}
      />

      <AddMemberModal
        isOpen={isAddMemberModalOpen}
        onClose={() => {
          setIsAddMemberModalOpen(false)
          setSelectedMilestoneId(null)
        }}
        onAddMembers={handleAddMembers}
        projectMembers={projectMembers}
      />
    </div>
  )
}
