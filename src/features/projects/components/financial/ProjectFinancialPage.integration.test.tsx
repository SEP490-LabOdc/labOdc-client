import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { apiResponse, fakeTokenFor } from '@/test/fixtures'
import { renderApp } from '@/test/render-app'
import { API, server } from '@/test/server'
import { mockOtherPages, mockSession } from '@/test/systemTemplates'

const transaction = (id: string, extra: object) => ({
    id,
    refId: `ref-${id}`,
    amount: 100000,
    createdAt: '2026-03-05T08:09:00',
    status: 'SUCCESS',
    ...extra,
})

describe('project financial page', () => {
    it('lists the transactions of the first page, signed by their direction', async () => {
        let search = ''
        mockOtherPages()
        mockSession('MENTOR')
        server.use(
            http.get(`${API}/api/v1/transactions/project/p1`, ({ request }) => {
                search = new URL(request.url).search
                return HttpResponse.json(
                    apiResponse({
                        data: [
                            transaction('1', {
                                description: 'Tiền ra thử',
                                type: 'MILESTONE_PAYMENT',
                                direction: 'DEBIT',
                            }),
                            transaction('2', {
                                description: 'Tiền vào thử',
                                type: 'DISBURSEMENT',
                                direction: 'CREDIT',
                            }),
                        ],
                        totalPages: 1,
                    }),
                )
            }),
        )

        renderApp('/mentor/projects/p1/financials', { token: fakeTokenFor('MENTOR') })

        const out = await screen.findByText('Tiền ra thử', undefined, { timeout: 5000 })
        expect(out.closest('.grid')).toHaveTextContent(/-100\.000/)
        expect(screen.getByText('Tiền vào thử').closest('.grid')).toHaveTextContent(/\+100\.000/)
        expect(new URLSearchParams(search).get('page')).toBe('1')
    })

    // #342: the header is the project's own, and back returns to it.
    it('names the project and goes back to it, with no dead buttons', async () => {
        mockOtherPages()
        mockSession('MENTOR')
        server.use(
            http.get(`${API}/api/v1/transactions/project/p1`, () =>
                HttpResponse.json(apiResponse({ data: [], totalPages: 1 })),
            ),
            http.get(`${API}/api/v1/projects/p1`, () =>
                HttpResponse.json(apiResponse({ id: 'p1', title: 'Dự án thử' })),
            ),
        )
        const { user, router } = renderApp('/mentor/projects/p1/financials', {
            token: fakeTokenFor('MENTOR'),
        })

        expect(await screen.findByText('Dự án: Dự án thử', undefined, { timeout: 5000 })).toBeInTheDocument()
        expect(screen.queryByRole('button', { name: /Xuất|Tùy chọn ngày|Nạp thêm/ })).not.toBeInTheDocument()
        await user.click(screen.getByRole('button', { name: 'Quay lại Dự án' }))

        expect(router.state.location.pathname).toBe('/mentor/projects/p1')
    })
})
