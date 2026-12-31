import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useAuthStore } from '@/shared/stores/authStore'
import { fakeTokenFor } from '@/test/fixtures'
import { renderPage } from '@/test/render-app'
import { http, HttpResponse } from 'msw'
import { API, server } from '@/test/server'
import { apiResponse } from '@/test/fixtures'
import CompanyApprovingForm from './CompanyApprovingForm'

const checkList = {
    id: 't1', name: 'Mẫu', description: 'Kiểm tra', entityType: 'COMPANY', createdAt: '',
    groups: [{
        id: 'g1', title: 'Hồ sơ',
        items: [
            { id: 'i1', content: 'Giấy phép', required: true, displayOrder: 1 },
            { id: 'i2', content: 'Mã số thuế', required: true, displayOrder: 2 },
        ],
    }],
}

describe('company approval (#377)', () => {
    it('says how many required items block the approval, and updates it', async () => {
        server.use(http.get(`${API}/api/v1/*`, () => HttpResponse.json(apiResponse({ id: 'u1', role: 'LAB_ADMIN' }))))
        useAuthStore.getState().setTokens(fakeTokenFor('LAB_ADMIN'), 'fake-refresh-token')
        const { user } = renderPage(() => <CompanyApprovingForm checkList={checkList} />, '/lab-admin/companies/c1')

        expect(await screen.findByText(/Còn thiếu 2 mục bắt buộc/)).toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Phê duyệt' })).toBeDisabled()

        for (const box of screen.getAllByRole('checkbox')) await user.click(box)

        expect(screen.queryByText(/Còn thiếu/)).not.toBeInTheDocument()
        expect(screen.getByRole('button', { name: 'Phê duyệt' })).toBeEnabled()
    })
})
