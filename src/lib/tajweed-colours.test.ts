import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { Quran } from './quran'
import { colourVerse } from './tajweed-colours'

const json = (f: string) => JSON.parse(readFileSync(new URL(`../../public/data/${f}`, import.meta.url), 'utf8'))
const q = new Quran(json('arabic.json'), json('en.json'), json('fr.json'), json('surahs.json'), json('mushaf.json'))
/** The coloured letters of a verse without their vowel signs, as "colour letters". */
const colours = (surah: number, ayah: number) => {
  const text = q.arabic[q.index(surah, ayah)]
  return colourVerse(text).map(([a, b, c]) => `${c} ${text.slice(a, b).replace(/[^\u0621-\u063A\u0641-\u064A\u0671]/g, '')}`)
}

describe('tajweed colours', () => {
  it('stay inside the verse, in order, without overlapping', () => {
    for (const text of q.arabic) {
      let at = 0
      for (const [a, b] of colourVerse(text)) { expect(a).toBeGreaterThanOrEqual(at); expect(b).toBeGreaterThan(a); at = b }
      expect(at).toBeLessThanOrEqual(text.length)
    }
  })
  it('never split a letter from its vowel signs', () => {
    for (const text of q.arabic) for (const [a, b] of colourVerse(text)) {
      expect(text[a]).not.toMatch(/\p{Mn}/u)
      expect(text[b] ?? '').not.toMatch(/\p{Mn}/u)
    }
  })
  it('tell the kinds of madd apart', () => {
    expect(colours(1, 7)).toContain('madd6 ا')
    expect(colours(2, 1)).toEqual(['madd6 لم'])
    expect(colours(110, 1)).toContain('madd45 ا')
    expect(colours(108, 1)).toContain('madd45 ا')
    expect(colours(1, 2)).toContain('madd246 ي')
    expect(colours(106, 3)).toContain('madd246 ي')
    // The hamzah that follows is in the next verse, and the reader has stopped.
    expect(colours(20, 92).filter((c) => c.startsWith('madd'))).toEqual([])
  })
  it('find the nasal sound, and leave a clear noon alone', () => {
    expect(colours(113, 2)).toContain('ghunnah ن')
    expect(colours(104, 4)).toContain('ghunnah ن')
    expect(colours(96, 15)).toContain('ghunnah ع')
    expect(colours(111, 5)).toContain('ghunnah من')
    expect(colours(106, 4).some((c) => c === 'ghunnah ن')).toBe(false)
    expect(colours(75, 27)).toEqual(['madd246 ا', 'qalqalah ق'])
  })
  it('find qalqalah on a sukoon and on the last letter', () => {
    expect(colours(112, 3)).toEqual(['qalqalah د', 'qalqalah د'])
    expect(colours(113, 1)).toContain('qalqalah ق')
  })
  it('grey only what is not read', () => {
    expect(colours(91, 1)).toContain('silent ٱل')
    expect(colours(2, 5)).toContain('silent ن')
    expect(colours(23, 118)).toContain('silent ل')
    // Begun with, the alif is read. The name of Allah keeps its lams.
    expect(colourVerse(q.arabic[1])[0][0]).toBeGreaterThan(0)
    expect(colours(112, 1)).toEqual(['silent ٱ', 'qalqalah د'])
    // This merging is incomplete, so the letter is still heard.
    expect(colours(5, 28)).not.toContain('silent ط')
  })
})
