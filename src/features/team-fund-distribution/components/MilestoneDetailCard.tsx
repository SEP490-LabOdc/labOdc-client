import React, { useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/shared/components/ui/card'
import { Badge } from '@/shared/components/ui/badge'
import { Users, DollarSign } from 'lucide-react'
import { formatVND } from '@/shared/lib/currency'
import type { MilestoneMember, PaidMilestone } from '@/features/projects'
import { UserRole } from '@/features/users'
import { DistributionFooter } from './distribution/DistributionFooter'
import { DistributionTable } from './distribution/DistributionTable'
import { useGetMilestonesMembersByRole } from '@/features/projects'
import { useGetMilestoneWallet } from '@/features/wallet'
import { useDisburse } from '@/hooks/api/disbursement/mutations'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { Spinner } from '@/shared/components/ui/spinner'
import axios from 'axios'

interface MilestoneDetailCardProps {
    milestone: PaidMilestone
    milestoneId: string
    userRole: string
    currentUserId: string
    allocations: Record<string, number>
    onAllocationChange: (memberId: string, amount: number) => void
    onDistributionSuccess?: () => void
}

export const MilestoneDetailCard: React.FC<MilestoneDetailCardProps> = ({
    milestone,
    milestoneId,
    userRole,
    currentUserId,
    allocations,
    onAllocationChange,
    onDistributionSuccess
}) => {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [isConfirming, setIsConfirming] = useState(false)

    // Fetch members by role
    const { data: membersResponse, isLoading: isLoadingMembers } = useGetMilestonesMembersByRole(
        milestoneId,
        userRole
    )

    // Fetch milestone wallet information
    const { data: walletResponse, isLoading: isLoadingWallet } = useGetMilestoneWallet(milestoneId)

    // Disbursement mutation
    const { mutateAsync: disburse } = useDisburse()

    // Process members data
    const members: MilestoneMember[] = useMemo(() => {
        return membersResponse?.data
            ? (Array.isArray(membersResponse.data)
                ? membersResponse.data
                : [])
            : []
    }, [membersResponse?.data])

    // Process wallet data
    const walletData = walletResponse?.data
    const availableBalance = walletData?.balance ?? 0
    const walletId = walletData?.id

    // Calculate derived values
    const hasMembers = members.length > 0
    const totalAllocated = useMemo(() => {
        return Object.values(allocations).reduce((sum, amount) => sum + amount, 0)
    }, [allocations])

    const remaining = availableBalance - totalAllocated
    const canSubmit = Boolean(
        remaining >= 0
        && totalAllocated > 0
        && hasMembers
        && walletId
    )

    // Handle distribution submission
    const handleConfirmDistribution = async () => {
        if (!canSubmit || !milestoneId || !walletId) return

        const disbursements = Object.entries(allocations)
            .filter(([_, amount]) => amount > 0)
            .map(([userId, amount]) => ({
                userId,
                amount
            }))

        if (disbursements.length === 0) {
            toast.error('Vui lòng phân bổ tiền cho ít nhất một thành viên')
            return
        }

        setIsSubmitting(true)
        try {
            await disburse({
                milestoneId,
                walletId,
                disbursements
            })

            toast.success(`Đã phân bổ thành công ${formatVND(totalAllocated)}`)
            onDistributionSuccess?.()
        } catch (error) {
            console.error('Distribution error:', error)
            const message =
                axios.isAxiosError<{ message?: string } | undefined>(error) &&
                error.response?.data?.message
            toast.error(message || 'Có lỗi xảy ra khi phân bổ quỹ')
        } finally {
            setIsSubmitting(false)
            setIsConfirming(false)
        }
    }

    // Loading state
    if (isLoadingMembers || isLoadingWallet) {
        return (
            <Card className="h-full shadow-lg rounded-md border-2 flex flex-col overflow-hidden">
                <CardContent className="flex-1 flex items-center justify-center">
                    <Spinner />
                </CardContent>
            </Card>
        )
    }

    return (
        <Card className="h-full shadow-lg rounded-md border-2 flex flex-col overflow-hidden">
            <CardHeader className="border-b bg-white">
                <div className="flex items-center justify-between">
                    <div className="flex-1">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Users className="h-5 w-5 text-brand-green-teal" />
                            {milestone.title}
                        </CardTitle>
                        <CardDescription className="mt-1">
                            {milestone.description}
                        </CardDescription>
                    </div>
                </div>
                <div className="flex items-center gap-2 mt-2">
                    <Badge className="bg-green-100 text-green-800 border-green-300">
                        <DollarSign className="h-3 w-3 mr-1" />
                        Khả dụng: {formatVND(availableBalance)}
                    </Badge>
                </div>
            </CardHeader>

            <CardContent className="flex-1 overflow-y-auto p-6">
                {!hasMembers ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <div className="p-4 bg-blue-50 border-2 border-blue-200 rounded-full mb-4">
                            <Users className="h-8 w-8 text-blue-500" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                            Chưa có thành viên trong milestone này
                        </h3>
                        <p className="text-sm text-gray-600 max-w-md">
                            {userRole === UserRole.MENTOR
                                ? 'Cột mốc này chưa có mentor nào được thêm vào. Vui lòng thêm mentor trước khi thực hiện phân bổ quỹ.'
                                : 'Cột mốc này chưa có sinh viên nào được thêm vào. Vui lòng thêm sinh viên trước khi thực hiện phân bổ quỹ.'}
                        </p>
                    </div>
                ) : (
                    <DistributionTable
                        members={members}
                        totalFund={availableBalance}
                        allocations={allocations}
                        onAllocationChange={onAllocationChange}
                        currentUserId={currentUserId}
                        isReadOnly={false}
                    />
                )}
            </CardContent>

            <CardFooter className="border-t bg-gray-50 p-4 flex-col gap-3">
                <DistributionFooter
                    canSubmit={canSubmit}
                    isSubmitting={isSubmitting}
                    onSubmit={() => setIsConfirming(true)}
                />
            </CardFooter>

            <ConfirmDialog
                open={isConfirming}
                onOpenChange={(open) => { if (!isSubmitting) setIsConfirming(open) }}
                title="Xác nhận phân bổ quỹ"
                desc="Tiền được chuyển vào ví của từng thành viên ngay và không thể hoàn tác."
                cancelBtnText="Hủy"
                confirmText="Chuyển tiền"
                isLoading={isSubmitting}
                handleConfirm={handleConfirmDistribution}
            >
                <ul className="max-h-60 space-y-1 overflow-y-auto text-sm">
                    {members.filter((member) => (allocations[member.userId] ?? 0) > 0).map((member) => (
                        <li key={member.userId} className="flex justify-between gap-4">
                            <span>{member.fullName}</span>
                            <span className="font-mono">{formatVND(allocations[member.userId] ?? 0)}</span>
                        </li>
                    ))}
                </ul>
                <dl className="space-y-1 border-t pt-2 text-sm">
                    <div className="flex justify-between gap-4 font-semibold">
                        <dt>Tổng chuyển</dt>
                        <dd className="font-mono">{formatVND(totalAllocated)}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                        <dt>Còn lại trong quỹ</dt>
                        <dd className="font-mono">{formatVND(remaining)}</dd>
                    </div>
                </dl>
            </ConfirmDialog>
        </Card>
    )
}

