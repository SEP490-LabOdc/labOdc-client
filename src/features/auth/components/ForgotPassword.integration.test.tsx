import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { apiResponse } from '@/test/fixtures'
import { renderApp } from '@/test/render-app'
import { API, server } from '@/test/server'
import { mockOtherPages } from '@/test/systemTemplates'

// #346: ask for an OTP, then let the backend email a new password.

describe('forgot password', () => {
    it('sends the OTP, shows one message for a wrong one, then resets', async () => {
        const sent: unknown[] = []
        let fails = true
        mockOtherPages()
        server.use(
            http.post(`${API}/api/v1/otp/send`, async ({ request }) => {
                sent.push(await request.json())
                return HttpResponse.json(apiResponse(null))
            }),
            http.post(`${API}/api/v1/auth/reset-password`, async ({ request }) => {
                sent.push(await request.json())
                return fails
                    ? HttpResponse.json({ message: 'OTP không đúng.' }, { status: 400 })
                    : HttpResponse.json(apiResponse(null))
            }),
        )
        const { user } = renderApp('/forgot-password', { signedIn: false })

        await user.type(await screen.findByLabelText('Email của tài khoản', {}, { timeout: 5000 }), 'a@example.test')
        await user.click(screen.getByRole('button', { name: 'Gửi mã xác thực' }))
        await user.type(await screen.findByLabelText('Mã xác thực'), '123456')
        await user.click(screen.getByRole('button', { name: 'Đặt lại mật khẩu' }))

        expect(await screen.findAllByText('OTP không đúng.')).toHaveLength(1)
        fails = false
        await user.click(screen.getByRole('button', { name: 'Đặt lại mật khẩu' }))

        expect(await screen.findByText(/Mật khẩu mới đã được gửi đến/)).toBeInTheDocument()
        expect(sent).toEqual([
            { email: 'a@example.test' },
            { email: 'a@example.test', otp: '123456' },
            { email: 'a@example.test', otp: '123456' },
        ])
    })
})
