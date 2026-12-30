import Withdrawal from '@/features/withdrawals/components/WithdrawalPage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_authenticated/admin/withdrawal/')({
  component: Withdrawal,
})
