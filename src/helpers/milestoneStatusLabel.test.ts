import { describe, expect, it } from 'vitest'
import { MILESTONE_STATUS_LABEL as BADGE_LABEL } from '@/helpers/milestone'
import { MILESTONE_STATUS_LABEL as STATUS_LABEL } from '@/helpers/status'
import { MilestoneStatus } from '@/hooks/api/milestones'

// APPROVED CHANGE (#178): the money is held, not paid out.
describe('milestone status labels', () => {
    it.each([
        ['helpers/milestone', BADGE_LABEL],
        ['helpers/status', STATUS_LABEL],
    ])('%s says PAID money is deposited', (_name, labels) => {
        expect(labels[MilestoneStatus.PAID]).toBe('Đã ký quỹ')
    })
})
