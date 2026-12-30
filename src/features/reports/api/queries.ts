import { useQuery } from '@tanstack/react-query'
import apiRequest from '@/shared/api/request'
import { reportKeys } from './queryKeys';
import type { Report } from './types'
import type { ApiResponse } from '@/shared/api/types'

const REPORTS_PAGE_SIZE = 10

type ReportsPayload = Report[] | { data?: Report[]; hasNext?: boolean; totalPages?: number }

// The screen pages, filters and counts on the client, so it needs every report.
// The paging fields of this endpoint are not confirmed, so none of them is required.
async function getAllReportsForLabAdmin(signal: AbortSignal): Promise<Report[]> {
    const reports = new Map<string, Report>()
    let firstPageLength = 0

    for (let page = 1; ; page++) {
        const { data } = await apiRequest.get<{ data?: ReportsPayload }>(
            `/api/v1/reports/for-lab-admin?page=${page}&size=${REPORTS_PAGE_SIZE}`,
            { signal }
        )
        const payload = data?.data
        const paging = Array.isArray(payload) ? undefined : payload
        const items = Array.isArray(payload) ? payload : (payload?.data ?? [])
        const countBefore = reports.size
        for (const report of items) reports.set(report.id, report)
        if (page === 1) firstPageLength = items.length

        // Also ends the loop when the API ignores `page` and repeats itself.
        const hasNothingNew = reports.size === countBefore
        const isLastPage =
            paging?.hasNext !== undefined || paging?.totalPages !== undefined
                ? paging.hasNext === false || page >= (paging.totalPages ?? Infinity)
                : items.length < Math.max(firstPageLength, REPORTS_PAGE_SIZE)

        if (hasNothingNew || isLastPage) return [...reports.values()]
    }
}

export function useGetReportsForLabAdmin() {
    return useQuery({
        queryKey: reportKeys.list(),
        queryFn: ({ signal }) => getAllReportsForLabAdmin(signal),
    })
}

export function useGetReportById(reportId: string) {
    return useQuery({
        queryKey: reportKeys.byId(reportId),
        queryFn: async () => {
            const { data } = await apiRequest.get<ApiResponse<Omit<Report, 'companyId' | 'companyName' | 'companyLogo' | 'companyEmail' | 'userCompanyId' | 'userCompanyEmail' | 'userCompanyAvatar'>>>(`/api/v1/reports/${reportId}`)
            return data
        },
        enabled: !!reportId,
    })
}

