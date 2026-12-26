import type { Quran } from './quran'

export type Range = [from: number, to: number]
export interface Passage { from: number; to: number; level: number; due: string; learned: string; last: string }
export type Order = 'short' | 'forward'
export type Grade = 'again' | 'hard' | 'good' | 'easy'

/** Days until the next revision at each level. The cap brings every passage back at least monthly. */
export const INTERVALS = [1, 3, 7, 14, 21, 30]

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export function addDays(day: string, n: number) {
  const [y, m, d] = day.split('-').map(Number)
  return dayKey(new Date(y, m - 1, d + n))
}

export function memorizedMap(total: number, passages: Passage[]) {
  const map = new Uint8Array(total)
  for (const p of passages) map.fill(1, p.from, p.to + 1)
  return map
}

export const memorizedPages = (q: Quran, known: Uint8Array) => known.reduce((n, k, i) => (k ? n + q.weights[i] : n), 0)
export const roundPages = (n: number) => (n >= 10 ? Math.floor(n) : Math.floor(n * 10) / 10)

/** How much of a range is memorized, from 0 to 1. */
export function memorizedShare(known: Uint8Array, [from, to]: Range) {
  let n = 0
  for (let i = from; i <= to; i++) n += known[i]
  return n / (to - from + 1)
}

export function surahOrder(order: Order, count = 114) {
  const all = Array.from({ length: count }, (_, i) => i + 1)
  return order === 'forward' ? all : [1, ...all.slice(1).reverse()]
}

/** The next verses to learn, up to `budget` pages. Each returned range stays inside one surah. */
export function nextLesson(q: Quran, known: Uint8Array, order: Order, budget: number): Range[] {
  const out: Range[] = []
  let used = 0
  for (const id of surahOrder(order, q.surahs.length)) {
    const [start, end] = q.surahRange(id)
    let open: Range | null = null
    for (let i = start; i <= end; i++) {
      if (known[i]) { open = null; continue }
      const w = q.weights[i]
      if (used > 0 && used + w > budget * 1.1) return out
      if (open) open[1] = i
      else out.push((open = [i, i]))
      used += w
    }
  }
  return out
}

export function intervalAfter(level: number, grade: Grade) {
  const next = grade === 'again' ? 0 : grade === 'hard' ? level : level + (grade === 'good' ? 1 : 2)
  const capped = Math.min(next, INTERVALS.length - 1)
  return { level: capped, days: INTERVALS[capped] }
}

export function review(p: Passage, grade: Grade, today: string): Passage {
  const { level, days } = intervalAfter(p.level, grade)
  return { ...p, level, due: addDays(today, days), last: today }
}

export const duePassages = (passages: Passage[], today: string) =>
  passages.filter((p) => p.due <= today).sort((a, b) => a.due.localeCompare(b.due) || a.from - b.from)

export function learn(passages: Passage[], [from, to]: Range, today: string): Passage[] {
  return [...forget(passages, [from, to]), { from, to, level: 0, due: addDays(today, INTERVALS[0]), learned: today, last: today }]
}

/** Removes verses from memory, keeping whatever part of a passage lies outside the range. */
export function forget(passages: Passage[], [from, to]: Range): Passage[] {
  return passages.flatMap((p) => {
    if (p.to < from || p.from > to) return [p]
    const rest: Passage[] = []
    if (p.from < from) rest.push({ ...p, to: from - 1 })
    if (p.to > to) rest.push({ ...p, from: to + 1 })
    return rest
  })
}

/** Records verses the user knew before starting, cut at page breaks, with first revisions spread over two weeks. */
export function addKnown(q: Quran, passages: Passage[], [from, to]: Range, today: string): Passage[] {
  const known = memorizedMap(q.arabic.length, passages)
  const added: Passage[] = []
  for (let i = from; i <= to; i++) {
    if (known[i]) continue
    const prev = added[added.length - 1]
    if (prev && prev.to === i - 1 && q.pageOf(prev.from) === q.pageOf(i)) prev.to = i
    else {
      const due = addDays(today, 1 + ((passages.length + added.length) % 14))
      added.push({ from: i, to: i, level: 3, due, learned: today, last: today })
    }
  }
  return [...passages, ...added]
}

export function streak(days: Iterable<string>, today: string) {
  const set = new Set(days)
  let day = set.has(today) ? today : addDays(today, -1)
  let n = 0
  while (set.has(day)) { n++; day = addDays(day, -1) }
  return n
}
