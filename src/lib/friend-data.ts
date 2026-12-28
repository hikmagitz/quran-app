import { addDays, streak } from './hifz'
import type { State } from './store'

/** The only parts of someone's progress that friends receive. */
export interface Stats { streak: number; /** The last day of reading, learning or revising, or ''. */ last: string }
export interface Profile extends Stats { name: string; code: string }
export interface Friendship { uid: string; name: string; state: 'friend' | 'sent' | 'received' }

export const NAME_MAX = 40
export const cleanName = (s: string) => s.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX)

// Without 0, 1, I, L and O, which are easy to confuse when read aloud or copied.
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'
export function makeCode() {
  let code = ''
  // 248 is the largest multiple of 31 in a byte, so every letter is equally likely.
  while (code.length < 8) for (const b of crypto.getRandomValues(new Uint8Array(16))) if (b < 248 && code.length < 8) code += LETTERS[b % 31]
  return code
}
export const showCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`
/** Reads a typed code or a pasted invitation link. Null when it cannot be a code. */
export function readCode(text: string) {
  const code = text.trim().replace(/^.*\//, '').replace(/[\s-]/g, '').toUpperCase()
  return code.length === 8 && [...code].every((c) => LETTERS.includes(c)) ? code : null
}

/** The same name for a pair of people, whoever asks. */
export const pairId = (a: string, b: string) => [a, b].sort().join('_')

export function statsOf(log: State['log'], today: string): Stats {
  const days = Object.keys(log).sort()
  return { streak: streak(days, today), last: days[days.length - 1] ?? '' }
}

/** A streak is only shared when its owner opens the app, so it ends here once they miss a day. Allows for a friend in an earlier time zone. */
export const currentStreak = (s: Stats, today: string) => (s.last >= addDays(today, -2) ? s.streak : 0)

export function parseProfile(d: Record<string, any>): Profile {
  return { name: String(d.name ?? ''), code: String(d.code ?? ''), streak: Number.isFinite(d.streak) ? d.streak : 0, last: /^\d{4}-\d\d-\d\d$/.test(d.last) ? d.last : '' }
}
