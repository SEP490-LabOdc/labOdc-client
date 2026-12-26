import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { toast } from 'sonner'
import { afterAll, afterEach, beforeAll, expect } from 'vitest'
import { server, unhandledRequests } from './server'

// jsdom has no matchMedia; the toaster reads it.
window.matchMedia ??= (query: string) =>
    ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
        dispatchEvent: () => false,
    }) as MediaQueryList

// The router restores scroll; jsdom does not implement it.
window.scrollTo = () => {}

// Radix and cmdk measure and scroll their items; jsdom implements neither.
window.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
}
Element.prototype.scrollIntoView ??= () => {}
// The Radix select asks for pointer capture when it opens; jsdom does not implement it.
Element.prototype.hasPointerCapture ??= () => false

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))

afterEach(() => {
    toast.dismiss()
    cleanup()
    server.resetHandlers()
    localStorage.clear()

    // The app catches request errors, so fail the test here as well.
    const unhandled = unhandledRequests.splice(0)
    expect(unhandled, 'requests without a mock').toEqual([])
})

afterAll(() => server.close())
