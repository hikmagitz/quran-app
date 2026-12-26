import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { currentStreak, makeCode, pairId, readCode, showCode, statsOf } from './friend-data'
import { Quran } from './quran'

const json = (f: string) => JSON.parse(readFileSync(new URL(`../../public/data/${f}.json`, import.meta.url), 'utf8'))
const q = new Quran(json('arabic'), json('en'), json('fr'), json('surahs'), json('mushaf'))
const p = (from: number, to: number) => ({ from, to, level: 0, due: '2026-01-02', learned: '2026-01-01', last: '2026-01-01' })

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
  it('counts pages, whole surahs and the streak', () => {
    const log = { '2026-01-01': { learned: 1, revised: 0 }, '2026-01-02': { learned: 0, revised: 1 } }
    expect(statsOf(q, { passages: [p(...q.surahRange(1)), p(7, 8)], log }, '2026-01-02')).toMatchObject({ surahs: 1, streak: 2, last: '2026-01-02' })
    expect(statsOf(q, { passages: [p(0, 6235)], log: {} }, '2026-01-02')).toEqual({ pages: 604, surahs: 114, streak: 0, last: '' })
  })
  it('ends a streak once days were missed', () => {
    const s = { pages: 1, surahs: 1, streak: 5, last: '2026-01-10' }
    expect(currentStreak(s, '2026-01-11')).toBe(5)
    expect(currentStreak(s, '2026-01-13')).toBe(0)
  })
})
