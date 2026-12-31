import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { fakeBankAccounts, fakeBankList } from '@/test/fixtures'
import { typeByKey } from '@/test/render-app'
import { WithdrawDialog } from './WithdrawDialog'

function renderDialog({
    availableBalance = 1_000_000,
    bankAccounts = fakeBankAccounts,
} = {}) {
    const onConfirm = vi.fn(async () => {})
    render(
        <WithdrawDialog
            isOpen
            onClose={() => {}}
            availableBalance={availableBalance}
            bankAccounts={bankAccounts}
            onConfirm={onConfirm}
            bankRes={fakeBankList}
        />,
    )
    return { user: userEvent.setup(), onConfirm }
}

const amountInput = () => screen.getByRole('textbox', { name: 'Số tiền muốn rút (VND)' })
const confirmButton = () => screen.getByRole('button', { name: 'Xác nhận rút tiền' })
const percentButton = (label: string) => screen.getByRole('button', { name: label })

/** Pastes over the whole field. */
async function paste(user: ReturnType<typeof userEvent.setup>, text: string) {
    await user.tripleClick(amountInput())
    await user.paste(text)
}

describe('WithdrawDialog', () => {
    it('shows the balance, the minimum and the first bank account, with confirm disabled', () => {
        renderDialog()

        expect(screen.getByText('Số dư khả dụng:').parentElement).toHaveTextContent('1.000.000 VND')
        expect(screen.getByText('Số tiền tối thiểu: 50.000 VND')).toBeInTheDocument()
        expect(screen.getByRole('combobox')).toHaveValue('0000000001')
        expect(screen.getByText('TestA – Ngân hàng Thử Nghiệm A')).toBeInTheDocument()
        expect(amountInput()).toHaveValue('0 VND')
        expect(confirmButton()).toBeDisabled()
    })

    it.each([
        ['25%', '250.000 VND', 250_000],
        ['50%', '500.001 VND', 500_001],
        ['75%', '750.002 VND', 750_002],
        ['100%', '1.000.003 VND', 1_000_003],
    ])('T-05 %s of 1000003 rounds down and is what gets sent', async (label, shown, amount) => {
        const { user, onConfirm } = renderDialog({ availableBalance: 1_000_003 })

        await user.click(percentButton(label))
        expect(amountInput()).toHaveValue(shown)
        await user.click(confirmButton())

        expect(onConfirm).toHaveBeenCalledExactlyOnceWith({
            amount,
            bankAccount: fakeBankAccounts[0],
        })
    })

    // APPROVED CHANGE (#188)
    it('T-05 disables only the percentages that give less than the minimum', async () => {
        const { user } = renderDialog({ availableBalance: 100_000 })

        expect(percentButton('25%')).toBeDisabled()
        expect(percentButton('50%')).toBeEnabled()
        expect(percentButton('75%')).toBeEnabled()
        expect(percentButton('100%')).toBeEnabled()

        await user.click(percentButton('50%'))
        expect(amountInput()).toHaveValue('50.000 VND')
        expect(confirmButton()).toBeEnabled()
    })

    it.each([
        ['50000', '50.000 VND', 50_000],
        ['1000000', '1.000.000 VND', 1_000_000],
    ])('T-06 pasting %s gives %s, which can be sent', async (pasted, shown, amount) => {
        const { user, onConfirm } = renderDialog()

        await paste(user, pasted)
        expect(amountInput()).toHaveValue(shown)
        await user.click(confirmButton())

        expect(onConfirm).toHaveBeenCalledExactlyOnceWith({
            amount,
            bankAccount: fakeBankAccounts[0],
        })
    })

    it.each([
        ['49999', '49.999 VND', 'Số tiền rút tối thiểu là'],
        ['1000001', '1.000.001 VND', 'Số tiền rút vượt quá số dư khả dụng'],
    ])('T-06 %s stays as %s and cannot be sent', async (pasted, shown, message) => {
        const { user } = renderDialog()

        await paste(user, pasted)

        expect(amountInput()).toHaveValue(shown)
        expect(screen.getByRole('alert')).toHaveTextContent(message)
        expect(confirmButton()).toBeDisabled()
    })

    it('T-06 sends the amount typed digit by digit', async () => {
        const { user, onConfirm } = renderDialog()

        await typeByKey(user, amountInput(), '200000')
        await user.click(confirmButton())

        expect(onConfirm).toHaveBeenCalledExactlyOnceWith({
            amount: 200_000,
            bankAccount: fakeBankAccounts[0],
        })
    })

    it('T-06 sends the account picked in the list', async () => {
        const { user, onConfirm } = renderDialog()

        await user.selectOptions(screen.getByRole('combobox'), '0000000002')
        await user.click(percentButton('100%'))
        await user.click(confirmButton())

        expect(onConfirm).toHaveBeenCalledExactlyOnceWith({
            amount: 1_000_000,
            bankAccount: fakeBankAccounts[1],
        })
    })

    it('T-07 with a balance below the minimum, a typed amount cannot be sent', async () => {
        const { user } = renderDialog({ availableBalance: 30_000 })

        await typeByKey(user, amountInput(), '9')

        expect(amountInput()).toHaveValue('9 VND')
        expect(confirmButton()).toBeDisabled()
    })

    // APPROVED CHANGE (#188)
    it('T-07 with a balance below the minimum, every percentage is disabled', () => {
        renderDialog({ availableBalance: 30_000 })

        for (const label of ['25%', '50%', '75%', '100%']) {
            expect(percentButton(label)).toBeDisabled()
        }
        expect(confirmButton()).toBeDisabled()
    })

    it('T-08 without a bank account, the amount, percentages and confirm are disabled', () => {
        renderDialog({ bankAccounts: [] })

        expect(screen.getByText('Chưa liên kết tài khoản ngân hàng')).toBeInTheDocument()
        expect(screen.queryByRole('combobox')).not.toBeInTheDocument()
        expect(amountInput()).toBeDisabled()
        for (const label of ['25%', '50%', '75%', '100%']) {
            expect(percentButton(label)).toBeDisabled()
        }
        expect(confirmButton()).toBeDisabled()
    })

    it('T-08 with a zero balance, a typed amount cannot be sent', async () => {
        const { user } = renderDialog({ availableBalance: 0 })

        await typeByKey(user, amountInput(), '5')

        expect(percentButton('100%')).toBeDisabled()
        expect(confirmButton()).toBeDisabled()
    })

    it('[#187] stays open on Escape while the request is being sent', async () => {
        const onClose = vi.fn()
        render(
            <WithdrawDialog
                isOpen
                onClose={onClose}
                availableBalance={1_000_000}
                bankAccounts={fakeBankAccounts}
                onConfirm={() => new Promise<void>(() => {})}
                bankRes={fakeBankList}
            />,
        )
        const user = userEvent.setup()

        await user.click(percentButton('100%'))
        await user.click(confirmButton())
        await user.keyboard('{Escape}')

        expect(onClose).not.toHaveBeenCalled()
    })
})
