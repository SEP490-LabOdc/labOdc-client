// Characterisation tests: they record what the code does today, including odd results.
import { describe, expect, it } from 'vitest'
import { getStatusColor, getStatusLabel, getTagColor } from '@/features/projects/utils/projectStatus'

const GRAY_BADGE = 'bg-gray-100 text-gray-800 border-gray-200'

describe('getStatusColor and getStatusLabel', () => {
    it.each([
        ['PENDING', 'bg-yellow-100 text-yellow-800 border-yellow-200', 'Chờ duyệt'],
        ['UPDATE_REQUIRED', 'bg-orange-100 text-orange-800 border-orange-200', 'Cần cập nhật'],
        ['REJECTED', 'bg-red-100 text-red-800 border-red-200', 'Từ chối'],
        ['PLANNING', 'bg-indigo-100 text-indigo-800 border-indigo-200', 'Lên kế hoạch'],
        ['ON_GOING', 'bg-emerald-100 text-emerald-800 border-emerald-200', 'Đang thực hiện'],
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
