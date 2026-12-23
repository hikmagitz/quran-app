import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { clipSpan } from './player'
import { isWord, Quran, RECITERS } from './quran'
import { findMark, LESSONS, type Example, type Rule } from './tajweed'

const json = (f: string) => JSON.parse(readFileSync(new URL(`../../public/data/${f}`, import.meta.url), 'utf8'))
const q = new Quran(json('arabic.json'), json('en.json'), json('fr.json'), json('surahs.json'), json('mushaf.json'))
const rules = LESSONS.flatMap((l) => l.rules)
const rule = (id: string) => rules.find((r) => r.id === id)!
const phrase = (e: Example) => q.arabic[q.index(e.surah, e.ayah)].split(' ').filter(isWord).slice(e.words[0], e.words[1] + 1).join(' ')
const marked = (e: Example) => { const [a, b] = findMark(phrase(e), e.mark)!; return phrase(e).slice(a, b) }
const letters = (r: Rule) => r.letters!.replace(/ـ/g, '').replace('ء', 'ءأإؤئ').split(' ').join('')

const SUKOON = '\u06E1', SHADDAH = '\u0651', SMALL_MEEM = '[\u06E2\u06ED]'
const NOON = '(?:ن|[\u064B-\u064D\u08F0-\u08F2]ا?)'

describe('tajweed lessons', () => {
  it('have unique ids and every text in three languages', () => {
    const ids = rules.map((r) => r.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const l of LESSONS) for (const text of [l.name, l.about, ...l.rules.flatMap((r) => [r.name, r.how, r.sign, r.note, ...(r.signs ?? []).map((s) => s.meaning)])]) {
      if (text) expect(text.every((x) => x.trim())).toBe(true)
    }
  })
  it('mark letters that are in the verse they cite', () => {
    for (const r of rules) for (const e of r.examples ?? []) expect(findMark(phrase(e), e.mark), `${r.id} ${e.surah}:${e.ayah}`).not.toBeNull()
  })
  it('quote the Quran exactly', () => {
    const all = q.arabic.join(' ').replace(/[\u06D6-\u06DB]/g, '')
    const text = JSON.stringify(LESSONS)
    const quotes = text.match(/(?<=﴿)[^﴾]*(?=﴾)/g)!
    // In English and French, a quoted word is known by the signs that only the mushaf uses.
    const words = text.match(/[\u0621-\u0671\u06DC-\u06ED\u08F0-\u08F2]+/g)!.filter((w) => /[\u0621-\u063A\u0641-\u064A]/.test(w) && /[\u0670\u0671\u06DC-\u06ED\u08F0-\u08F2]/.test(w))
    expect([...quotes, ...words].filter((w) => !all.includes(w))).toEqual([])
  })
  it('agree with the signs the mushaf puts on noon, tanween, meem and lam', () => {
    const next = (id: string) => `[${letters(rule(id))}]`
    const shape: Record<string, RegExp> = {
      izhar: new RegExp(`(?:ن${SUKOON}|[\u064B-\u064D]ا?) ?${next('izhar')}`),
      'idgham-ghunnah': new RegExp(`${NOON} ${next('idgham-ghunnah')}`),
      'idgham-no-ghunnah': new RegExp(`${NOON} ${next('idgham-no-ghunnah')}${SHADDAH}`),
      iqlab: new RegExp(`${SMALL_MEEM}ا? ?ب`),
      ikhfa: new RegExp(`${NOON} ?${next('ikhfa')}(?!${SHADDAH})`),
      'ikhfa-shafawi': /م ب/,
      'idgham-shafawi': new RegExp(`م م${SHADDAH}`),
      'izhar-shafawi': new RegExp(`م${SUKOON} [^بم]`),
      ghunnah: new RegExp(`[نم]${SHADDAH}`),
      qamariyyah: new RegExp(`ل${SUKOON}${next('qamariyyah')}`),
      shamsiyyah: new RegExp(`ل${next('shamsiyyah')}${SHADDAH}`),
      muttasil: /\u0653[ءئؤ]/,
      munfasil: /\u0653 ?أ/,
      'silah-minor': /ه[\u064F\u0650][\u06E5\u06E6]$/,
      'silah-major': /ه[\u064F\u0650][\u06E5\u06E6]\u0653 أ/,
      'qalqalah-minor': new RegExp(`[قطبجد]${SUKOON}`),
      'qalqalah-strongest': new RegExp(`[قطبجد]${SHADDAH}`),
    }
    for (const [id, re] of Object.entries(shape)) for (const e of rule(id).examples!) expect(marked(e), `${id} ${e.surah}:${e.ayah}`).toMatch(re)
  })
  it('stop at the end of the verse in the examples about stopping', () => {
    for (const id of ['qalqalah-major', 'qalqalah-strongest', 'madd-iwad', 'arid', 'leen', 'stop-end']) for (const e of rule(id).examples!) {
      expect(e.words[1], `${id} ${e.surah}:${e.ayah}`).toBe(q.arabic[q.index(e.surah, e.ayah)].split(' ').filter(isWord).length - 1)
    }
  })
})

describe('clips', () => {
  it('cover the words asked for', () => {
    expect(clipSpan([0, 1, 100, 200, 1, 2, 210, 400, 2, 3, 420, 600], [1, 3])).toEqual([210, 600])
    expect(clipSpan([], [0, 1])).toBeNull()
  })
  it('can be cut from every reciter for every example', () => {
    const missing: string[] = []
    for (const { id } of RECITERS) {
      const timing: number[][] = json(`timing/${id}.json`)
      for (const r of rules) for (const e of r.examples ?? []) {
        const span = clipSpan(timing[q.index(e.surah, e.ayah)] ?? [], [e.words[0], e.words[1] + 1])
        if (!span || span[1] <= span[0]) missing.push(`${id} ${e.surah}:${e.ayah}`)
      }
    }
    expect(missing).toEqual([])
  })
})
