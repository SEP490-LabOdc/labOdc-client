import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from '@/test/render-app'
import { mockOtherPages } from '@/test/systemTemplates'

describe('OTP page (#374)', () => {
    it('names the address and offers to correct it', async () => {
        mockOtherPages()
        renderApp('/verify-otp?companyEmail=cong%40example.test', { signedIn: false })

        expect(await screen.findByText('cong@example.test', {}, { timeout: 5000 })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Đăng ký lại' })).toHaveAttribute('href', '/company-register')
    })
})
