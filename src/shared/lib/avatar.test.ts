// Characterisation tests: they record what the code does today, including odd results.
import { describe, expect, it } from 'vitest'
import { getAvatarUrl } from '@/shared/lib/avatar'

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
