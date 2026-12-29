import { screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuthStore } from '@/shared/stores/authStore'
import { fakeAccessToken } from './fixtures'
import { renderApp } from './render-app'
import { mockOtherPages, mockSession } from './systemTemplates'

vi.mock('@react-oauth/google', () => import('./googleOAuth'))

// Characterisation of sign-out from the header menu (#185). The first test mocks no
// sign-out request, so a call to the server would fail it as unmocked.

beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    mockSession('USER')
})

afterEach(() => {
    vi.restoreAllMocks()
})

describe('sign-out', () => {
    it('clears the session, returns to sign-in and tells the server nothing', async () => {
        const { user, router } = renderApp('/talent/settings/appearance')
        await screen.findByRole('heading', { name: 'Giao diện' })

        await user.click(within(screen.getByRole('banner')).getByRole('button', { name: 'NT' }))
        await user.click(await screen.findByRole('menuitem', { name: 'Đăng xuất' }))

        expect(await screen.findByText('Đăng xuất thành công!')).toBeInTheDocument()
        expect(screen.getByRole('textbox', { name: 'Email' })).toBeInTheDocument()
        expect(router.state.location.pathname.replace(/\/$/, '')).toBe('/sign-in')
        expect(useAuthStore.getState()).toMatchObject({ user: null, accessToken: '', refreshToken: '' })
        for (const key of ['access_token', 'refresh_token', 'user_id']) {
            expect(localStorage.getItem(key)).toBeNull()
        }
    })

    it('keeps the protected page closed afterwards', async () => {
        mockOtherPages()
        mockSession('USER')
        const { user, router } = renderApp('/talent/settings/appearance', { token: fakeAccessToken })
        await screen.findByRole('heading', { name: 'Giao diện' })
        await user.click(within(screen.getByRole('banner')).getByRole('button', { name: 'NT' }))
        await user.click(await screen.findByRole('menuitem', { name: 'Đăng xuất' }))
        await screen.findByText('Đăng xuất thành công!')

        await router.navigate({ to: '/talent/settings/appearance' })

        await waitFor(() =>
            expect(router.state.location.pathname.replace(/\/$/, '')).toBe('/sign-in'),
        )
    })
})
