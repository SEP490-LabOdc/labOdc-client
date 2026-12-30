import { useWithdrawal } from './WithdrawalProvider'
import { WithdrawalViewDialog } from './WithdrawalViewDialog'
import { WithdrawalApproveDialog } from './WithdrawalApproveDialog'
import { WithdrawalRejectDialog } from './WithdrawalRejectDialog'

export function WithdrawalDialogs() {
    const { currentRow } = useWithdrawal()

    if (!currentRow) return null

    return (
        <>
            <WithdrawalViewDialog />
            <WithdrawalApproveDialog />
            <WithdrawalRejectDialog />
        </>
    )
}