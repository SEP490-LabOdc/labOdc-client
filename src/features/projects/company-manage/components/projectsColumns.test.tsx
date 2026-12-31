import { describe, expect, it } from 'vitest'
import { projectsColumns } from './projectsColumns'

describe('company project table (#376)', () => {
    it('has no description column and keeps the budget', () => {
        const keys = projectsColumns.map((column) => (column as { accessorKey?: string }).accessorKey)

        expect(keys).not.toContain('description')
        expect(keys).toContain('budget')
    })
})
