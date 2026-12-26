import { useSyncExternalStore } from 'react'
import { followAccount, session } from './account'
import { statsOf, type Friendship, type Profile, type Stats } from './friend-data'
import { dayKey } from './hifz'
import type { Quran } from './quran'
import { getState } from './store'

export interface Friend extends Friendship { stats: Stats | null }
interface Friends {
  /** off: nobody is signed in. */
  status: 'off' | 'loading' | 'failed' | 'ready'
  /** Null until this person turns Friends on. */
  me: Profile | null
  list: Friend[]
}

const OFF: Friends = { status: 'off', me: null, list: [] }
let friends = OFF
const listeners = new Set<() => void>()
const set = (p: Partial<Friends>) => { friends = { ...friends, ...p }; listeners.forEach((l) => l()) }
export const useFriends = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => friends)

let q: Quran | null = null
let uid = ''
/** Whose progress is on this device for certain: before the first sync it may still be someone else's. */
let savedUid = ''

const must = () => { const s = session(); if (!s || s.uid !== uid) throw new Error('signed out'); return s }
const stats = () => statsOf(q!, getState(), dayKey())

/** Sends friends the latest totals, if this person shares them and they changed. */
async function share() {
  const s = session(), me = friends.me
  if (!s || !me || !q || savedUid !== s.uid || uid !== s.uid) return
  const now = stats()
  if ((Object.keys(now) as (keyof Stats)[]).every((k) => now[k] === me[k])) return
  try {
    await s.cloud.shareStats(s.uid, now)
    if (uid === s.uid && friends.me) set({ me: { ...friends.me, ...now } })
  } catch (e) { console.error('Could not share progress with friends', e) }
}

let latest = 0
export async function loadFriends() {
  const s = session()
  if (!s) return
  const turn = ++latest
  if (friends.status !== 'ready') set({ status: 'loading' })
  try {
    const me = await s.cloud.readProfile(s.uid)
    const links = me ? await s.cloud.listFriendships(s.uid) : []
    const list = await Promise.all(links.map(async (f): Promise<Friend> => {
      // One friend who cannot be read, for example because they just left, must not hide the others.
      const p = f.state === 'friend' ? await s.cloud.readProfile(f.uid).catch(() => null) : null
      return { ...f, name: p?.name || f.name, stats: p }
    }))
    if (uid !== s.uid || turn !== latest) return
    set({ status: 'ready', me, list: list.sort((a, b) => a.name.localeCompare(b.name)) })
    void share()
  } catch (e) {
    console.error('Could not load friends', e)
    if (uid === s.uid && turn === latest && friends.status !== 'ready') set({ status: 'failed' })
  }
}

export function initFriends(quran: Quran) {
  if (q) return
  q = quran
  const changed = () => {
    const now = session()?.uid ?? ''
    if (now === uid) return
    uid = now; savedUid = ''
    set(OFF)
    if (uid) void loadFriends()
  }
  followAccount(changed, () => { savedUid = session()?.uid ?? ''; void share() })
  changed()
}

/** Fails until progress is synced, so that nothing wrong is shared. */
export async function turnOn(name: string) {
  const s = must()
  if (!q || savedUid !== s.uid) throw new Error('not synced yet')
  const me = await s.cloud.openFriends(s.uid, name, stats())
  if (uid === s.uid) set({ me, list: [] })
}
export async function turnOff() {
  const s = must()
  await s.cloud.closeFriends(s.uid)
  latest++
  if (uid === s.uid) set({ me: null, list: [] })
}
export async function changeMe(name: string, newCode = false) {
  const s = must()
  const change = await s.cloud.changeProfile(s.uid, friends.me!, name, newCode)
  if (uid === s.uid && friends.me) set({ me: { ...friends.me, ...change } })
}

export type Added = { result: 'friendNoCode' | 'friendOwnCode' } | { result: 'friendAlready' | 'friendSentTo' | 'friendNow'; name: string }
export async function addByCode(code: string): Promise<Added> {
  const s = must()
  const to = await s.cloud.findCode(code)
  if (!to) return { result: 'friendNoCode' }
  if (to.uid === s.uid) return { result: 'friendOwnCode' }
  // The list on screen may be old: they could have asked first in the meantime.
  const known = (await s.cloud.listFriendships(s.uid)).find((f) => f.uid === to.uid)
  if (known && known.state !== 'received') { await loadFriends(); return { result: 'friendAlready', name: to.name } }
  if (known) await s.cloud.acceptFriend(s.uid, to.uid)
  else await s.cloud.askFriend(s.uid, friends.me!.name, code, to)
  await loadFriends()
  return { result: known ? 'friendNow' : 'friendSentTo', name: to.name }
}
export async function accept(f: Friend) { const s = must(); await s.cloud.acceptFriend(s.uid, f.uid); await loadFriends() }
export async function remove(f: Friend) { const s = must(); await s.cloud.removeFriend(s.uid, f.uid); await loadFriends() }

// An invitation opened before signing in waits here until there is an account to use it with.
const INVITE = 'quran-invite'
export const keepInvite = (code: string) => sessionStorage.setItem(INVITE, code)
export function takeInvite() { const c = sessionStorage.getItem(INVITE); sessionStorage.removeItem(INVITE); return c }
