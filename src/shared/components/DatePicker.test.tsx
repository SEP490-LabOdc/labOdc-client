import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DatePicker } from './DatePicker'

// #366
describe('DatePicker', () => {
    it('opens on the first month with an allowed day and closes after a choice', async () => {
        const onSelect = vi.fn()
        const user = userEvent.setup()
        render(<DatePicker selected={undefined} onSelect={onSelect} minDate={new Date(2031, 0, 31, 12)} />)

        await user.click(screen.getByRole('button', { name: /Chọn ngày/ }))
        const day = new Date(2031, 1, 15).toLocaleDateString()
        await user.click(document.querySelector(`button[data-day="${day}"]`)!)

        expect(onSelect).toHaveBeenCalledWith(new Date(2031, 1, 15))
        expect(screen.queryByRole('grid')).not.toBeInTheDocument()
    })
})
