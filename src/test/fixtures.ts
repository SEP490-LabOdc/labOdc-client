// Fake data only. Nothing here belongs to a real person, account or bank customer.
import type { BankListResponse } from '@/hooks/api/banks/types'
import type { BankInfo, WalletData } from '@/hooks/api/wallet/types'

export const fakeUser = {
    id: 'user-test-1',
    fullName: 'Người Dùng Thử',
    role: 'USER',
}

export const fakeBankInfos: BankInfo[] = [
    {
        bankName: 'TESTA',
        accountNumber: '0000000001',
        accountHolderName: 'NGUOI DUNG THU',
        bin: '999001',
    },
    {
        bankName: 'TESTB',
        accountNumber: '0000000002',
        accountHolderName: 'NGUOI DUNG THU HAI',
        bin: '999002',
    },
]

/** The same accounts in the shape the wallet page passes to its dialogs. */
export const fakeBankAccounts = fakeBankInfos.map(({ accountHolderName, ...bank }) => ({
    ...bank,
    accountHolder: accountHolderName,
}))

export const fakeBankList: BankListResponse = {
    code: '00',
    desc: 'ok',
    data: [
        {
            id: 1,
            name: 'Ngân hàng Thử Nghiệm A',
            code: 'TESTA',
            bin: '999001',
            shortName: 'TestA',
            short_name: 'TestA',
            logo: '',
            transferSupported: 1,
            lookupSupported: 0,
            support: 0,
            isTransfer: 1,
            swift_code: '',
        },
    ],
}

export const fakeWallet = (overrides: Partial<WalletData> = {}): WalletData => ({
    id: 'wallet-test-1',
    ownerId: fakeUser.id,
    ownerType: 'USER',
    balance: 1_000_000,
    heldBalance: 0,
    currency: 'VND',
    status: 'ACTIVE',
    bankInfos: fakeBankInfos,
    ...overrides,
})

export const apiResponse = <T>(data: T) => ({
    success: true,
    message: 'ok',
    data,
    timestamp: '2026-01-01T00:00:00',
})

const base64Url = (value: object) =>
    btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

/** Unsigned token with the claims the auth store reads. */
export const fakeTokenFor = (role: string) =>
    [
        base64Url({ alg: 'none' }),
        base64Url({ userId: fakeUser.id, role, sub: 'test', iat: 0, exp: 4102444800 }),
        'test-signature',
    ].join('.')

export const fakeAccessToken = fakeTokenFor(fakeUser.role)
