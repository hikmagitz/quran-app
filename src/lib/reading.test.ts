import { expect, it } from 'vitest'
import { streak } from './hifz'
import { ENOUGH, ReadingDay } from './reading'

it('counts a day once, after enough reading, and starts over the next day', () => {
  const r = new ReadingDay()
  const run = (day: string, n: number) => Array.from({ length: n }, () => r.tick(day, 5)).filter(Boolean).length
  expect(run('2026-01-01', ENOUGH / 5 - 1)).toBe(0)
  expect(run('2026-01-01', 30)).toBe(1)
  expect(run('2026-01-02', ENOUGH / 5 - 1)).toBe(0)
  expect(run('2026-01-02', 1)).toBe(1)
  expect(streak(['2026-01-01', '2026-01-02'], '2026-01-02')).toBe(2)
})
