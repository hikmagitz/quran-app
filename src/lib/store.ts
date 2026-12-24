import { useSyncExternalStore } from 'react'
import type { Order, Passage } from './hifz'
import type { Lang } from './i18n'
import { isPlace, METHOD_IDS, type PrayerSettings } from './prayer'

export interface State {
  lang: Lang
  theme: 'auto' | 'light' | 'dark'
  showEn: boolean
  showFr: boolean
  /** Colours the letters that a tajweed rule changes. */
  tajweed: boolean
  size: number
  font: 'amiri' | 'scheherazade'
  view: 'verses' | 'page'
  reciter: string
  rate: number
  repeat: number
  echo: boolean
  plan: { order: Order; pages: number } | null
  passages: Passage[]
  /** Pages newly learned and passages revised, per day. */
  log: Record<string, { learned: number; revised: number }>
  bookmarks: number[]
  last: number
  /** Stays on the device: accounts never receive the location. */
  prayer: PrayerSettings
}

const KEY = 'quran-hifz-v1'
const defaults: State = {
  lang: 'en', theme: 'auto', showEn: true, showFr: true, tajweed: false, size: 32, font: 'amiri', view: 'verses',
  reciter: 'Husary_Muallim_128kbps', rate: 1, repeat: 1, echo: false,
  plan: null, passages: [], log: {}, bookmarks: [], last: 0,
  prayer: { place: null, method: 'auto', asr: 'standard' },
}

const isVerse = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) < 6236
const isDay = (d: unknown): d is string => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d)

/** Accepts saved or imported data, dropping any field that is missing or malformed. */
export function parseState(raw: unknown): State {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) throw new Error('not a backup')
  const r = raw as Record<string, any>
  const pick = <T,>(key: keyof State, ok: (v: any) => boolean): T => (ok(r[key]) ? r[key] : defaults[key]) as T
  const oneOf = (...v: unknown[]) => (x: unknown) => v.includes(x)
  const num = (min: number, max: number) => (x: unknown) => typeof x === 'number' && x >= min && x <= max
  const bool = (x: unknown) => typeof x === 'boolean'
  return {
    lang: pick('lang', oneOf('en', 'fr', 'ar')), theme: pick('theme', oneOf('auto', 'light', 'dark')),
    showEn: pick('showEn', bool), showFr: pick('showFr', bool), tajweed: pick('tajweed', bool), size: pick('size', num(20, 60)),
    font: pick('font', oneOf('amiri', 'scheherazade')), view: pick('view', oneOf('verses', 'page')),
    reciter: pick('reciter', (x) => typeof x === 'string'), rate: pick('rate', num(0.5, 2)),
    repeat: pick('repeat', num(1, 100)), echo: pick('echo', bool),
    plan: pick('plan', (p) => !!p && oneOf('short', 'forward')(p.order) && num(0.05, 20)(p.pages)),
    passages: (Array.isArray(r.passages) ? r.passages : []).filter((p: any) =>
      p && isVerse(p.from) && isVerse(p.to) && p.from <= p.to && num(0, 5)(p.level) && isDay(p.due) && isDay(p.learned) && isDay(p.last)),
    log: Object.fromEntries(Object.entries(r.log ?? {}).filter(([d, v]: [string, any]) =>
      isDay(d) && v && Number.isFinite(v.learned) && Number.isFinite(v.revised))) as State['log'],
    bookmarks: (Array.isArray(r.bookmarks) ? r.bookmarks : []).filter(isVerse),
    last: pick('last', isVerse),
    prayer: {
      place: isPlace(r.prayer?.place) ? r.prayer.place : null,
      method: METHOD_IDS.includes(r.prayer?.method) ? r.prayer.method : 'auto',
      asr: r.prayer?.asr === 'hanafi' ? 'hanafi' : 'standard',
    },
  }
}

function load(): State {
  try { return parseState(JSON.parse(localStorage.getItem(KEY) ?? '{}')) } catch { return defaults }
}

let state = load()
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export const getState = () => state
export function setState(patch: Partial<State> | ((s: State) => Partial<State>)) {
  state = { ...state, ...(typeof patch === 'function' ? patch(state) : patch) }
  try { localStorage.setItem(KEY, JSON.stringify(state)) } catch (e) { console.error('Could not save progress', e) }
  emit()
}
export function subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l) } }
export const useStore = () => useSyncExternalStore(subscribe, getState)

// Two tabs open on the app must not overwrite each other's progress.
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === KEY) { state = load(); emit() } })

export function logDay(day: string, add: { learned?: number; revised?: number }) {
  setState((s) => {
    const d = s.log[day] ?? { learned: 0, revised: 0 }
    return { log: { ...s.log, [day]: { learned: d.learned + (add.learned ?? 0), revised: d.revised + (add.revised ?? 0) } } }
  })
}
