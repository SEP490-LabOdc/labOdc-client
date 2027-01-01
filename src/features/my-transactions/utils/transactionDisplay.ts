import { ArrowDownLeft, ArrowUpRight, CheckCircle, Clock, XCircle } from 'lucide-react'
import { TransactionDirection, TransactionStatus, TransactionType } from '../api/enums'

export const TRANSACTION_TYPE_LABEL: Record<TransactionType, string> = {
    [TransactionType.DEPOSIT]: 'Nạp tiền',
    [TransactionType.WITHDRAWAL]: 'Rút tiền',
    [TransactionType.MILESTONE_PAYMENT]: 'Thanh toán cột mốc',
    [TransactionType.DISBURSEMENT]: 'Giải ngân',
    [TransactionType.ALLOCATION]: 'Phân bổ quỹ',
    [TransactionType.SYSTEM_FEE]: 'Phí hệ thống',
    [TransactionType.REFUND]: 'Hoàn tiền',
}

export const getTransactionTypeLabel = (type: string): string =>
    TRANSACTION_TYPE_LABEL[type as TransactionType] ?? 'Giao dịch'

/** The direction, not the type, says whether money came in or went out. */
export const getDirectionConfig = (direction: string) => {
    if (direction === TransactionDirection.CREDIT) {
        return { icon: ArrowDownLeft, color: 'text-green-700', bgColor: 'bg-green-100', sign: '+' }
    }
    if (direction === TransactionDirection.DEBIT) {
        return { icon: ArrowUpRight, color: 'text-red-600', bgColor: 'bg-red-100', sign: '-' }
    }
    return { icon: ArrowDownLeft, color: 'text-gray-600', bgColor: 'bg-gray-100', sign: '' }
}

export const TRANSACTION_STATUS_CONFIG: Record<TransactionStatus, { label: string; icon: typeof Clock; className: string }> = {
    [TransactionStatus.SUCCESS]: { label: 'Hoàn thành', icon: CheckCircle, className: 'bg-green-100 text-green-800 border-green-200' },
    [TransactionStatus.PENDING]: { label: 'Đang xử lý', icon: Clock, className: 'bg-orange-100 text-orange-800 border-orange-200' },
    [TransactionStatus.FAILED]: { label: 'Thất bại', icon: XCircle, className: 'bg-red-100 text-red-800 border-red-200' },
}
