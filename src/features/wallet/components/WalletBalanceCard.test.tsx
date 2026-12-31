import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { WalletBalanceCard } from './WalletBalanceCard'

describe('wallet total (#360)', () => {
    it('does not say the whole total can be withdrawn', () => {
        render(<WalletBalanceCard availableBalance={0} pendingBalance={5000} onWithdraw={() => {}} onBankAccount={() => {}} />)

        expect(screen.getByText('Gồm cả tiền đang chờ')).toBeInTheDocument()
        expect(screen.queryByText('Có thể rút tiền')).not.toBeInTheDocument()
    })
})
