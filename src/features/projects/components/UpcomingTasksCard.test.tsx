import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { apiResponse } from '@/test/fixtures'
import { renderPage } from '@/test/render-app'
import { API, server } from '@/test/server'
import { UpcomingTasksCard } from './UpcomingTasksCard'

const ok = (data: unknown) => () => HttpResponse.json(apiResponse(data))

describe('upcoming tasks (#378)', () => {
    it('lists unfinished milestones of running projects, nearest first', async () => {
        server.use(
            http.get(`${API}/api/v1/projects/my-projects`, ok([{ id: 'p1', title: 'Dự án một', status: 'ON_GOING' }])),
            http.get(`${API}/api/v1/projects/p1/milestones`, ok([
                { id: 'm2', title: 'Sau', status: 'ON_GOING', endDate: '2030-02-01' },
                { id: 'm3', title: 'Xong', status: 'PAID', endDate: '2020-01-01' },
                { id: 'm1', title: 'Trước', status: 'ON_GOING', endDate: '2030-01-01' },
            ])),
            http.get(`${API}/api/v1/*`, ok({ id: 'u1', role: 'MENTOR' })),
        )
        renderPage(UpcomingTasksCard, '/mentor')

        await screen.findByText('Trước')
        expect(screen.getAllByRole('link').map((link) => link.querySelector('p')?.textContent)).toEqual(['Trước', 'Sau'])
    })

    it('says so when nothing is waiting', async () => {
        server.use(
            http.get(`${API}/api/v1/projects/my-projects`, ok([])),
            http.get(`${API}/api/v1/*`, ok({ id: 'u1', role: 'MENTOR' })),
        )
        renderPage(UpcomingTasksCard, '/mentor')

        expect(await screen.findByText('Không có cột mốc nào đang chờ.')).toBeInTheDocument()
    })
})
