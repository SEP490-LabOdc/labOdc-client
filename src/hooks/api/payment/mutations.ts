import apiRequest from '@/shared/api/request.ts'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import type {
  PaymentDepositPayload,
  PaymentDepositResponse,
  PayMilestonePayload,
  PayMilestoneResponse,
} from './types'
import { milestoneKeys, projectKeys } from '@/features/projects'
import { walletKeys } from '@/features/wallet'

/**
 * Hook to create a payment deposit
 */
export function usePaymentDeposit() {
  return useMutation<PaymentDepositResponse, Error, PaymentDepositPayload>({
    mutationFn: async (payload: PaymentDepositPayload) => {
      const { data } = await apiRequest.post<PaymentDepositResponse>(
        '/api/v1/payment/deposit',
        payload
      )
      return data
    },
    onError: (error: Error) => {
      console.error('Payment deposit failed:', error)
      throw error
    },
  })
}


export function usePayMilestone() {
  const queryClient = useQueryClient()
  return useMutation<PayMilestoneResponse, Error, PayMilestonePayload>({
    mutationFn: async (payload: PayMilestonePayload) => {
      const { data } = await apiRequest.post<PayMilestoneResponse>(
        '/api/v1/payment/pay-milestone',
        payload
      )
      return data
    },
    // The money moved from the wallet to the milestone, so reload everything that shows either.
    onSuccess: (_, { projectId }) => {
      void queryClient.invalidateQueries({ queryKey: milestoneKeys.all })
      void queryClient.invalidateQueries({ queryKey: projectKeys.getProjectMilestones(projectId) })
      void queryClient.invalidateQueries({ queryKey: walletKeys.all })
      void queryClient.invalidateQueries({ queryKey: walletKeys.allMilestoneWallets })
    },
    onError: (error: Error) => {
      console.error('Pay milestone failed:', error)
      throw error
    },
  })
}