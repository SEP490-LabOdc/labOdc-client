/** ---------- Query Keys ---------- */
export const checklistKeys = {
  all: () => ['company-checklists'] as const,
  lists: () => [...checklistKeys.all(), 'list'] as const,
  list: (page: number, limit: number, entityType?: string) =>
    [...checklistKeys.lists(), { page, limit, entityType }] as const,
  details: () => [...checklistKeys.all(), 'detail'] as const,
  detail: (id: string) => [...checklistKeys.details(), id] as const,
}
