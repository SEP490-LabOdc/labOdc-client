import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { apiResponse } from './fixtures'
import { renderApp } from './render-app'
import { API, server } from './server'

vi.mock('@react-oauth/google', () => import('./googleOAuth'))

// The public company registration pages open (#199).

const PAGES = [
    ['/company-register', /Đăng ký tài khoản doanh nghiệp/],
    ['/company-register-success', /Chào mừng đến với LabOdc!/],
    ['/company-register/update?token=test', /Chào mừng đến với LabOdc/],
    ['/verify-otp', /Bảo mật là ưu tiên hàng đầu/],
] as const

describe.each(PAGES)('%s', (path, text) => {
    it('opens', async () => {
        server.use(
            http.get(`${API}/*`, () => HttpResponse.json(apiResponse({}))),
            http.get('https://provinces.open-api.vn/*', () => HttpResponse.json([])),
        )

        renderApp(path, { signedIn: false })

        expect((await screen.findAllByText(text, {}, { timeout: 3000 })).length).toBeGreaterThan(0)
    })
})
