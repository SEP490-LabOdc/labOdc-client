import type { ApiResponse } from '@/shared/api/types'

export interface WalletData {
    id: string
    ownerId: string
    ownerType: string
    balance: number
    heldBalance: number
    currency: string
    status: string
    bankInfos: BankInfo[]
}
export interface BankInfo {
    bankName: string
    accountNumber: string
    accountHolderName: string
    bin: string
}

export type WalletResponse = ApiResponse<WalletData>

export interface WithdrawPayload {
    amount: number
    bankName: string
    accountNumber: string
    accountName: string
    bin: string
}

export interface BankInfoPayload {
    bankName: string
    accountNumber: string
    accountHolderName: string
    bin: string
}

export interface WithdrawResult {
    id: string
    walletId: string
    amount: number
    status: string
    createdAt: string
}
