import { describe, expect, it } from 'vitest'
import type { Passage } from './hifz'
import { canonical, emptyProgress, mergeProgress, type Progress } from './progress'

const p = (from: number, to: number, o: Partial<Passage> = {}): Passage => ({ from, to, level: 0, due: '2026-01-02', learned: '2026-01-01', last: '2026-01-01', ...o })
const make = (o: Partial<Progress>): Progress => ({ ...emptyProgress(), ...o })
const spans = (x: Progress) => x.passages.map((y) => [y.from, y.to, y.level])

describe('merging progress', () => {
  const base = make({ passages: [p(0, 6)], bookmarks: [1, 2], log: { '2026-01-01': { learned: 1, revised: 0 } } })

  it('takes the side that changed', () => {
    const mine = { ...base, passages: [p(0, 6, { level: 1, last: '2026-01-02' })], plan: { order: 'short' as const, pages: 1 } }
    expect(canonical(mergeProgress(base, mine, base))).toBe(canonical(mine))
    expect(canonical(mergeProgress(base, base, mine))).toBe(canonical(mine))
  })
  it('keeps lessons learned on two devices', () => {
    const r = mergeProgress(base, { ...base, passages: [p(0, 6), p(10, 12)] }, { ...base, passages: [p(0, 6), p(20, 22)] })
    expect(spans(r)).toEqual([[0, 6, 0], [10, 12, 0], [20, 22, 0]])
  })
  it('uses the latest revision when both revised', () => {
    const a = { ...base, passages: [p(0, 6, { level: 1, last: '2026-01-02' })] }
    const b = { ...base, passages: [p(0, 6, { level: 0, last: '2026-01-03' })] }
    expect(spans(mergeProgress(base, a, b))).toEqual([[0, 6, 0]])
    expect(canonical(mergeProgress(base, a, b))).toBe(canonical(mergeProgress(base, b, a)))
  })
  it('does not bring back what was removed', () => {
    expect(spans(mergeProgress(base, { ...base, passages: [p(0, 2)] }, base))).toEqual([[0, 2, 0]])
    expect(mergeProgress(base, { ...base, bookmarks: [2, 5] }, { ...base, bookmarks: [1, 2, 9] }).bookmarks).toEqual([2, 5, 9])
  })
  it('adds up the day done on two devices', () => {
    const day = (learned: number, revised: number) => ({ ...base, log: { '2026-01-01': { learned, revised } } })
    expect(mergeProgress(base, day(2, 1), day(1, 3)).log['2026-01-01']).toEqual({ learned: 2, revised: 4 })
  })
  it('loses nothing on the first sign-in', () => {
    const r = mergeProgress(null, make({ passages: [p(0, 6)], bookmarks: [4] }), make({ passages: [p(3, 9, { level: 2, last: '2026-02-01' })], last: 50 }))
    expect(spans(r)).toEqual([[0, 2, 0], [3, 9, 2]])
    expect(r.bookmarks).toEqual([4])
    expect(r.last).toBe(50)
  })
})
