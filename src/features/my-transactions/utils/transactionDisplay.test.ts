import { describe, expect, it } from 'vitest'
import { TransactionStatus, TransactionType } from '../api/enums'
import { getDirectionConfig, getTransactionTypeLabel, TRANSACTION_STATUS_CONFIG } from './transactionDisplay'

// #351
describe('transaction display', () => {
    it('labels every backend type and status', () => {
        for (const type of Object.values(TransactionType)) {
            expect(getTransactionTypeLabel(type)).not.toBe('Giao dịch')
        }
        for (const status of Object.values(TransactionStatus)) {
            expect(TRANSACTION_STATUS_CONFIG[status].label).toBeTruthy()
        }
    })

    it('signs by direction', () => {
        expect(getDirectionConfig('CREDIT').sign).toBe('+')
        expect(getDirectionConfig('DEBIT').sign).toBe('-')
    })
})
