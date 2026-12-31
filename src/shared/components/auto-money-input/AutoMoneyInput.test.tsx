import { useState, type ComponentProps } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { typeByKey } from '@/test/render-app'
import { AutoMoneyInput } from './AutoMoneyInput'

/** Holds the value the way the dialogs do, and records each reported number. */
function renderInput(props: Partial<ComponentProps<typeof AutoMoneyInput>> = {}) {
    const onChange = vi.fn<(value: number) => void>()

    function Harness() {
        const [value, setValue] = useState<number | string>(props.value ?? '')
        return (
            <AutoMoneyInput
                aria-label="Số tiền"
                {...props}
                value={value}
                onChange={(next) => {
                    onChange(next)
                    setValue(next)
                }}
            />
        )
    }

    render(<Harness />)
    return {
        user: userEvent.setup(),
        input: screen.getByRole<HTMLInputElement>('textbox', { name: 'Số tiền' }),
        reported: () => onChange.mock.calls.map(([value]) => value),
    }
}

describe('AutoMoneyInput', () => {
    it('T-01 groups thousands with dots while typing when there is no min or max', async () => {
        const { user, input, reported } = renderInput()

        await typeByKey(user, input, '200000')

        expect(input).toHaveValue('200.000')
        expect(reported()).toEqual([2, 20, 200, 2000, 20000, 200000])
    })

    it('T-02 keeps the amount typed digit by digit', async () => {
        const { user, input, reported } = renderInput()

        await typeByKey(user, input, '200000')

        expect(input).toHaveValue('200.000')
        expect(reported().at(-1)).toBe(200_000)
    })

    it('T-03 shows 0, not an empty field, after the amount is cleared', async () => {
        const { user, input, reported } = renderInput({ value: 120_000 })

        await user.clear(input)

        expect(input).toHaveValue('0')
        expect(reported()).toEqual([0])
    })

    it.each([
        ['1a2.b3,4 đ', '1.234', 1234],
        ['1,500,000 VND', '1.500.000', 1_500_000],
        ['-500', '500', 500],
        ['12.5', '125', 125],
        ['abc', '0', 0],
    ])('T-04 keeps only the digits of pasted text %j', async (pasted, shown, value) => {
        const { user, input, reported } = renderInput()

        await user.click(input)
        await user.paste(pasted)

        expect(input).toHaveValue(shown)
        expect(reported()).toEqual([value])
    })
})
