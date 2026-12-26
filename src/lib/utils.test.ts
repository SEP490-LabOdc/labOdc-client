// Characterisation tests: they record what the code does today, including odd results.
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { NavItem } from '@/components/layout/types'
import {
    checkIsActive,
    cn,
    getAvatarUrl,
    getCandidateStatusColor,
    getCandidateStatusLabel,
    getPageNumbers,
    getRoleBasePath,
    getStatusColor,
    getStatusLabel,
    getTagColor,
    sleep,
} from '@/lib/utils'

const GRAY_BADGE = 'bg-gray-100 text-gray-800 border-gray-200'

describe('getRoleBasePath', () => {
    it.each([
        ['SYSTEM_ADMIN', '/admin'],
        ['LAB_ADMIN', '/lab-admin'],
        ['MENTOR', '/mentor'],
        ['COMPANY', '/company-manage'],
        ['USER', '/talent'],
    ])('returns the base path of %s', (role, path) => {
        expect(getRoleBasePath(role)).toBe(path)
    })

    it.each(['TALENT', 'SUPERVISOR', 'UNKNOWN', 'system_admin', ' MENTOR', ''])(
        'falls back to /talent for %j',
        (role) => {
            expect(getRoleBasePath(role)).toBe('/talent')
        },
    )

    // Odd: the lookup also finds members every object inherits.
    it('returns a function, not a path, for an inherited object key', () => {
        expect(getRoleBasePath('constructor')).toBe(Object)
    })
})

describe('getStatusColor and getStatusLabel', () => {
    it.each([
        ['PENDING', 'bg-yellow-100 text-yellow-800 border-yellow-200', 'Chờ duyệt'],
        ['UPDATE_REQUIRED', 'bg-orange-100 text-orange-800 border-orange-200', 'Cần cập nhật'],
        ['REJECTED', 'bg-red-100 text-red-800 border-red-200', 'Từ chối'],
        ['PLANNING', 'bg-indigo-100 text-indigo-800 border-indigo-200', 'Lên kế hoạch'],
        ['ON_GOING', 'bg-blue-100 text-blue-800 border-blue-200', 'Đang thực hiện'],
        ['CLOSED', 'bg-slate-100 text-slate-600 border-slate-200', 'Đã đóng'],
        ['COMPLETED', 'bg-green-100 text-green-800 border-green-200', 'Hoàn thành'],
        ['PAUSED', 'bg-amber-100 text-amber-800 border-amber-200', 'Tạm dừng'],
        ['PENDING_START', 'bg-sky-100 text-sky-800 border-sky-200', 'Chờ bắt đầu'],
        ['PAID', 'bg-emerald-100 text-emerald-800 border-emerald-200', 'Đã thanh toán'],
        ['PENDING_CLOSURE', 'bg-teal-100 text-teal-800 border-teal-200', 'Đang chờ đóng'],
    ])('maps project status %s', (status, color, label) => {
        expect(getStatusColor(status)).toBe(color)
        expect(getStatusLabel(status)).toBe(label)
    })

    it.each(['UNKNOWN', 'pending', ''])(
        'uses gray and shows the raw value for %j',
        (status) => {
            expect(getStatusColor(status)).toBe(GRAY_BADGE)
            expect(getStatusLabel(status)).toBe(status)
        },
    )
})

describe('getCandidateStatusColor and getCandidateStatusLabel', () => {
    it.each([
        ['PENDING', 'bg-yellow-100 text-yellow-800 border-yellow-200', 'Đang chờ'],
        ['APPROVED', 'bg-green-100 text-green-800 border-green-200', 'Đã duyệt'],
        ['REJECTED', 'bg-red-100 text-red-800 border-red-200', 'Từ chối'],
    ])('maps candidate status %s', (status, color, label) => {
        expect(getCandidateStatusColor(status)).toBe(color)
        expect(getCandidateStatusLabel(status)).toBe(label)
    })

    it.each(['CANCELED', 'approved', ''])(
        'uses gray and shows the raw value for %j',
        (status) => {
            expect(getCandidateStatusColor(status)).toBe(GRAY_BADGE)
            expect(getCandidateStatusLabel(status)).toBe(status)
        },
    )
})

describe('getTagColor', () => {
    it.each([
        ['admin', 'bg-pink-100 text-pink-800'],
        ['Administrator', 'bg-pink-100 text-pink-800'],
        ['TECH', 'bg-blue-100 text-blue-800'],
        // Matches any substring, so an unrelated word counts too.
        ['Fintech', 'bg-blue-100 text-blue-800'],
        // "admin" is checked first.
        ['tech admin', 'bg-pink-100 text-pink-800'],
        ['design', 'bg-gray-100 text-gray-800'],
        ['', 'bg-gray-100 text-gray-800'],
    ])('colours the tag %j', (tag, color) => {
        expect(getTagColor(tag)).toBe(color)
    })
})

describe('getAvatarUrl', () => {
    const base = 'https://api.dicebear.com/7.x/adventurer/svg?seed='

    it.each([
        ['the last word of a full name', 'Nguyen Van An', 'An'],
        ['a single name', 'An', 'An'],
        ['an encoded Vietnamese name', 'Trần Thị Đào', '%C4%90%C3%A0o'],
        ['the last word, ignoring outer spaces', '  Le  Binh  ', 'Binh'],
        ['an encoded reserved character', 'Le A&B', 'A%26B'],
        ['an empty seed for an empty name', '', ''],
        // Odd: a blank name is not trimmed away.
        ['the spaces of a blank name', '   ', '%20%20%20'],
        // Odd: only a space separates words.
        ['both words when a tab separates them', 'Le\tBinh', 'Le%09Binh'],
    ])('seeds the avatar with %s', (_case, fullName, seed) => {
        expect(getAvatarUrl(fullName)).toBe(base + seed)
    })
})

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
