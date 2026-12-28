import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { filesOf, surahBytes } from './downloads'
import { Quran, RECITERS } from './quran'

const read = (name: string) => JSON.parse(readFileSync(`public/data/${name}.json`, 'utf8'))
const q = new Quran(read('arabic'), read('en'), read('fr'), read('surahs'), read('mushaf'))

describe('recitations for offline use', () => {
  it('includes the basmala only where the player recites it first', () => {
    const names = (surah: number, count: number) => filesOf('R', surah, count).map((f) => f.slice(-10, -4))
    expect(names(112, 4)).toEqual(['001001', '112001', '112002', '112003', '112004'])
    expect(names(1, 2)).toEqual(['001001', '001002'])
    expect(names(9, 2)).toEqual(['009001', '009002'])
  })
  it('estimates sizes for every reciter, with and without timings', () => {
    for (const { id } of RECITERS) for (const timings of [read(`timing/${id}`), []]) {
      const sizes = surahBytes(q, id, timings)
      expect(sizes).toHaveLength(114)
      expect(Math.min(...sizes)).toBeGreaterThan(50_000)
      expect(sizes.reduce((a, b) => a + b)).toBeGreaterThan(3e8)
      expect(sizes.reduce((a, b) => a + b)).toBeLessThan(4e9)
    }
  })
})
