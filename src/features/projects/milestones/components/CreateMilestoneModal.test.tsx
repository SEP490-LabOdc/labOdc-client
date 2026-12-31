import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderPage } from '@/test/render-app'
import { CreateMilestoneModal } from './CreateMilestoneModal'

// #367
describe('CreateMilestoneModal budget share', () => {
    it('names the base of the percentage and starts empty', async () => {
        const project = { budget: 120_000_000, remainingBudget: 48_000_000 }
        const { user } = renderPage(
            () => (
                <CreateMilestoneModal
                    open
                    onOpenChange={() => {}}
                    projectId="p1"
                    projectData={project as never}
                />
            ),
            '/mentor/projects/p1',
        )

        const input = await screen.findByLabelText('% của ngân sách còn lại (48.000.000 VND)')
        expect(input).toHaveValue(null)
        await user.type(input, '20')
        expect((input as HTMLInputElement).value).toBe('20')
    })
})
