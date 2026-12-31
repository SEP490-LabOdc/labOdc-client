import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Button } from './button'

describe('Button', () => {
    it('renders its child as the element with asChild (#347)', () => {
        render(<Button asChild><a href="https://example.test">Trang web</a></Button>)

        expect(screen.getByRole('link', { name: 'Trang web' })).toHaveAttribute('data-slot', 'button')
    })

    it('shows the loading text and is disabled while loading', () => {
        render(<Button loading>Gửi</Button>)

        expect(screen.getByRole('button', { name: 'Đang gửi yêu cầu' })).toBeDisabled()
    })
})
