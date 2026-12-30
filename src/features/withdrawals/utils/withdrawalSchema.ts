import { WithdrawalStatus } from '@/features/withdrawals/api/enums'
import { z } from 'zod'


export const WITHDRAWAL_STATUS_LABEL: Record<string, string> = {
    [WithdrawalStatus.PENDING]: 'Chờ duyệt',
    [WithdrawalStatus.APPROVED]: 'Đã duyệt',
    [WithdrawalStatus.REJECTED]: 'Đã từ chối',
    [WithdrawalStatus.PROCESSED]: 'Đã xử lý',
    [WithdrawalStatus.SUBMITTED]: 'Đã thanh toán',
}

export const WITHDRAWAL_STATUS_OPTIONS = Object.entries(WITHDRAWAL_STATUS_LABEL).map(
    ([value, label]) => ({ value, label })
)

export const withdrawalRequestItemSchema = z.object({
    id: z.string().uuid(),
    userId: z.string().uuid(),
    fullName: z.string(),
    email: z.string(),
    avatarUrl: z.string().nullable().optional(),

    walletId: z.string().uuid(),
    amount: z.number(),
    bankInfo: z.object({
        bankName: z.string().optional(),
        accountNumber: z.string().optional(),
        accountHolder: z.string().optional(),
        additionalProp1: z.string().optional(),
        additionalProp2: z.string().optional(),
        additionalProp3: z.string().optional(),
    }).catchall(z.unknown()),
    status: z.string(),
    adminNote: z.string().nullable().optional(),
    scheduledAt: z.string().nullable().optional(),
    processedAt: z.string().nullable().optional(),
    createdAt: z.string(),
    updatedAt: z.string(),
})

export type WithdrawalRequestItem = z.infer<typeof withdrawalRequestItemSchema>