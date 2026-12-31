import type { ApiResponse } from '@/shared/api/types'

/**
 * Properties của system config (fee-distribution)
 */
/** A type alias, so it is assignable to `Record<string, unknown>`. */
export type FeeDistributionProperties = {
    systemFeeRate: number
    mentorShareRate: number
    talentShareRate: number
}

/**
 * System Config entity với generic properties
 */
export interface SystemConfig<T = Record<string, unknown>> {
    id: string
    createdAt: string
    updatedAt: string
    createdBy: string | null
    updatedBy: string | null
    isDeleted: boolean | null
    properties: T
    name: string
    description: string
}

/**
 * Type-safe config types
 */
export type FeeDistributionConfig = SystemConfig<FeeDistributionProperties>

/**
 * Paginated response cho system configs
 */
export interface SystemConfigsPageData {
    data: SystemConfig[]
    totalElements: number
    totalPages: number
    currentPage: number
    hasNext: boolean
    hasPrevious: boolean
}

export type SystemConfigsResponse = ApiResponse<SystemConfigsPageData>

/**
 * Payload để update system config với generic properties
 */
export interface UpdateSystemConfigPayload<T = Record<string, unknown>> {
    id: string
    properties: T
}

/**
 * Payload để tạo system config mới
 */
export interface CreateSystemConfigPayload<T = Record<string, unknown>> {
    name: string
    description: string
    properties: T
}

