import type { Passage } from './hifz'
import { parseState, type State } from './store'

/** The part of the app's state that belongs to the person rather than the device. */
export type Progress = Pick<State, 'plan' | 'passages' | 'log' | 'bookmarks' | 'last'>

export const pickProgress = (s: Progress): Progress =>
  ({ plan: s.plan, passages: s.passages, log: s.log, bookmarks: s.bookmarks, last: s.last })
export const emptyProgress = () => pickProgress(parseState({}))
export const isEmpty = (p: Progress) => canonical(p) === canonical(emptyProgress())

/** The same text for the same progress, whatever order it was recorded in. */
export function canonical(p: Progress): string {
  return JSON.stringify([
    p.plan && [p.plan.order, p.plan.pages],
    [...p.passages].sort((a, b) => a.from - b.from).map((x) => [x.from, x.to, x.level, x.due, x.learned, x.last]),
    Object.keys(p.log).sort().map((d) => [d, p.log[d].learned, p.log[d].revised]),
    [...p.bookmarks].sort((a, b) => a - b),
    p.last,
  ])
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const mark = (p?: Passage) => (p ? `${p.level}|${p.due}|${p.learned}|${p.last}` : '')

/** When both devices touched a verse, the latest revision counts; on the same day, the one due sooner. */
function later(a: Passage | undefined, b: Passage | undefined) {
  if (!a || !b) return a ?? b
  if (a.last !== b.last) return a.last > b.last ? a : b
  return a.due <= b.due ? a : b
}

function mergePassages(base: Passage[] | null, mine: Passage[], theirs: Passage[]): Passage[] {
  const byVerse = (list: Passage[]) => { const m = new Map<number, Passage>(); for (const p of list) for (let i = p.from; i <= p.to; i++) m.set(i, p); return m }
  const b = base && byVerse(base), m = byVerse(mine), t = byVerse(theirs)
  const out: Passage[] = []
  let open: Passage | undefined
  for (const i of [...new Set([...m.keys(), ...t.keys()])].sort((x, y) => x - y)) {
    const was = mark(b?.get(i)), x = m.get(i), y = t.get(i)
    const pick = b && mark(x) === was ? y : b && mark(y) === was ? x : later(x, y)
    if (pick && pick === open && out[out.length - 1].to === i - 1) out[out.length - 1].to = i
    else if (pick) out.push({ ...pick, from: i, to: i })
    open = pick
  }
  return out
}

/**
 * Combines progress from this device with the account's. `base` is what both agreed on at the last
 * sync, so a change made on only one side always wins. Without a base (first sign-in on a device),
 * nothing learned on either side is dropped.
 */
export function mergeProgress(base: Progress | null, mine: Progress, theirs: Progress): Progress {
  const one = <T,>(b: T | undefined, x: T, y: T) => (base && same(y, b) ? x : y)
  const log: Progress['log'] = {}
  for (const day of new Set([...Object.keys(mine.log), ...Object.keys(theirs.log)])) {
    const none = { learned: 0, revised: 0 }
    const b = base?.log[day] ?? none, x = mine.log[day] ?? none, y = theirs.log[day] ?? none
    const add = (k: 'learned' | 'revised') => (base ? Math.max(0, x[k] + y[k] - b[k]) : Math.max(x[k], y[k]))
    log[day] = { learned: add('learned'), revised: add('revised') }
  }
  const b = new Set(base?.bookmarks), x = new Set(mine.bookmarks), y = new Set(theirs.bookmarks)
  return {
    plan: base ? one(base.plan, mine.plan, theirs.plan) : theirs.plan ?? mine.plan,
    last: base ? one(base.last, mine.last, theirs.last) : theirs.last || mine.last,
    log,
    passages: mergePassages(base?.passages ?? null, mine.passages, theirs.passages),
    // Kept when both have it, or when one side added it since the last sync.
    bookmarks: [...new Set([...x, ...y])].filter((i) => (x.has(i) && y.has(i)) || !b.has(i)).sort((p, q) => p - q),
  }
}
