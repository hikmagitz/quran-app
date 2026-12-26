import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { addDays, addKnown, duePassages, forget, INTERVALS, learn, memorizedMap, memorizedShare, nextLesson, review, streak, type Passage } from './hifz'
import { isWord, Quran } from './quran'
import { parseState } from './store'

const json = (f: string) => JSON.parse(readFileSync(new URL(`../../public/data/${f}`, import.meta.url), 'utf8'))
const q = new Quran(json('arabic.json'), json('en.json'), json('fr.json'), json('surahs.json'), json('mushaf.json'))
const day = '2026-01-30'

describe('Quran data', () => {
  it('has every verse of the Hafs count, with both translations', () => {
    expect(q.surahs).toHaveLength(114)
    expect(q.surahs.reduce((n, s) => n + s.count, 0)).toBe(6236)
    for (const list of [q.arabic, q.en, q.fr]) { expect(list).toHaveLength(6236); expect(list.every((v) => v.trim())).toBe(true) }
  })
  it('matches the published source except for the encoding of open tanween', () => {
    const source = JSON.parse(readFileSync(new URL('../../node_modules/quran-json/dist/quran.json', import.meta.url), 'utf8'))
    const legacy: Record<string, string> = { '\u08F0': '\u0657', '\u08F1': '\u065E', '\u08F2': '\u0656' }
    const text = q.arabic.map((v) => v.replace(/[\u08F0-\u08F2]/g, (c) => legacy[c]))
    expect(text).toEqual(source.flatMap((s: any) => s.verses.map((v: any) => v.text)))
  })
  it('places verses on the right page and juz', () => {
    expect(q.pageOf(q.index(2, 255))).toBe(42)
    expect(q.pageOf(q.index(18, 1))).toBe(293)
    expect(q.pageOf(q.index(114, 6))).toBe(604)
    expect(q.juzOf(q.index(2, 142))).toBe(2)
    expect(q.juzOf(q.index(78, 1))).toBe(30)
    expect(q.weight(0, 6235)).toBeCloseTo(604)
  })
  it('never points a word timing outside its verse', () => {
    const t: number[][] = json('timing/Husary_Muallim_128kbps.json')
    t.forEach((seg, i) => { if (seg.length) expect(seg[seg.length - 3]).toBeLessThanOrEqual(q.arabic[i].split(' ').filter(isWord).length) })
  })
})

describe('lessons', () => {
  const none = memorizedMap(6236, [])
  it('begins with Al-Fatihah, then the short surahs or Al-Baqarah', () => {
    const [fatihah] = nextLesson(q, none, 'short', 1)
    expect(fatihah).toEqual([0, 6])
    const known = memorizedMap(6236, learn([], [0, 6], day))
    expect(q.surahOf(nextLesson(q, known, 'short', 0.5)[0][0]).id).toBe(114)
    expect(q.surahOf(nextLesson(q, known, 'forward', 0.5)[0][0]).id).toBe(2)
  })
  it.each(['short', 'forward'] as const)('covers the whole Quran exactly once (%s)', (order) => {
    let passages: Passage[] = []
    let lessons = 0
    for (;;) {
      const next = nextLesson(q, memorizedMap(6236, passages), order, 1)
      if (!next.length) break
      lessons++
      for (const r of next) { expect(q.surahOf(r[0])).toBe(q.surahOf(r[1])); passages.push({ from: r[0], to: r[1], level: 0, due: day, learned: day, last: day }) }
    }
    expect(passages.reduce((n, p) => n + p.to - p.from + 1, 0)).toBe(6236)
    expect(memorizedMap(6236, passages).every(Boolean)).toBe(true)
    expect(lessons).toBeLessThan(800)
  })
})

describe('revision', () => {
  it('spaces out when it goes well and restarts when forgotten', () => {
    let [p] = learn([], [0, 6], day)
    expect(p.due).toBe('2026-01-31')
    for (const days of [3, 7, 14, 21, 30, 30]) { p = review(p, 'good', day); expect(p.due).toBe(addDays(day, days)) }
    expect(review(p, 'again', day).due).toBe(addDays(day, 1))
    expect(Math.max(...INTERVALS)).toBe(30)
  })
  it('lists due passages oldest first', () => {
    const base = { level: 0, learned: day, last: day }
    const list = [{ from: 9, to: 9, due: day, ...base }, { from: 1, to: 1, due: '2026-01-02', ...base }, { from: 5, to: 5, due: '2026-02-01', ...base }]
    expect(duePassages(list, day).map((p) => p.from)).toEqual([1, 9])
  })
  it('forgets only the chosen verses', () => {
    const rest = forget(learn([], [0, 20], day), [5, 10])
    expect(rest.map((p) => [p.from, p.to])).toEqual([[0, 4], [11, 20]])
  })
  it('marks a known surah page by page without touching verses already learned', () => {
    const [from, to] = q.surahRange(36)
    const passages = addKnown(q, learn([], [from, from + 3], day), [from, to], day)
    expect(passages.reduce((n, p) => n + p.to - p.from + 1, 0)).toBe(83)
    for (const p of passages.slice(1)) expect(q.pageOf(p.from)).toBe(q.pageOf(p.to))
  })
  it('marks one page, and only a surah\'s own verses on a shared page', () => {
    const page = addKnown(q, [], q.pageRange(604), day)
    expect(page.map((p) => [p.from, p.to])).toEqual([[q.index(112, 1), q.index(114, 6)]])
    expect(memorizedShare(memorizedMap(6236, page), q.surahRange(114))).toBe(1)

    for (const s of q.surahs) {
      const parts = q.surahPages(s.id)
      expect(parts[0].range[0]).toBe(q.surahRange(s.id)[0])
      expect(parts[parts.length - 1].range[1]).toBe(q.surahRange(s.id)[1])
      for (const { page, range } of parts) { expect(q.pageOf(range[0])).toBe(page); expect(q.pageOf(range[1])).toBe(page) }
    }
  })
  it('counts a streak that is still open today', () => {
    expect(streak(['2026-01-28', '2026-01-29'], day)).toBe(2)
    expect(streak(['2026-01-27'], day)).toBe(0)
  })
})

describe('backups', () => {
  it('drops malformed fields instead of failing', () => {
    const good = { from: 0, to: 6, level: 1, due: day, learned: day, last: day }
    const s = parseState({ lang: 'xx', size: 9999, passages: [good, { from: 9, to: 2 }, null], bookmarks: [3, -1, 'a'] })
    expect(s.passages).toEqual([good])
    expect(s.bookmarks).toEqual([3])
    expect(s.lang).toBe('en')
    expect(() => parseState([])).toThrow()
  })
})
