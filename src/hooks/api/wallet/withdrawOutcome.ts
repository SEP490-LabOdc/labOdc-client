import axios from 'axios'
import { isAlreadyShown } from '@/shared/api/queryClient'

// The gateway gave up waiting, so the server behind it may still have done the work.
const GATEWAY_FAILURE_STATUSES = new Set([502, 504])

/** True when a failed withdrawal may still have been accepted: no reply, or a gateway failure. */
export const isWithdrawOutcomeUnknown = (error: unknown): boolean => {
    // An announced failure is a session or refresh failure: the withdrawal itself was refused.
    if (!axios.isAxiosError(error) || isAlreadyShown(error)) return false
    return !error.response || GATEWAY_FAILURE_STATUSES.has(error.response.status)
}
