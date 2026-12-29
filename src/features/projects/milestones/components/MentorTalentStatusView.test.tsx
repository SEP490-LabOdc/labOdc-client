import { cleanup, render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MilestoneStatus } from '@/features/projects/milestones/api'
import { formatVND } from '@/shared/lib/currency'
import { MentorTalentStatusView } from './MentorTalentStatusView'

// Meanings from business-flows.md "Milestone money" and the glossary (Giải ngân = release).
// The patterns accept several phrasings, so they do not fix the new wording.
const SAYS_RECEIVED = /đã (nhận|được chuyển|chuyển|giải ngân)/i
const SAYS_DEPOSITED = /(đã (được )?(ký quỹ|nạp)|(ký quỹ|nạp tiền) thành công)/i
const SAYS_RELEASE = /(giải ngân|phân bổ)/i
const SAYS_WAITING_DEPOSIT = /chờ (doanh nghiệp )?(ký quỹ|nạp)/i
// The money goes to the leader wallet and this screen does not know the viewer's amount.
const SAYS_RELEASED = /đã (được )?(giải ngân|phân bổ|chuyển)|(giải ngân|phân bổ) thành công/i
const SAYS_VIEWER_RECEIVED = /đã (được )?nhận|bạn (đã )?(được )?(nhận|chuyển)/i
const STATES_AN_AMOUNT = /\d/

// "student" is the account role USER (glossary).
const VIEWERS = [
    ['mentor', 'MENTOR'],
    ['student', 'USER'],
] as const

const NOT_RELEASED = [
    MilestoneStatus.PENDING,
    MilestoneStatus.PENDING_START,
    MilestoneStatus.UPDATE_REQUIRED,
    MilestoneStatus.ON_GOING,
    MilestoneStatus.PENDING_COMPLETED,
    MilestoneStatus.COMPLETED,
]

function textFor(status: MilestoneStatus, userRole: string) {
    cleanup()
    const { container } = render(
        <MentorTalentStatusView
            status={status}
            userRole={userRole}
            mentorShare={2_000_000}
            formatVND={formatVND}
        />,
    )
    return container.textContent ?? ''
}

describe.each(VIEWERS)('milestone money status seen by a %s', (_name, role) => {
    it.each(NOT_RELEASED)('%s does not claim the money was received', (status) => {
        const text = textFor(status, role)

        expect(text).not.toBe('')
        expect(text).not.toMatch(SAYS_RECEIVED)
    })

    // APPROVED CHANGE (#178): the company has already approved the work.
    it('COMPLETED waits for the company to deposit', () => {
        const text = textFor(MilestoneStatus.COMPLETED, role)

        expect(text).toContain('Chờ doanh nghiệp nạp tiền')
        expect(text).not.toMatch(/xem xét|chờ duyệt/i)
    })

    // APPROVED CHANGE (#178)
    it('PAID does not claim the money was received', () => {
        expect(textFor(MilestoneStatus.PAID, role)).not.toMatch(SAYS_RECEIVED)
    })

    // APPROVED CHANGE (#178)
    it('PAID says the money is deposited and waits for release', () => {
        const text = textFor(MilestoneStatus.PAID, role)

        expect(text).toMatch(SAYS_DEPOSITED)
        expect(text).toMatch(SAYS_RELEASE)
        expect(text).not.toMatch(SAYS_WAITING_DEPOSIT)
    })

    // APPROVED CHANGE (#178)
    it('DISTRIBUTED says the money was received', () => {
        const text = textFor(MilestoneStatus.DISTRIBUTED, role)

        expect(text).toMatch(SAYS_RECEIVED)
        expect(text).not.toMatch(SAYS_WAITING_DEPOSIT)
    })

    // APPROVED CHANGE (#178)
    it('DISTRIBUTED says the money was released', () => {
        expect(textFor(MilestoneStatus.DISTRIBUTED, role)).toMatch(SAYS_RELEASED)
    })

    // APPROVED CHANGE (#178)
    it('DISTRIBUTED does not claim the viewer received money', () => {
        const text = textFor(MilestoneStatus.DISTRIBUTED, role)

        expect(text).not.toBe('')
        expect(text).not.toMatch(SAYS_VIEWER_RECEIVED)
    })

    // APPROVED CHANGE (#178)
    it('DISTRIBUTED states no amount', () => {
        const text = textFor(MilestoneStatus.DISTRIBUTED, role)

        expect(text).not.toBe('')
        expect(text).not.toMatch(STATES_AN_AMOUNT)
    })
})
