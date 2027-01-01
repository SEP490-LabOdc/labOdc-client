import type { ComponentProps } from 'react'
import React, { useEffect, useMemo } from 'react'
import { Wallet } from 'lucide-react'
import { usePermission } from '@/shared/hooks/usePermission'
import { WalletBalanceCard } from './WalletBalanceCard'
import { WalletTransactionHistory } from './WalletTransactionHistory'
import { WithdrawDialog } from './WithdrawDialog'
import { BankAccountDialog } from './BankAccountDialog'
import { BankAccountListDialog } from './BankAccountListDialog'
import { DepositDialog } from './DepositDialog'
import { PaymentSuccessDialog } from './PaymentSuccessDialog'
import { PaymentFailureDialog } from './PaymentFailureDialog'
import { useUser } from '@/features/users'
import { useGetMyWallet, useDeleteBankInfo, useCreateBankInfo, useWithdraw } from '@/features/wallet/api'
import { useGetMyTransactions } from '@/features/my-transactions'
import { Sort } from '@/shared/api/types'
import { useSearch, useNavigate } from '@tanstack/react-router'
import { Button } from '@/shared/components/ui/button'
import { Main } from '@/shared/components/Main'
import { toast } from 'sonner'
import { usePopUp } from '@/shared/hooks/usePopUp'
import { ROLE } from '@/shared/config/constants'
import { useGetBanks } from '@/features/wallet/api/banks'
import type { BankListResponse } from '@/features/wallet/api/banks/types'


