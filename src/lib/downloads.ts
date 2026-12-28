// Recitations kept on the phone, so they play without a connection. Only the Android app offers this:
// the website itself needs a connection to open.
import { useSyncExternalStore } from 'react'
import { native, phone } from './native'
import { audioUrl, TOTAL, type Quran } from './quran'

const CACHE = 'recitations-v1'
const KEY = 'quran-downloads-v1'
const PARALLEL = 4
const TRIES = 3

interface Job { reciter: string; surah: number }
export interface Downloads {
  /** Per reciter, the surahs that are complete on this phone. */
  done: Record<string, number[]>
  /** The first one is under way. */
  queue: Job[]
  /** Verses of the first surah in the queue that are here already. */
  verses: number
  failed: 'network' | 'space' | null
}

function readDone(): Downloads['done'] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    return Object.fromEntries(Object.entries(raw).map(([r, ids]) => [r, (ids as unknown[]).filter((n): n is number => Number.isInteger(n) && +n! >= 1 && +n! <= 114)]))
  } catch { return {} }
}

let state: Downloads = { done: native ? readDone() : {}, queue: [], verses: 0, failed: null }
const listeners = new Set<() => void>()
function set(p: Partial<Downloads>) {
  state = { ...state, ...p }
  if (p.done) try { localStorage.setItem(KEY, JSON.stringify(p.done)) } catch (e) { console.error('Could not save the list of downloads', e) }
  listeners.forEach((l) => l())
}
export const getDownloads = () => state
export const useDownloads = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, getDownloads)

export const onPhone = (reciter: string, surah: number) => state.done[reciter]?.includes(surah) ?? false
const mark = (reciter: string, surah: number, here: boolean) => {
  const rest = (state.done[reciter] ?? []).filter((x) => x !== surah)
  set({ done: { ...state.done, [reciter]: here ? [...rest, surah].sort((a, b) => a - b) : rest } })
}

/** Every verse of the surah, and the basmala that is recited before it. */
export function filesOf(reciter: string, surah: number, count: number) {
  const files = Array.from({ length: count }, (_, k) => audioUrl(reciter, surah, k + 1))
  return surah === 1 || surah === 9 ? files : [audioUrl(reciter, 1, 1), ...files]
}

/** About how many bytes each surah takes: the length of its audio at the reciter's bit rate. */
export function surahBytes(q: Quran, reciter: string, timings: number[][]): number[] {
  const rate = Number(/_(\d+)kbps$/.exec(reciter)![1]) * 125
  let ms = 0, letters = 0
  const length = (i: number) => timings[i]?.at(-1) ?? 0
  for (let i = 0; i < TOTAL; i++) if (length(i)) { ms += length(i); letters += q.arabic[i].length }
  return q.surahs.map((s) => {
    const [from, to] = q.surahRange(s.id)
    let sum = 0
    // 70 ms a letter is a usual pace, for a reciter whose timings did not load.
    for (let i = from; i <= to; i++) sum += length(i) || q.arabic[i].length * (letters ? ms / letters : 70)
    return sum / 1000 * rate
  })
}

/** Where to play a verse from: the web address at once, or a promise of the copy on this phone. */
export function source(reciter: string, surah: number, ayah: number): string | Promise<string> {
  const url = audioUrl(reciter, surah, ayah)
  const here = onPhone(reciter, surah) || (surah === 1 && ayah === 1 && !!state.done[reciter]?.length)
  if (!here) return url
  return caches.open(CACHE).then((c) => c.match(url)).then(async (r) => (r ? URL.createObjectURL(await r.blob()) : url)).catch(() => url)
}

let stopper: AbortController | null = null

export function download(q: Quran, reciter: string, surahs: number[]) {
  const wanted = surahs.filter((id) => !onPhone(reciter, id) && !state.queue.some((j) => j.reciter === reciter && j.surah === id))
  set({ queue: [...state.queue, ...wanted.map((surah) => ({ reciter, surah }))], failed: null })
  if (!stopper) void run(q)
}

export function cancelDownloads() { stopper?.abort(); set({ queue: [], verses: 0 }) }
export const dismissFailure = () => set({ failed: null })

async function run(q: Quran) {
  const stop = (stopper = new AbortController())
  // Android pauses the app's work when the screen goes off.
  void phone.keepAwake({ on: true }).catch(() => {})
  try {
    const cache = await caches.open(CACHE)
    for (let job = state.queue[0]; job && !stop.signal.aborted; job = state.queue[0]) {
      const files = filesOf(job.reciter, job.surah, q.surahs[job.surah - 1].count)
      set({ verses: 0 })
      let next = 0
      const worker = async () => {
        while (next < files.length && !stop.signal.aborted) {
          await keep(cache, files[next++], stop.signal)
          if (!stop.signal.aborted) set({ verses: state.verses + 1 })
        }
      }
      await Promise.all(Array.from({ length: PARALLEL }, worker))
      if (stop.signal.aborted) break
      mark(job.reciter, job.surah, true)
      set({ queue: state.queue.slice(1), verses: 0 })
    }
  } catch (e) {
    // What was saved so far stays, so pressing Download again carries on from here.
    if (!stop.signal.aborted) {
      console.error('Download failed', e)
      stop.abort()
      set({ queue: [], verses: 0, failed: (e as Error).name === 'QuotaExceededError' ? 'space' : 'network' })
    }
  } finally {
    if (stopper === stop) { stopper = null; void phone.keepAwake({ on: false }).catch(() => {}) }
  }
}

async function keep(cache: Cache, url: string, signal: AbortSignal) {
  if (await cache.match(url)) return
  for (let attempt = 1; ; attempt++) {
    try {
      const r = await fetch(url, { signal })
      if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`)
      return await cache.put(url, r)
    } catch (e) {
      if (signal.aborted) return
      if (attempt === TRIES || (e as Error).name === 'QuotaExceededError') throw e
      await new Promise((ok) => setTimeout(ok, attempt * 1000))
    }
  }
}

export async function remove(q: Quran, reciter: string, surahs: number[]) {
  for (const id of surahs) mark(reciter, id, false)
  const cache = await caches.open(CACHE)
  const basmala = audioUrl(reciter, 1, 1)
  for (const id of surahs) {
    // The other surahs still need the basmala.
    const files = filesOf(reciter, id, q.surahs[id - 1].count).filter((f) => f !== basmala || !state.done[reciter]?.length)
    await Promise.all(files.map((f) => cache.delete(f)))
  }
}
