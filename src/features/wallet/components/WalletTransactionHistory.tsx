import React from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/shared/components/ui/card'
import { Button } from '@/shared/components/ui/button'
import { Clock, History, Eye } from 'lucide-react'
import { Spinner } from '@/shared/components/ui/spinner'
import { getDirectionConfig, TransactionStatusBadge } from '@/features/my-transactions'
import { formatVND } from '@/shared/lib/currency'
import type { Transaction } from '@/features/my-transactions'

interface WalletTransactionHistoryProps {
    transactions: Transaction[]
    isLoading?: boolean
    onViewAll?: () => void
}

export const WalletTransactionHistory: React.FC<WalletTransactionHistoryProps> = ({
    transactions,
    isLoading = false,
    onViewAll
}) => {
    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-xl flex items-center gap-2">
                            <History className="h-6 w-6 text-brand-green-teal" />
                            Lịch sử Giao dịch
                        </CardTitle>
                        <CardDescription>
                            Theo dõi các khoản thu nhập và rút tiền
                        </CardDescription>
                    </div>
                    {onViewAll && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={onViewAll}
                            className="flex items-center gap-2"
                        >
                            <Eye className="h-4 w-4" />
                            Xem tất cả
                        </Button>
                    )}
                </div>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <Spinner className="w-10 h-10" />
                    </div>
                ) : transactions.length > 0 ? (
                    <div className="space-y-3">
                        {transactions.map((transaction) => {
                            const typeConfig = getDirectionConfig(transaction.direction)
                            const TypeIcon = typeConfig.icon

                            return (
                                <div
                                    key={transaction.id}
                                    className="flex items-center justify-between p-4 border rounded-md hover:bg-gray-50 transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2 ${typeConfig.bgColor} rounded-full`}>
                                            <TypeIcon className={`h-5 w-5 ${typeConfig.color}`} />
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <p className="font-semibold text-gray-900 text-sm">
                                                    {transaction.description}
                                                </p>
                                                <TransactionStatusBadge status={transaction.status} />
                                            </div>
                                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                                <Clock className="h-3 w-3" />
                                                <span>
                                                    {new Date(transaction.createdAt).toLocaleString('vi-VN')}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className={`text-lg font-bold ${typeConfig.color}`}>
                                            {typeConfig.sign}{formatVND(transaction.amount)}
                                        </p>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                ) : (
                    <div className="text-center py-12 text-gray-500">
                        <History className="h-16 w-16 mx-auto text-gray-300 mb-3" />
                        <p className="font-medium">Chưa có giao dịch nào</p>
                        <p className="text-sm mt-1">
                            Lịch sử giao dịch sẽ hiển thị ở đây khi bạn nhận hoặc rút tiền
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}

