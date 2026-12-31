import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderPage } from '@/test/render-app'
import { HeroSection } from './hero-section'

describe('home page buttons (#353)', () => {
    it('lead to company registration and to the process section', async () => {
        renderPage(HeroSection, '/')

        expect(await screen.findByRole('link', { name: /Đăng Dự án Ngay/ })).toHaveAttribute('href', '/company-register')
        expect(screen.getByRole('link', { name: 'Tìm hiểu Quy trình' })).toHaveAttribute('href', '#quy-trinh')
    })
})
