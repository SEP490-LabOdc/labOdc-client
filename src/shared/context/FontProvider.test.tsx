import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { FontProvider, useFont } from './FontProvider'

function Picker() {
    const { setFont } = useFont()
    return <button onClick={() => setFont('roboto')}>roboto</button>
}

describe('fonts (#381)', () => {
    it('loads an extra font only once it is chosen', async () => {
        render(<FontProvider><Picker /></FontProvider>)
        expect(document.querySelector('link[data-font]')).toBeNull()

        await userEvent.click(screen.getByRole('button'))

        expect(document.querySelector('link[data-font="roboto"]')).toHaveAttribute('href', expect.stringContaining('Roboto'))
    })
})
