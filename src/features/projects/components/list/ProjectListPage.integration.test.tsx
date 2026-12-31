import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { apiResponse } from '@/test/fixtures'
import { renderApp } from '@/test/render-app'
import { API, server } from '@/test/server'
import { mockOtherPages } from '@/test/systemTemplates'

const project = (name: string, skill: string) => ({
    projectId: name,
    projectName: name,
    description: '',
    startDate: '2026-01-01',
    endDate: '2026-03-01',
    currentApplicants: 0,
    mentors: [],
    skills: [{ id: skill, name: skill }],
})

describe('public project list (#352)', () => {
    it('searches every page by name and skill, counts the matches and clears', async () => {
        mockOtherPages()
        server.use(
            http.get(`${API}/api/v1/projects/hiring`, ({ request }) => {
                const page = new URL(request.url).searchParams.get('page')
                return HttpResponse.json(apiResponse(page === '1'
                    ? { data: [project('Dự án một', 'Java')], hasNext: true }
                    : { data: [project('Dự án hai', 'React')], hasNext: false }))
            }),
        )
        const { user } = renderApp('/projects', { signedIn: false })
        const search = await screen.findByPlaceholderText(/Tìm kiếm dự án/, {}, { timeout: 5000 })

        await user.type(search, 'react')

        expect(screen.getAllByText('Dự án hai').length).toBeGreaterThan(0)
        expect(screen.queryByText('Dự án một')).not.toBeInTheDocument()
        expect(screen.getByText(/Tìm thấy/)).toHaveTextContent('Tìm thấy 1 việc làm')

        await user.clear(search)
        await user.type(search, 'không có')
        await user.click(screen.getByRole('button', { name: 'Xóa Bộ Lọc' }))

        expect(screen.getByText(/Tìm thấy/)).toHaveTextContent('Tìm thấy 2 việc làm')
    })
})
