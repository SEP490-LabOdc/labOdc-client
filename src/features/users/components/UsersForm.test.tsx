import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { apiResponse } from '@/test/fixtures'
import { renderPage } from '@/test/render-app'
import { API, server } from '@/test/server'
import UsersForm from './UsersForm'

describe('create user (#373)', () => {
    it('reports an empty password under the field and sends nothing', async () => {
        let posts = 0
        server.use(
            http.get(`${API}/api/v1/*`, () => HttpResponse.json(apiResponse({ id: 'u1', role: 'SYSTEM_ADMIN' }))),
            http.post(`${API}/api/v1/*`, () => {
                posts += 1
                return HttpResponse.json(apiResponse(null))
            }),
        )
        const { user } = renderPage(() => <UsersForm mode="create" />, '/admin/users/create')

        await user.click(await screen.findByRole('button', { name: /Tạo|Lưu|Thêm/ }))

        expect(await screen.findByText('Vui lòng nhập mật khẩu')).toBeInTheDocument()
        expect(posts).toBe(0)
    })
})
