import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { Button } from '@/shared/components/ui/button'
import { Badge } from '@/shared/components/ui/badge'
import { Wallet, DollarSign, Clock, TrendingUp, CreditCard, Plus } from 'lucide-react'
import { formatVND } from '@/shared/lib/currency'

interface WalletBalanceCardProps {
    availableBalance: number
    pendingBalance: number
    onWithdraw: () => void
    onBankAccount: () => void
    onDeposit?: () => void
    isCompany?: boolean
}

export const WalletBalanceCard: React.FC<WalletBalanceCardProps> = ({
    availableBalance,
    pendingBalance,
    onWithdraw,
    onBankAccount,
    onDeposit,
    isCompany = false
}) => {
    const totalBalance = availableBalance + pendingBalance

    return (
        <Card className="border-2 border-brand-green-teal">
            <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                    <Wallet className="h-6 w-6 text-brand-green-teal" />
                    Tổng quan Ví
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 flex flex-col gap-2">
                {/* Tổng số dư */}
                <div className="p-6 bg-linear-to-r from-[#1f7167] to-[#264653] rounded-md text-white">
                    <div className="flex items-center justify-between mb-2">
                        <p className="text-sm font-medium opacity-90">Tổng số dư</p>
                        <TrendingUp className="h-5 w-5 opacity-75" />
                    </div>
                    <p className="text-4xl font-bold mb-4">{formatVND(totalBalance)}</p>
                    <div className="flex items-center gap-2">
                        <Badge className="bg-white/20 text-white border-white/30 hover:bg-white/30">
                            {totalBalance > 0 ? 'Gồm cả tiền đang chờ' : 'Chưa có tiền'}
                        </Badge>
                    </div>
                </div>

                {/* Số dư khả dụng */}
                <div className="p-4 bg-green-50 border-2 border-green-200 rounded-md">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="p-2 bg-green-100 rounded-full">
                            <DollarSign className="h-4 w-4 text-green-700" />
                        </div>
                        <p className="text-sm font-semibold text-green-800">Khả dụng</p>
                    </div>
                    <p className="text-2xl font-bold text-green-700">
                        {formatVND(availableBalance)}
                    </p>
                    <p className="text-xs text-green-700 mt-1">Có thể rút ngay</p>
                </div>

                {/* Số dư chờ */}
                <div className="p-4 bg-orange-50 border-2 border-orange-200 rounded-md">
                    <div className="flex items-center gap-2 mb-2">
                        <div className="p-2 bg-orange-100 rounded-full">
                            <Clock className="h-4 w-4 text-orange-700" />
                        </div>
                        <p className="text-sm font-semibold text-orange-800">Đang chờ</p>
                    </div>
                    <p className="text-2xl font-bold text-orange-700">
                        {formatVND(pendingBalance)}
                    </p>
                    <p className="text-xs text-orange-700 mt-1">Đang xử lý</p>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-3">
                    {isCompany && onDeposit && (
                        <Button
                            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                            onClick={onDeposit}
                        >
                            <Plus className="h-4 w-4 mr-2" />
                            Nạp tiền
                        </Button>
                    )}
                    <div className="flex gap-3">
                        <Button
                            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                            disabled={availableBalance <= 0}
                            onClick={onWithdraw}
                        >
                            <Wallet className="h-4 w-4 mr-2" />
                            Rút tiền
                        </Button>
                        <Button
                            variant="outline"
                            className="flex-1 border-brand-green-teal text-brand-green-teal hover:bg-brand-green-teal/10"
                            onClick={onBankAccount}
                        >
                            <CreditCard className="h-4 w-4 mr-2" />
                            Tài khoản NH
                        </Button>
                    </div>
                </div>

                {/* Info Note */}
                {availableBalance <= 0 && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
                        <p className="text-xs text-blue-800">
                            <strong>Lưu ý:</strong> Số dư khả dụng của bạn hiện đang là 0.
                            Bạn cần nhận tiền từ Milestone hoặc Leader trước khi có thể rút.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card >
    )
}

