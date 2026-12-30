import type { WithdrawalFilter } from "./types"

export const withdrawalKeys = {
    all: ['withdrawal-requests'] as const,
    getWithdrawalRequests: (filters: WithdrawalFilter) => ['withdrawal-requests', filters] as const,
    getWithdrawalRequestById: (id: string) => ['withdrawal-requests', id] as const,
}