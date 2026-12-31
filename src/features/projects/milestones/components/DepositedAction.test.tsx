import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DepositedAction } from './DepositedAction'

// #343: the box must not claim checks that nothing performs.
describe('DepositedAction', () => {
    it('warns that a release cannot be undone and claims no approval', () => {
        render(
            <DepositedAction
                amount={1000}
                canRelease
                isLoading={false}
                isLoadingPreview={false}
                onRelease={() => {}}
                formatVND={String}
            />,
        )

        expect(screen.getByText(/Giải ngân không thể hoàn tác/)).toBeInTheDocument()
        expect(screen.queryByText(/Đã phê duyệt báo cáo/)).not.toBeInTheDocument()
    })
})
