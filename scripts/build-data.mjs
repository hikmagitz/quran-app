// Builds public/data/*.json from published sources. No Quran text is typed by hand.
//   node scripts/build-data.mjs <ara-quransimple.json> <dir with quran-align json files>
// The first is https://github.com/fawazahmed0/quran-api (editions/ara-quransimple.json),
// the second is the release archive of https://github.com/cpfair/quran-align
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { HafsLists } from 'quran-meta/hafs'

const require = createRequire(import.meta.url)
const [simplePath, timingDir] = process.argv.slice(2)
if (!simplePath || !timingDir) throw new Error('usage: build-data.mjs <ara-quransimple.json> <timing dir>')
const out = new URL('../public/data/', import.meta.url)
mkdirSync(new URL('timing/', out), { recursive: true })
const write = (name, data) => writeFileSync(new URL(name, out), JSON.stringify(data))
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'))

const en = require('quran-json/dist/quran_en.json')
const fr = require('quran-json/dist/quran_fr.json')

// QuranEnc encodes "open" tanween with three legacy code points. Unicode later gave them
// their own characters; standard fonts only draw those correctly.
const OPEN_TANWEEN = { '\u0657': '\u08F0', '\u065E': '\u08F1', '\u0656': '\u08F2' }
const fixTanween = (t) => t.replace(/[\u0657\u065E\u0656]/g, (c) => OPEN_TANWEEN[c])

const verses = en.flatMap((s) => s.verses)
write('arabic.json', verses.map((v) => fixTanween(v.text)))
write('en.json', verses.map((v) => v.translation))
write('fr.json', fr.flatMap((s) => s.verses.map((v) => v.translation)))
write('surahs.json', en.map((s, i) => ({
  id: s.id, ar: s.name, tr: s.transliteration, en: s.translation, fr: fr[i].translation,
  type: s.type, count: s.total_verses,
})))

// First verse (0-based) of every page, juz and quarter-hizb in the Madani mushaf.
const starts = (list) => list.slice(1, -1).map((id) => id - 1)
write('mushaf.json', {
  pages: starts(HafsLists.PageList), juz: starts(HafsLists.JuzList), quarters: starts(HafsLists.HizbQuarterList),
})

// Modern spelling without diacritics, used only to match searches.
const strip = (t) => t.normalize('NFC').replace(/[^\u0621-\u063A\u0641-\u064A ]/g, '').replace(/\s+/g, ' ').trim()
write('search.json', readJson(simplePath).quran.map((v) => {
  const words = strip(v.text).split(' ')
  return (v.verse === 1 && v.chapter !== 1 && v.chapter !== 9 ? words.slice(4) : words).join(' ')
}))

// Word timings: per verse a flat [firstWord, endWord, startMs, endMs, ...]. A verse whose word
// count disagrees with our text is left empty, so a wrong word is never highlighted.
const isWord = (t) => /[\u0621-\u064A\u0671]/.test(t)
const wordCount = verses.map((v) => v.text.split(' ').filter(isWord).length)
const offset = []
en.reduce((n, s) => ((offset[s.id] = n), n + s.total_verses), 0)
const RECITERS = ['Husary_64kbps', 'Husary_Muallim_128kbps', 'Minshawy_Murattal_128kbps', 'Alafasy_128kbps',
  'Abdul_Basit_Murattal_64kbps', 'Abu_Bakr_Ash-Shaatree_128kbps', 'Saood_ash-Shuraym_128kbps']
for (const r of RECITERS) {
  const flat = verses.map(() => [])
  let skipped = 0
  for (const { surah, ayah, segments = [] } of readJson(`${timingDir}/${r}.json`)) {
    const i = offset[surah] + ayah - 1
    const last = Math.max(0, ...segments.map((s) => s[1]))
    if (last === wordCount[i]) flat[i] = segments.flat()
    else skipped++
  }
  write(`timing/${r}.json`, flat)
  console.log(r, 'verses without word timing:', skipped)
}