export const MyWalletPage: React.FC = () => {
    const { user, isCompany } = usePermission()
    const { user: userProfile } = useUser()
    const navigate = useNavigate()

    // Get search params from URL (callback params)
    const search = useSearch({ strict: false }) as {
        code?: string
        id?: string
        cancel?: string
        status?: string
        orderCode?: string
    }

    // Use usePopUp for dialogs
    const { popUp, handlePopUpOpen, handlePopUpClose } = usePopUp<{
        withdraw: undefined
        bankAccount: ComponentProps<typeof BankAccountDialog>['currentAccount']
        bankAccountList: undefined
        deposit: undefined
        paymentSuccess: { orderCode?: string; amount?: number }
        paymentFailure: { orderCode?: string; errorCode?: string; isCancelled: boolean }
    }>([
        'withdraw',
        'bankAccount',
        'bankAccountList',
        'deposit',
        'paymentSuccess',
        'paymentFailure'
    ])

    // Fetch wallet data from API
    const { data: walletResponse, isError: isWalletError, refetch: refetchWallet } = useGetMyWallet()

    // Fetch 5 newest transactions
    const { data: transactionsResponse, isLoading: isLoadingTransactions } = useGetMyTransactions({
        page: 0,
        size: 5,
        sortBy: 'createdAt',
        sortDir: Sort.DESC
    })

    // Bank info mutations
    const createBankInfoMutation = useCreateBankInfo()
    const deleteBankInfoMutation = useDeleteBankInfo()
    const withdrawMutation = useWithdraw()
    const { data: bankRes } = useGetBanks();

    const safeBankRes: BankListResponse = bankRes ?? {
        code: '',
        desc: '',
        data: [],
    }

    // Handle payment callback
    useEffect(() => {
        if (search.code || search.status || search.cancel) {
            // Check if payment was successful
            if (search.code === '00' && search.status !== 'CANCELLED' && !search.cancel) {
                handlePopUpOpen('paymentSuccess', {
                    orderCode: search.orderCode,
                    amount: undefined // Could be extracted from URL if available
                })
                // Refetch wallet data to update balance
                refetchWallet()
            } else {
                const isCancelled = search.cancel === 'true' || search.status === 'CANCELLED'
                handlePopUpOpen('paymentFailure', {
                    orderCode: search.orderCode,
                    errorCode: search.code,
                    isCancelled
                })
            }

            // Clear URL params after showing notification
            const url = new URL(window.location.href)
            url.searchParams.delete('code')
            url.searchParams.delete('id')
            url.searchParams.delete('cancel')
            url.searchParams.delete('status')
            url.searchParams.delete('orderCode')
            navigate({
                to: url.pathname,
                replace: true,
            })
        }
    }, [search.code, search.id, search.cancel, search.status, search.orderCode, navigate, refetchWallet, handlePopUpOpen])

    // Use API data if available, otherwise fallback to mock data
    const availableBalance = walletResponse?.data?.balance ?? 0
    const pendingBalance = walletResponse?.data?.heldBalance ?? 0

    // Map transactions from API response
    const transactions = useMemo(() => {
        const transactionsData = transactionsResponse?.data?.data || transactionsResponse?.data.data || []
        return transactionsData
    }, [transactionsResponse])

    // Get bank accounts from API response and map to UI format
    const bankAccounts = useMemo(() => {
        const bankInfos = walletResponse?.data?.bankInfos || []
        return bankInfos.map(bankInfo => ({
            bankName: bankInfo.bankName,
            accountNumber: bankInfo.accountNumber,
            accountHolder: bankInfo.accountHolderName, // Map accountHolderName to accountHolder
            bin: bankInfo.bin
        }))
    }, [walletResponse?.data?.bankInfos])

    const handleWithdraw = async (payload: {
        amount: number
        bankAccount: {
            bankName: string
            accountNumber: string
            accountHolder: string
            bin: string
        }
    }) => {
        const { amount, bankAccount } = payload

        // A failure reaches WithdrawDialog, which shows the messages.
        await withdrawMutation.mutateAsync({
            amount,
            bankName: bankAccount.bankName,
            accountNumber: bankAccount.accountNumber,
            accountName: bankAccount.accountHolder,
            bin: bankAccount.bin
        })
    }

    const handleOpenBankAccountDialog = (account?: {
        bankName: string
        accountNumber: string
        accountHolder: string
        bin: string
    }) => {
        handlePopUpOpen('bankAccount', account)
    }

    const handleSaveBankAccount = async (account: {
        bankName: string
        accountNumber: string
        accountHolder: string
        bin: string
    }) => {
        await createBankInfoMutation.mutateAsync({
            bankName: account.bankName,
            accountNumber: account.accountNumber,
            accountHolderName: account.accountHolder, // Map accountHolder to accountHolderName
            bin: account.bin
        })
        // Refetch wallet data to get updated bankInfos
        refetchWallet()
    }

    const handleDeleteBankAccount = async (accountNumber: string) => {
        try {
            await deleteBankInfoMutation.mutateAsync(accountNumber)
            // Refetch wallet data to get updated bankInfos
            refetchWallet()
            toast.success('Xóa tài khoản ngân hàng thành công')
        } catch (error) {
            console.error('Error deleting bank account:', error)
            toast.error('Có lỗi xảy ra khi xóa tài khoản ngân hàng')
        }
    }

    // Navigate to my-transactions page based on user role
    const handleViewAllTransactions = () => {
        const role = user?.role
        let basePath = '/talent'

        if (role === ROLE.MENTOR) {
            basePath = '/mentor'
        } else if (role === ROLE.COMPANY) {
            basePath = '/company-manage'
        } else if (role === ROLE.SYSTEM_ADMIN || role === ROLE.LAB_ADMIN) {
            basePath = '/admin'
        }

        navigate({
            to: `${basePath}/my-transactions`,
        })
    }

    return (
        <Main>
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                                <Wallet className="h-8 w-8 text-brand-green-teal" />
                                Ví của tôi
                            </h1>
                            <p className="text-gray-500 mt-1">
                                Quản lý số dư và rút tiền về ngân hàng
                            </p>
                        </div>
                    </div>
                </div>

                {/* User Info Badge */}
                <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="font-medium">Người dùng:</span>
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full font-semibold">
                        {userProfile?.fullName || 'User'}
                    </span>
                    <span className="text-gray-500">•</span>
                    <span className="text-gray-500">
                        Role: {user?.role}
                    </span>
                </div>
                {/* Info Cards
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-white border rounded-md">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-green-100 rounded-full">
                                <Wallet className="h-5 w-5 text-green-700" />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Tổng thu nhập</p>
                                <p className="text-lg font-bold text-green-700">
                                    {formatVND(0)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 bg-white border rounded-md">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 rounded-full">
                                <Wallet className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Tổng đã rút</p>
                                <p className="text-lg font-bold text-blue-600">
                                    {formatVND(0)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="p-4 bg-white border rounded-md">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-orange-100 rounded-full">
                                <Wallet className="h-5 w-5 text-orange-700" />
                            </div>
                            <div>
                                <p className="text-xs text-gray-500">Đang xử lý</p>
                                <p className="text-lg font-bold text-orange-700">
                                    {formatVND(0)}
                                </p>
                            </div>
                        </div>
                    </div>
                </div> */}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Left Column - Balance Card */}
                    <div className="lg:col-span-1">
                        {/* A 0 in place of an error reads as lost money. A failed reload keeps the last balance. */}
                        {isWalletError && !walletResponse ? (
                            <div role="alert" className="space-y-3 rounded-md border border-red-200 bg-red-50 p-4 text-red-800">
                                <p className="font-semibold">Không tải được số dư</p>
                                <Button variant="outline" onClick={() => refetchWallet()}>Thử lại</Button>
                            </div>
                        ) : (
                            <WalletBalanceCard
                                availableBalance={availableBalance}
                                pendingBalance={pendingBalance}
                                onWithdraw={() => handlePopUpOpen('withdraw')}
                                onBankAccount={() => handlePopUpOpen('bankAccountList')}
                                onDeposit={() => handlePopUpOpen('deposit')}
                                isCompany={isCompany}
                            />
                        )}
                    </div>

                    {/* Right Column - Transaction History */}
                    <div className="lg:col-span-2">
                        <WalletTransactionHistory
                            transactions={transactions}
                            isLoading={isLoadingTransactions}
                            onViewAll={handleViewAllTransactions}
                        />
                    </div>
                </div>
            </div>

            {/* Withdraw Dialog */}
            <WithdrawDialog
                isOpen={popUp.withdraw.isOpen}
                onClose={() => handlePopUpClose('withdraw')}
                availableBalance={availableBalance}
                bankAccounts={bankAccounts}
                onConfirm={handleWithdraw}
                bankRes={bankRes || safeBankRes}
            />

            {/* Bank Account List Dialog */}
            <BankAccountListDialog
                isOpen={popUp.bankAccountList.isOpen}
                onClose={() => handlePopUpClose('bankAccountList')}
                accounts={bankAccounts}
                onAdd={() => {
                    handlePopUpClose('bankAccountList')
                    handleOpenBankAccountDialog()
                }}
                onEdit={(account) => {
                    handlePopUpClose('bankAccountList')
                    handleOpenBankAccountDialog(account)
                }}
                onDelete={handleDeleteBankAccount}
                isDeleting={deleteBankInfoMutation.isPending}
                bankRes={bankRes || safeBankRes}
            />

            {/* Bank Account Dialog */}
            <BankAccountDialog
                isOpen={popUp.bankAccount.isOpen}
                onClose={() => handlePopUpClose('bankAccount')}
                currentAccount={popUp.bankAccount.data}
                onSave={handleSaveBankAccount}
                bankRes={bankRes || safeBankRes}
            />

            {/* Deposit Dialog - Only for Company */}
            {isCompany && user?.userId && (
                <DepositDialog
                    isOpen={popUp.deposit.isOpen}
                    onClose={() => handlePopUpClose('deposit')}
                />
            )}

            {/* Payment Success Dialog */}
            <PaymentSuccessDialog
                isOpen={popUp.paymentSuccess.isOpen}
                onClose={() => handlePopUpClose('paymentSuccess')}
                orderCode={popUp.paymentSuccess.data?.orderCode}
                amount={popUp.paymentSuccess.data?.amount}
            />

            {/* Payment Failure Dialog */}
            <PaymentFailureDialog
                isOpen={popUp.paymentFailure.isOpen}
                onClose={() => handlePopUpClose('paymentFailure')}
                onRetry={() => {
                    handlePopUpClose('paymentFailure')
                    handlePopUpOpen('deposit')
                }}
                orderCode={popUp.paymentFailure.data?.orderCode}
                errorCode={popUp.paymentFailure.data?.errorCode}
                isCancelled={popUp.paymentFailure.data?.isCancelled}
            />
        </Main>
    )
}

export default MyWalletPage

