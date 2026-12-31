/** ---------- Response Types (Backend Wrapper) ---------- */
export interface ApiResponse<T> {
  success: boolean
  message: string | null
  data: T
  errorCode: string | null
  timestamp: string
}

export interface PageData<T> {
  data: T[]
  totalElements: number
  totalPages: number
  currentPage: number
  hasNext: boolean
  hasPrevious: boolean
}

/** ---------- Domain Types ---------- */
export interface ChecklistItem {
  id: string
  content: string
  displayOrder: number
  required: boolean
  isDeleted: boolean // ✅ NEW
}

export interface ChecklistGroup {
  id: string
  title: string
  displayOrder: number
  items: ChecklistItem[]
}

export interface Checklist {
  id: string
  name: string
  description: string
  entityType: string
  createdAt: string
  groups: ChecklistGroup[]
}

/** ---------- Create/Update Payload Types ---------- */
export interface CreateChecklistItemPayload {
  content: string
  displayOrder: number
  required: boolean
  isDeleted?: boolean // ✅ NEW
}

export interface CreateChecklistGroupPayload {
  title: string
  displayOrder: number
  items: CreateChecklistItemPayload[]
}

export interface CreateChecklistPayload {
  name: string
  description: string
  entityType: string
  groups: CreateChecklistGroupPayload[]
}

export interface UpdateChecklistPayload extends CreateChecklistPayload {
  id: string
}

/** ---------- Search Payload ---------- */
export interface ChecklistSearchPayload {
  filters: Array<{
    key: string
    operator: string
    value: string
    valueTo?: Record<string, unknown>
  }>
  sorts?: Array<{
    key: string
    direction: 'ASC' | 'DESC'
  }>
  page: number
  size: number
}
