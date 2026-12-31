// Characterisation tests: they record what the code does today, including odd results.
import { describe, expect, it } from 'vitest'
import { getCandidateStatusColor, getCandidateStatusLabel } from '@/features/projects/utils/candidateStatus'

const GRAY_BADGE = 'bg-gray-100 text-gray-800 border-gray-200'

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
