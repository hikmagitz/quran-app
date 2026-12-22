// Everything that talks to Firebase. Loaded only when someone uses an account.
import { initializeApp } from 'firebase/app'
import {
  connectAuthEmulator, createUserWithEmailAndPassword, deleteUser, EmailAuthProvider, getAuth, GoogleAuthProvider, onAuthStateChanged,
  reauthenticateWithCredential, reauthenticateWithPopup, sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, type User,
} from 'firebase/auth'
import { connectFirestoreEmulator, deleteDoc, doc, getFirestore, runTransaction, serverTimestamp } from 'firebase/firestore/lite'
import { firebaseConfig, useEmulator } from './firebase-config'
import { getState, parseState } from './store'
import { mergeProgress, pickProgress, canonical, type Progress } from './progress'

const app = initializeApp(firebaseConfig!)
const auth = getAuth(app)
const db = getFirestore(app)
if (useEmulator) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}
const progressDoc = (uid: string) => doc(db, 'users', uid)
const localize = () => { auth.languageCode = getState().lang }

export type { User }
export const watchUser = (cb: (u: User | null) => void) => onAuthStateChanged(auth, cb)
export const withGoogle = () => { localize(); return signInWithPopup(auth, new GoogleAuthProvider()) }
export const withEmail = (email: string, password: string, create: boolean) =>
  (create ? createUserWithEmailAndPassword : signInWithEmailAndPassword)(auth, email, password)
export const resetPassword = (email: string) => { localize(); return sendPasswordResetEmail(auth, email) }
export const leave = () => signOut(auth)
export const usesPassword = (u: User) => u.providerData.some((p) => p.providerId === 'password')

export async function deleteAccount(u: User, password: string) {
  // Firebase only deletes an account right after its owner has proved who they are.
  if (usesPassword(u)) await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email!, password))
  else await reauthenticateWithPopup(u, new GoogleAuthProvider())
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
