// Characterisation tests: they record what the code does today, including odd results.
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { NavItem } from '@/components/layout/types'
import {
    checkIsActive,
    cn,
    getPageNumbers,
    sleep,
} from '@/shared/lib/utils'

describe('cn', () => {
    it('joins strings, arrays and truthy object keys', () => {
        expect(cn('a', ['b', 'c'], { d: true, e: false })).toBe('a b c d')
    })

    it('drops empty and falsy input', () => {
        expect(cn('a', undefined, null, false, 0, '')).toBe('a')
        expect(cn()).toBe('')
    })

    it('keeps the later of two conflicting Tailwind classes', () => {
        expect(cn('px-2 py-1', 'px-4')).toBe('py-1 px-4')
    })
})

describe('getPageNumbers', () => {
    it.each([
        [1, 0, []],
        [1, 1, [1]],
        [3, 5, [1, 2, 3, 4, 5]],
        [1, 6, [1, 2, 3, 4, '...', 6]],
        [3, 10, [1, 2, 3, 4, '...', 10]],
        [4, 10, [1, '...', 3, 4, 5, '...', 10]],
        [7, 10, [1, '...', 6, 7, 8, '...', 10]],
        [8, 10, [1, '...', 7, 8, 9, 10]],
        [10, 10, [1, '...', 7, 8, 9, 10]],
        [4, 6, [1, '...', 3, 4, 5, 6]],
        // Out of range pages are not rejected.
        [0, 10, [1, 2, 3, 4, '...', 10]],
        [20, 10, [1, '...', 7, 8, 9, 10]],
    ])('lists the buttons for page %i of %i', (current, total, expected) => {
        expect(getPageNumbers(current, total)).toEqual(expected)
    })
})

describe('checkIsActive', () => {
    const link: NavItem = { title: 'Users', url: '/admin/users' }
    const group: NavItem = {
        title: 'People',
        items: [{ title: 'Users', url: '/admin/users' }],
    }

    it.each([
        ['the same path', '/admin/users', true],
        ['the same path with a query', '/admin/users?page=2', true],
        ['a sub-path', '/admin/users/1', false],
        ['a hash after the path', '/admin/users#top', false],
        ['another path', '/admin/companies', false],
    ])('matches a link for %s: %s', (_case, href, expected) => {
        expect(checkIsActive(href, link)).toBe(expected)
    })

    it('matches a link whose url includes the query', () => {
        const item = { title: 'Done', url: '/admin/users?tab=done' } as unknown as NavItem
        expect(checkIsActive('/admin/users?tab=done', item)).toBe(true)
    })

    it('matches a group when a child url is exactly the path', () => {
        expect(checkIsActive('/admin/users', group)).toBe(true)
    })

    it('does not match a group when the child path has a query', () => {
        expect(checkIsActive('/admin/users?page=2', group)).toBe(false)
    })

    it('matches any link in the same first segment in main navigation', () => {
        expect(checkIsActive('/admin/companies', link, true)).toBe(true)
        expect(checkIsActive('/mentor/users', link, true)).toBe(false)
    })

    it('does not match the root path by segment', () => {
        const home: NavItem = { title: 'Home', url: '/' }
        expect(checkIsActive('/?a=1', home, true)).toBe(true)
        expect(checkIsActive('/about', home, true)).toBe(false)
    })

    // Odd: a group has no url, so main navigation adds nothing for it.
    it('does not match a group for a sub-path of its child in main navigation', () => {
        expect(checkIsActive('/admin/users/1', group, true)).toBe(false)
    })
})

describe('sleep', () => {
    afterEach(() => {
        vi.useRealTimers()
    })

    it.each([
        [undefined, 1000],
        [2000, 2000],
    ])('resolves %s after %i ms', async (ms, wait) => {
        vi.useFakeTimers()
        const done = vi.fn()
        void sleep(ms).then(done)

        await vi.advanceTimersByTimeAsync(wait - 1)
        expect(done).not.toHaveBeenCalled()

        await vi.advanceTimersByTimeAsync(1)
        expect(done).toHaveBeenCalledOnce()
    })
})
