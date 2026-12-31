import { describe, expect, it } from 'vitest'
import { MILESTONE_STATUS_LABEL as BADGE_LABEL } from '@/features/projects/milestones/utils/milestone'
import { MILESTONE_STATUS_LABEL as STATUS_LABEL } from '@/features/withdrawals/utils/status'
import { MilestoneStatus } from '@/features/projects'

// APPROVED CHANGE (#178): the money is held, not paid out.
describe('milestone status labels', () => {
    it.each([
        ['projects/milestones/utils/milestone', BADGE_LABEL],
        ['withdrawals/utils/status', STATUS_LABEL],
    ])('%s says PAID money is deposited', (_name, labels) => {
        expect(labels[MilestoneStatus.PAID]).toBe('Đã ký quỹ')
    })
})
