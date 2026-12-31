export interface WithdrawalFilter {
    status: string
    fromDate: string | undefined
    toDate: string | undefined
    page: number
    size: number
}