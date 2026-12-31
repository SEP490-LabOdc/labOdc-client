import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Row } from '@tanstack/react-table'
import { renderPage } from '@/test/render-app'
import type { Project } from '../utils/projectSchema'
import { DataTableRowActions } from './DataTableRowActions'

// #359: "Xóa" did nothing.
describe('company project row menu', () => {
    it('offers only actions that do something', async () => {
        const row = { original: { id: 'p1', status: 'ON_GOING' } } as Row<Project>
        const { user } = renderPage(() => <DataTableRowActions row={row} />, '/company-manage/projects')

        await user.click(await screen.findByRole('button', { name: 'Mở menu' }))

        expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Xem chi tiết'])
    })
})
