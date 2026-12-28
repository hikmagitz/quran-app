import { useSyncExternalStore } from 'react'
import type * as Cloud from './cloud'
import { firebaseConfig } from './firebase-config'
import { canonical, emptyProgress, mergeProgress, pickProgress, type Progress } from './progress'
import { getState, parseState, setState, subscribe } from './store'

export interface Account {
  /** off: accounts are not configured, or not loaded yet. */
  status: 'off' | 'loading' | 'failed' | 'out' | 'in'
  email: string
  password: boolean
  sync: 'saving' | 'saved' | 'error'
}

/** What the account and this device agreed on at the last sync, and whose account it was. */
interface Base { uid: string; progress: Progress }
const KEY = 'quran-sync-v1'
const DELAY = 3000

export const accountsAvailable = !!firebaseConfig

let account: Account = { status: 'off', email: '', password: false, sync: 'saved' }
const listeners = new Set<() => void>()
const set = (p: Partial<Account>) => { account = { ...account, ...p }; listeners.forEach((l) => l()) }
const watch = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
export const useAccount = () => useSyncExternalStore(watch, () => account)

let cloud: typeof Cloud | null = null
let user: Cloud.User | null = null
let timer = 0
let running: Promise<boolean> | null = null

function readBase(): Base | null {
  try {
    const b = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return b && typeof b.uid === 'string' ? { uid: b.uid, progress: pickProgress(parseState(b.progress)) } : null
  } catch { return null }
}
const writeBase = (b: Base | null) => { if (b) localStorage.setItem(KEY, JSON.stringify(b)); else localStorage.removeItem(KEY) }

/** The signed-in person, for the friends feature. */
export const session = () => (cloud && user ? { cloud, uid: user.uid } : null)
let saved: () => void = () => {}
/** Calls `changed` when someone signs in or out, and `onSaved` each time this device and the account agree. */
export function followAccount(changed: () => void, onSaved: () => void) { watch(changed); saved = onSaved }

const mine = () => pickProgress(getState())

export async function openAccounts() {
  if (!accountsAvailable || account.status === 'loading' || cloud) return
  set({ status: 'loading' })
  try { cloud = await import('./cloud') } catch { return set({ status: 'failed' }) }
  cloud.watchUser((u) => {
    user = u
    if (!u) return set({ status: 'out', email: '' })
    set({ status: 'in', email: u.email ?? '', password: cloud!.usesPassword(u) })
    void sync()
  })
}

/** Resolves to whether this device and the account now agree. */
export function sync(): Promise<boolean> {
  clearTimeout(timer)
  // A sync already under way may have missed the latest change, so follow it with another.
  if (running) return running.then(() => (dirty() ? sync() : account.sync === 'saved'))
  running = run().finally(() => { running = null })
  return running
}

async function run() {
  const u = user
  if (!u || !cloud) return false
  let base = readBase()
  if (base && base.uid !== u.uid) {
    // Progress left here by a different account must not flow into this one.
    writeBase(base = null)
    setState(emptyProgress())
  }
  // The 'online' event syncs again, so there is no need to wait for a request to fail.
  if (!navigator.onLine) { set({ sync: 'error' }); return false }
  set({ sync: 'saving' })
  const sent = mine()
  try {
    const agreed = await cloud.exchange(u.uid, base?.progress ?? null, sent)
    if (user?.uid !== u.uid) return false
    // Keep anything done on this device while the request was under way.
    const now = mergeProgress(sent, mine(), agreed)
    writeBase({ uid: u.uid, progress: agreed })
    if (canonical(now) !== canonical(mine())) setState(now)
    set({ sync: 'saved' })
    saved()
    schedule()
    return true
  } catch (e) {
    console.error('Sync failed', e)
    if (user?.uid === u.uid) set({ sync: 'error' })
    return false
  }
}

const dirty = () => { const b = readBase(); return !!user && (b?.uid !== user.uid || canonical(b.progress) !== canonical(mine())) }
function schedule() {
  if (!user) return
  clearTimeout(timer)
  timer = window.setTimeout(() => { if (dirty()) void sync() }, DELAY)
}

export function startAccounts() {
  if (!accountsAvailable) return
  if (readBase()) void openAccounts()
  let seen = mine()
  subscribe(() => {
    const next = mine()
    if ((Object.keys(next) as (keyof Progress)[]).some((k) => next[k] !== seen[k])) { seen = next; schedule() }
  })
  window.addEventListener('online', () => { if (user) void sync() })
  // Leaving the app saves at once; coming back picks up what other devices did.
  document.addEventListener('visibilitychange', () => { if (user && (!document.hidden || dirty())) void sync() })
}

export const signInGoogle = async () => { await cloud!.withGoogle() }
export const signInEmail = async (email: string, password: string, create: boolean) => { await cloud!.withEmail(email, password, create) }
export const resetPassword = (email: string) => cloud!.resetPassword(email)

/** Signs out only once everything is saved, then clears the progress from this device. */
export async function signOutSafely() {
  if (!(await sync()) || dirty() && !(await sync())) return false
  clearTimeout(timer)
  await cloud!.leave()
  writeBase(null)
  setState(emptyProgress())
  return true
}

/** Deletes the account and its saved progress. The copy on this device stays. */
export async function deleteAccount(password: string) {
  await running
  const u = user!
  clearTimeout(timer)
  user = null
  try { await cloud!.deleteAccount(u, password) } catch (e) { user = u; throw e }
  writeBase(null)
}
