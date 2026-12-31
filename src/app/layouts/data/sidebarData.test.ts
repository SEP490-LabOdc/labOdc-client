import { describe, expect, it } from 'vitest'
import { labAdminSidebarData } from './sidebarData'

describe('lab admin menu', () => {
    it('opens the company update requests (#349)', () => {
        const items = labAdminSidebarData.navGroups.flatMap((group) => group.items)

        expect(items).toContainEqual(expect.objectContaining({ title: 'Quản lý yêu cầu', url: '/lab-admin/requests' }))
    })
})
