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

    it('T-02 [F-02 #175] currently: typing 200000 with min 50000 and max 1000000 ends at 1000000', async () => {
        const { user, input, reported } = renderInput({ min: 50_000, max: 1_000_000 })

        await typeByKey(user, input, '200000')

        expect(input).toHaveValue('1.000.000')
        expect(reported()).toEqual([50_000, 500_000, 1_000_000, 1_000_000, 1_000_000, 1_000_000])
    })

    it('T-02 [F-02 #175] currently: the first key is replaced by the minimum', async () => {
        const { user, input } = renderInput({ min: 50_000 })

        await typeByKey(user, input, '2')

        expect(input).toHaveValue('50.000')
    })

    it.todo('[F-02 #175] keeps the typed amount 200000 and applies min and max only after typing')

    it('T-03 shows 0, not an empty field, after the amount is cleared', async () => {
        const { user, input, reported } = renderInput({ value: 120_000 })

        await user.clear(input)

        expect(input).toHaveValue('0')
        expect(reported()).toEqual([0])
    })

    it('T-03 [F-02 #175] currently: clearing the field puts the minimum back', async () => {
        const { user, input, reported } = renderInput({ value: 120_000, min: 50_000 })

        await user.clear(input)

        expect(input).toHaveValue('50.000')
        expect(reported()).toEqual([50_000])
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

    it.each([
        ['10', '50.000', 50_000],
        ['99999999', '1.000.000', 1_000_000],
    ])('T-04 limits pasted %s to the min and max', async (pasted, shown, value) => {
        const { user, input, reported } = renderInput({ min: 50_000, max: 1_000_000 })

        await user.click(input)
        await user.paste(pasted)

        expect(input).toHaveValue(shown)
        expect(reported()).toEqual([value])
    })
})
