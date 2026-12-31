import { getDirectionConfig, getTransactionTypeLabel } from '../utils/transactionDisplay'
import { TransactionStatusBadge } from './TransactionStatusBadge'
import { type ColumnDef } from '@tanstack/react-table'
import { DataTableColumnHeader } from '@/shared/components/data-table'
import { formatVND } from '@/shared/lib/currency'
import { formatDateTime } from '@/shared/lib/datetime'
import { LongText } from '@/shared/components/LongText'
import { type Transaction } from './MyTransactionsTable'
import { Clock } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { DataTableRowActions } from './DataTableRowActions'

export const myTransactionsColumns: ColumnDef<Transaction>[] = [
    {
        accessorKey: 'type',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Loại" />
        ),
        cell: ({ row }) => {
            const type = row.getValue('type') as Transaction['type']
            const typeConfig = getDirectionConfig(row.original.direction)
            const TypeIcon = typeConfig.icon

            return (
                <div className="flex items-center gap-2">
                    <div className={`p-2 ${typeConfig.bgColor} rounded-full`}>
                        <TypeIcon className={`h-4 w-4 ${typeConfig.color}`} />
                    </div>
                    <span className="text-sm font-medium">{getTransactionTypeLabel(type)}</span>
                </div>
            )
        },
        meta: { className: 'w-40' },
    },
    {
        accessorKey: 'description',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Mô tả" />
        ),
        cell: ({ row }) => {
            const transaction = row.original
            return (
                <div className="flex flex-col">
                    <LongText className="font-medium text-sm max-w-[300px]">
                        {transaction.description}
                    </LongText>
                    {transaction.metadata && (
                        <div className="mt-1 text-xs text-gray-500 space-y-0.5">
                            {transaction.metadata.milestoneName && (
                                <div>{transaction.metadata.milestoneName}</div>
                            )}
                            {transaction.metadata.projectName && (
                                <div>{transaction.metadata.projectName}</div>
                            )}
                            {transaction.metadata.fromUser && (
                                <div>Từ: {transaction.metadata.fromUser}</div>
                            )}
                            {transaction.metadata.bankAccount && (
                                <div>{transaction.metadata.bankAccount}</div>
                            )}
                        </div>
                    )}
                </div>
            )
        },
        meta: { className: 'min-w-[300px]' },
    },
    {
        accessorKey: 'amount',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Số tiền" />
        ),
        cell: ({ row }) => {
            const transaction = row.original
            const typeConfig = getDirectionConfig(transaction.direction)
            const amount = row.getValue('amount') as number

            return (
                <p className={cn('text-lg font-bold', typeConfig.color)}>
                    {typeConfig.sign}{formatVND(amount)}
                </p>
            )
        },
        meta: { className: 'w-80' },
    },
    {
        accessorKey: 'status',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Trạng thái" />
        ),
        cell: ({ row }) => {
            const status = row.getValue('status') as Transaction['status']
            return <TransactionStatusBadge status={status} />
        },
        filterFn: (row, id, value) => value.includes(row.getValue(id)),
        enableHiding: false,
    },
    {
        accessorKey: 'createdAt',
        header: ({ column }) => (
            <DataTableColumnHeader column={column} title="Thời gian" />
        ),
        cell: ({ row }) => {
            const date = row.getValue('createdAt') as string
            return (
                <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Clock className="h-3 w-3" />
                    <span>{formatDateTime(date)}</span>
                </div>
            )
        },
        meta: { className: 'w-48' },
    },
    {
        id: 'actions',
        cell: DataTableRowActions,
        enableHiding: false,
    },
]

