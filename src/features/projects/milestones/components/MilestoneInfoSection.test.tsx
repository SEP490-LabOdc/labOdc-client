import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MilestoneInfoSection } from './MilestoneInfoSection'

const show = (status: string) =>
    render(
        <MilestoneInfoSection
            milestone={{ status, startDate: '2020-01-01', endDate: '2020-02-01', budget: 1 } as never}
        />,
    )

describe('milestone overdue badge (#357)', () => {
    it('is hidden once the milestone is finished', () => {
        show('COMPLETED')

        expect(screen.queryByText('Quá hạn')).not.toBeInTheDocument()
    })

    it('stays on an unfinished one', () => {
        show('ON_GOING')

        expect(screen.getByText('Quá hạn')).toBeInTheDocument()
    })
})
