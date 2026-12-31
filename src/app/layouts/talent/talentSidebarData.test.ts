import { describe, expect, it } from 'vitest'
import { talentSidebarData } from './talentSidebarData'

describe('student menu', () => {
    it('starts with finding a project (#368)', () => {
        expect(talentSidebarData.navGroups[0]?.items[0]).toMatchObject({ title: 'Tìm dự án', url: '/projects' })
    })
})
