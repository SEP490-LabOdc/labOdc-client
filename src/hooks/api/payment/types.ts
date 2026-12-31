import type { ApiResponse } from '@/shared/api/types'

export interface PaymentDepositPayload {
  amount: number
  returnUrl: string
  cancelUrl: string
}

export interface PayMilestonePayload {
  milestoneId: string
  projectId: string
  milestoneTitle: string
  amount: number
}

/** The PayOS link to send the user to. */
export interface PaymentLink {
  bin?: string
  accountNumber?: string
  orderCode?: number
  amount?: number
  description?: string
  checkoutUrl?: string
  qrCode?: string
  status?: string
}

export type PaymentDepositResponse = ApiResponse<PaymentLink>

/** Paying from the wallet is done on the server, so the reply holds no data. */
export type PayMilestoneResponse = ApiResponse<null>
