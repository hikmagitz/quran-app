import { describe, expect, it } from 'vitest'
import { currentStreak, makeCode, pairId, readCode, showCode, statsOf } from './friend-data'

describe('friend codes', () => {
  it('reads back a code however it is typed or pasted', () => {
    const code = makeCode()
    expect(code).toMatch(/^[A-Z2-9]{8}$/)
    for (const x of [code, showCode(code), ` ${showCode(code).toLowerCase()} `, `https://example.com/quran-app/#/friends/${code}`]) expect(readCode(x)).toBe(code)
  })
  it('refuses what cannot be a code', () => { for (const x of ['', 'ABC', 'ABCD-EFG0', 'someone@example.com']) expect(readCode(x)).toBeNull() })
  it('names a pair the same way from both sides', () => { expect(pairId('b', 'A')).toBe(pairId('A', 'b')) })
})

describe('what friends see', () => {
  it('is the streak and the last day, also for days of only reading', () => {
    const log = { '2026-01-01': { learned: 1, revised: 0 }, '2026-01-02': { learned: 0, revised: 0 } }
    expect(statsOf(log, '2026-01-02')).toEqual({ streak: 2, last: '2026-01-02' })
    expect(statsOf({}, '2026-01-02')).toEqual({ streak: 0, last: '' })
  })
  it('ends a streak once days were missed', () => {
    const s = { streak: 5, last: '2026-01-10' }
    expect(currentStreak(s, '2026-01-11')).toBe(5)
    expect(currentStreak(s, '2026-01-13')).toBe(0)
  })
})
