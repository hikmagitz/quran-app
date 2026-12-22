import type { FirebaseOptions } from 'firebase/app'

/**
 * The web app's settings from the Firebase console (Project settings > Your apps). They identify the
 * project and are not secret: firestore.rules is what keeps each person's progress private.
 * While this is null the app works without accounts.
 */
const project: FirebaseOptions | null = null

/** `VITE_FIREBASE_EMULATOR=1 npm run dev` uses the local emulators instead. */
export const useEmulator = !!import.meta.env.VITE_FIREBASE_EMULATOR
export const firebaseConfig: FirebaseOptions | null = useEmulator ? { projectId: 'demo-quran', apiKey: 'demo', authDomain: 'localhost' } : project
