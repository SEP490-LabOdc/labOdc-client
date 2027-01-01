import { PageHeader } from '@/shared/components/PageHeader'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useGetMilestonesMembers, useGetMilestoneById, useUpdateMilestoneMemberLeader } from '@/features/projects/milestones/api'
import type { MilestoneMember } from '@/features/projects/milestones/api'
import { Button } from '@/shared/components/ui/button'
import { ChevronLeft, Loader2 } from 'lucide-react'
import { MilestoneMembersTable } from './MilestoneMembersTable'
import { getRoleBasePath } from '@/shared/lib/role'
import { useUser } from '@/features/users'
import { usePermission } from '@/shared/hooks/usePermission'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import { milestoneKeys } from '@/features/projects/milestones/api'

export default function MilestoneMembersPage() {
    const { projectId, milestoneId } = useParams({ strict: false })
    const navigate = useNavigate()
    const { user } = useUser()
    const { isLabAdmin, isMentor } = usePermission()
    const queryClient = useQueryClient()

    const { data: milestoneData, isLoading: isLoadingMilestone } = useGetMilestoneById(milestoneId as string)
    const { data: membersResponse, isLoading: isLoadingMembers } = useGetMilestonesMembers(milestoneId as string)

    const updateMilestoneMemberLeaderMutation = useUpdateMilestoneMemberLeader()

    // Get API response data
    const apiMembersData = membersResponse?.data || { mentors: [], talents: [] }
    const mentors: MilestoneMember[] = apiMembersData.mentors || []
    const talents: MilestoneMember[] = apiMembersData.talents || []

    const handleToggleMilestoneMemberLeader = (milestoneMemberId: string, currentLeaderStatus: boolean) => {
        updateMilestoneMemberLeaderMutation.mutate(
            {
                milestoneId: milestoneId as string,
                milestoneMemberId: milestoneMemberId,
                leader: !currentLeaderStatus,
            },
            {
                onSuccess: async () => {
                    await queryClient.invalidateQueries({
                        queryKey: milestoneKeys.milestoneMembers(milestoneId as string),
                    })
                    await queryClient.invalidateQueries({
                        queryKey: milestoneKeys.detail(milestoneId as string),
                    })
                    toast.success(
                        !currentLeaderStatus
                            ? 'Đã đặt làm leader thành công'
                            : 'Đã gỡ quyền leader thành công'
                    )
                },
                onError: (error) => {
                    toast.error('Cập nhật thất bại')
                    console.error('Error updating milestone member leader:', error)
                },
            }
        )
    }

    const isLoading = isLoadingMilestone || isLoadingMembers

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

    const milestoneTitle = milestoneData?.data.title || 'Milestone'

    return (
        <div className="px-4 pt-4 pb-6">
            <div>
                {/* Header */}
                <PageHeader
                    title='Thành viên milestone'
                    description={`${milestoneTitle} - Quản lý và xem danh sách thành viên tham gia milestone`}
                    back={
                        <Button variant='ghost' size='sm' onClick={() => {
                                            const basePath = getRoleBasePath(user?.role || '')
                                            navigate({ to: `${basePath}/projects/${projectId}/${milestoneId}` })
                                        }}>
                            <ChevronLeft className='h-4 w-4 mr-2' />
                            Quay lại milestone
                        </Button>
                    }
                />

                {/* Mentors Section */}
                <MilestoneMembersTable
                    members={mentors}
                    title="Mentors"
                    emptyMessage="Chưa có mentor nào trong milestone"
                    showActionButton={isLabAdmin}
                    isActionLoading={updateMilestoneMemberLeaderMutation.isPending}
                    onToggleLeader={(milestoneMemberId: string, currentLeaderStatus: boolean) => {
                        handleToggleMilestoneMemberLeader(milestoneMemberId, currentLeaderStatus)
                    }}
                />

                {/* Talents Section */}
                <MilestoneMembersTable
                    members={talents}
                    title="Talents"
                    emptyMessage="Chưa có talent nào trong milestone"
                    showActionButton={isMentor}
                    isActionLoading={updateMilestoneMemberLeaderMutation.isPending}
                    onToggleLeader={(milestoneMemberId: string, currentLeaderStatus: boolean) => {
                        handleToggleMilestoneMemberLeader(milestoneMemberId, currentLeaderStatus)
                    }}
                />
            </div>
        </div>
    )
}

