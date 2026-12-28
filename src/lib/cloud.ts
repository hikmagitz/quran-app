// Everything that talks to Firebase. Loaded only when someone uses an account.
import { initializeApp } from 'firebase/app'
import {
  connectAuthEmulator, createUserWithEmailAndPassword, deleteUser, EmailAuthProvider, getAuth, GoogleAuthProvider, indexedDBLocalPersistence, initializeAuth, onAuthStateChanged,
  reauthenticateWithCredential, reauthenticateWithPopup, sendPasswordResetEmail, signInWithCredential, signInWithEmailAndPassword, signInWithPopup, signOut, type User,
} from 'firebase/auth'
import {
  collection, connectFirestoreEmulator, deleteDoc, doc, getDoc, getDocs, getFirestore, query, runTransaction, serverTimestamp, setDoc, updateDoc, where, writeBatch,
} from 'firebase/firestore/lite'
import { firebaseConfig, googleClientId, useEmulator } from './firebase-config'
import { makeCode, pairId, parseProfile, type Friendship, type Profile, type Stats } from './friend-data'
import { native, phone } from './native'
import { getState, parseState } from './store'
import { mergeProgress, pickProgress, canonical, type Progress } from './progress'

const app = initializeApp(firebaseConfig!)
const auth = native ? initializeAuth(app, { persistence: indexedDBLocalPersistence }) : getAuth(app)
const db = getFirestore(app)
if (useEmulator) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}
const progressDoc = (uid: string) => doc(db, 'users', uid)
const localize = () => { auth.languageCode = getState().lang }

export type { User }
export const watchUser = (cb: (u: User | null) => void) => onAuthStateChanged(auth, cb)
/** Google refuses its sign-in page inside apps, so the Android app asks the phone for the account. */
const phoneCredential = async () => GoogleAuthProvider.credential((await phone.googleSignIn({ clientId: googleClientId })).idToken)
export const withGoogle = async () => {
  localize()
  return native ? signInWithCredential(auth, await phoneCredential()) : signInWithPopup(auth, new GoogleAuthProvider())
}
export const withEmail = (email: string, password: string, create: boolean) =>
  (create ? createUserWithEmailAndPassword : signInWithEmailAndPassword)(auth, email, password)
export const resetPassword = (email: string) => { localize(); return sendPasswordResetEmail(auth, email) }
export const leave = () => signOut(auth)
export const usesPassword = (u: User) => u.providerData.some((p) => p.providerId === 'password')

export async function deleteAccount(u: User, password: string) {
  // Firebase only deletes an account right after its owner has proved who they are.
  if (usesPassword(u)) await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email!, password))
  else if (native) await reauthenticateWithCredential(u, await phoneCredential())
  else await reauthenticateWithPopup(u, new GoogleAuthProvider())
  await closeFriends(u.uid)
  await deleteDoc(progressDoc(u.uid))
  await deleteUser(u)
}

/** Merges this device's progress with the account's and returns what both now hold. */
export function exchange(uid: string, base: Progress | null, mine: Progress): Promise<Progress> {
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(progressDoc(uid))
    // Unreadable data throws here, so it is never overwritten.
    const theirs = snap.exists() ? pickProgress(parseState(JSON.parse(snap.get('data')))) : null
    const merged = theirs ? mergeProgress(base, mine, theirs) : mine
    if (!theirs || canonical(merged) !== canonical(theirs)) tx.set(progressDoc(uid), { data: JSON.stringify(merged), updatedAt: serverTimestamp() })
    return merged
  })
}

// Friends. firestore.rules decides who may read and write each of these.
const profileDoc = (uid: string) => doc(db, 'profiles', uid)
const codeDoc = (code: string) => doc(db, 'codes', code)
const friendshipDoc = (a: string, b: string) => doc(db, 'friendships', pairId(a, b))
const myFriendships = (uid: string) => getDocs(query(collection(db, 'friendships'), where('users', 'array-contains', uid)))

export async function readProfile(uid: string): Promise<Profile | null> {
  const snap = await getDoc(profileDoc(uid))
  return snap.exists() ? parseProfile(snap.data()) : null
}

/** Starts sharing under a name, with a new code that others can add. */
export async function openFriends(uid: string, name: string, stats: Stats): Promise<Profile> {
  const profile = { name, code: makeCode(), ...stats }
  const batch = writeBatch(db)
  batch.set(codeDoc(profile.code), { uid, name })
  batch.set(profileDoc(uid), { ...profile, updatedAt: serverTimestamp() })
  await batch.commit()
  return profile
}
export const shareStats = (uid: string, stats: Stats) => updateDoc(profileDoc(uid), { ...stats, updatedAt: serverTimestamp() })

/** Changes the name, or replaces the code so that the old one stops working. */
export async function changeProfile(uid: string, now: Profile, name: string, newCode: boolean) {
  const code = newCode ? makeCode() : now.code
  const batch = writeBatch(db)
  if (newCode) batch.delete(codeDoc(now.code))
  batch.set(codeDoc(code), { uid, name })
  batch.update(profileDoc(uid), { name, code, updatedAt: serverTimestamp() })
  await batch.commit()
  return { name, code }
}

/** Stops sharing and removes every friendship and request. */
export async function closeFriends(uid: string) {
  const [profile, links] = await Promise.all([getDoc(profileDoc(uid)), myFriendships(uid)])
  const batch = writeBatch(db)
  links.forEach((d) => { batch.delete(d.ref) })
  if (profile.exists()) { batch.delete(codeDoc(profile.get('code'))); batch.delete(profile.ref) }
  await batch.commit()
}

export async function listFriendships(uid: string): Promise<Friendship[]> {
  return (await myFriendships(uid)).docs.map((d) => {
    const x = d.data()
    const sent = x.from === uid
    return { uid: x.users.find((u: string) => u !== uid), name: sent ? x.toName : x.fromName, state: x.accepted ? 'friend' : sent ? 'sent' : 'received' }
  })
}
export async function findCode(code: string): Promise<{ uid: string; name: string } | null> {
  const snap = await getDoc(codeDoc(code))
  return snap.exists() ? { uid: snap.get('uid'), name: snap.get('name') } : null
}
export const askFriend = (uid: string, myName: string, code: string, to: { uid: string; name: string }) =>
  setDoc(friendshipDoc(uid, to.uid), { users: [uid, to.uid].sort(), from: uid, fromName: myName, toName: to.name, code, accepted: false, createdAt: serverTimestamp() })
export const acceptFriend = (uid: string, other: string) => updateDoc(friendshipDoc(uid, other), { accepted: true })
export const removeFriend = (uid: string, other: string) => deleteDoc(friendshipDoc(uid, other))
