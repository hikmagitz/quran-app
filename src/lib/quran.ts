export interface Surah { id: number; ar: string; tr: string; en: string; fr: string; type: 'meccan' | 'medinan'; count: number }
interface Mushaf { pages: number[]; juz: number[]; quarters: number[] }

export const TOTAL = 6236
export const PAGES = 604

/** Everywhere in the app a verse is its 0-based position in the whole Quran (0 = 1:1, 6235 = 114:6). */
export class Quran {
  /** starts[s - 1] is the first verse of surah s. */
  readonly starts: number[] = []
  /** Share of a mushaf page each verse fills, so the weights on one page sum to 1. */
  readonly weights: Float64Array
  constructor(
    readonly arabic: string[], readonly en: string[], readonly fr: string[],
    readonly surahs: Surah[], readonly mushaf: Mushaf,
  ) {
    let n = 0
    for (const s of surahs) { this.starts.push(n); n += s.count }
    this.weights = new Float64Array(arabic.length)
    for (let p = 1; p <= mushaf.pages.length; p++) {
      const [from, to] = this.pageRange(p)
      const size = (i: number) => arabic[i].length + 6
      let sum = 0
      for (let i = from; i <= to; i++) sum += size(i)
      for (let i = from; i <= to; i++) this.weights[i] = size(i) / sum
    }
  }
  surahOf(i: number): Surah { return this.surahs[lastAtOrBefore(this.starts, i)] }
  ayahOf(i: number) { return i - this.starts[this.surahOf(i).id - 1] + 1 }
  index(surah: number, ayah: number) { return this.starts[surah - 1] + ayah - 1 }
  surahRange(id: number): [number, number] { return [this.starts[id - 1], this.starts[id - 1] + this.surahs[id - 1].count - 1] }
  pageOf(i: number) { return lastAtOrBefore(this.mushaf.pages, i) + 1 }
  juzOf(i: number) { return lastAtOrBefore(this.mushaf.juz, i) + 1 }
  pageRange(p: number): [number, number] { return [this.mushaf.pages[p - 1], (this.mushaf.pages[p] ?? this.arabic.length) - 1] }
  /** The part of each mushaf page that a surah fills, in order. */
  surahPages(id: number): { page: number; range: [number, number] }[] {
    const [start, end] = this.surahRange(id)
    const first = this.pageOf(start)
    return Array.from({ length: this.pageOf(end) - first + 1 }, (_, k) => {
      const [from, to] = this.pageRange(first + k)
      return { page: first + k, range: [Math.max(from, start), Math.min(to, end)] }
    })
  }
  weight(from: number, to: number) { let w = 0; for (let i = from; i <= to; i++) w += this.weights[i]; return w }
}

function lastAtOrBefore(sorted: number[], x: number) {
  let lo = 0, hi = sorted.length - 1
  while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (sorted[mid] <= x) lo = mid; else hi = mid - 1 }
  return lo
}

const fetchJson = async <T,>(name: string): Promise<T> => {
  const r = await fetch(`${import.meta.env.BASE_URL}data/${name}`)
  if (!r.ok) throw new Error(`${name}: HTTP ${r.status}`)
  return r.json()
}

export async function loadQuran() {
  const [ar, en, fr, surahs, mushaf] = await Promise.all([
    fetchJson<string[]>('arabic.json'), fetchJson<string[]>('en.json'), fetchJson<string[]>('fr.json'),
    fetchJson<Surah[]>('surahs.json'), fetchJson<Mushaf>('mushaf.json'),
  ])
  return new Quran(ar, en, fr, surahs, mushaf)
}

let searchText: Promise<string[]> | undefined
const loadSearch = () => (searchText ??= fetchJson<string[]>('search.json').catch((e) => { searchText = undefined; throw e }))

const foldArabic = (t: string) => t.normalize('NFC').replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ء/g, '')
const foldLatin = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘ʼ]/g, "'").toLowerCase()

/** Verses matching a phrase in Arabic (diacritics ignored), English or French, or a reference such as 2:255. */
export async function searchVerses(q: Quran, query: string): Promise<number[]> {
  const text = query.trim()
  const ref = /^(\d{1,3})\s*[:.\s]\s*(\d{1,3})$/.exec(text)
  if (ref) {
    const s = q.surahs[+ref[1] - 1]
    return s && +ref[2] >= 1 && +ref[2] <= s.count ? [q.index(s.id, +ref[2])] : []
  }
  if (text.length < 2) return []
  const hits: number[] = []
  if (/[\u0600-\u06FF]/.test(text)) {
    const needle = foldArabic(text)
    ;(await loadSearch()).forEach((v, i) => { if (foldArabic(v).includes(needle)) hits.push(i) })
  } else {
    const needle = foldLatin(text)
    for (let i = 0; i < q.arabic.length; i++) if (foldLatin(q.en[i]).includes(needle) || foldLatin(q.fr[i]).includes(needle)) hits.push(i)
  }
  return hits
}

export const isWord = (token: string) => /[\u0621-\u064A\u0671]/.test(token)
export const arabicDigits = (n: number) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[+d])

/** Every folder is a Hafs 'an 'Asim recitation with word timings available. */
export const RECITERS = [
  { id: 'Husary_Muallim_128kbps', name: 'Mahmoud Khalil Al-Husary', ar: 'محمود خليل الحصري', style: 'teaching' },
  { id: 'Husary_64kbps', name: 'Mahmoud Khalil Al-Husary', ar: 'محمود خليل الحصري', style: 'murattal' },
  { id: 'Minshawy_Murattal_128kbps', name: 'Mohamed Siddiq Al-Minshawi', ar: 'محمد صديق المنشاوي', style: 'murattal' },
  { id: 'Abdul_Basit_Murattal_64kbps', name: 'Abdul Basit Abdul Samad', ar: 'عبد الباسط عبد الصمد', style: 'murattal' },
  { id: 'Alafasy_128kbps', name: 'Mishary Rashid Alafasy', ar: 'مشاري راشد العفاسي', style: 'murattal' },
  { id: 'Abu_Bakr_Ash-Shaatree_128kbps', name: 'Abu Bakr Ash-Shatri', ar: 'أبو بكر الشاطري', style: 'murattal' },
  { id: 'Saood_ash-Shuraym_128kbps', name: 'Saud Ash-Shuraim', ar: 'سعود الشريم', style: 'murattal' },
] as const

const pad = (n: number) => String(n).padStart(3, '0')
export const audioUrl = (reciter: string, surah: number, ayah: number) =>
  `https://everyayah.com/data/${reciter}/${pad(surah)}${pad(ayah)}.mp3`

const timings = new Map<string, Promise<number[][]>>()
/** Word timings: per verse a flat [firstWord, endWord, startMs, endMs, ...]. Empty when unknown. */
export function loadTimings(reciter: string) {
  let t = timings.get(reciter)
  if (!t) timings.set(reciter, (t = fetchJson<number[][]>(`timing/${reciter}.json`).catch(() => { timings.delete(reciter); return [] })))
  return t
}
