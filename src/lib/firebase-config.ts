import type { FirebaseOptions } from 'firebase/app'

/**
 * The web app's settings from the Firebase console (Project settings > Your apps). They identify the
 * project and are not secret: firestore.rules is what keeps each person's progress private.
 * Set this to null and the app works without accounts.
 */
const project: FirebaseOptions | null = {
  apiKey: 'AIzaSyA-g3GfB5aZ5rgqY2dk41g8uBh0YgEsdhQ',
  authDomain: 'quran-app-608cc.firebaseapp.com',
  projectId: 'quran-app-608cc',
  storageBucket: 'quran-app-608cc.firebasestorage.app',
  messagingSenderId: '509430978392',
  appId: '1:509430978392:web:e6b07519209d3d75f5772d',
}

/** The web client that Firebase made for Google sign-in. The Android app asks for tokens in its name. */
export const googleClientId = '509430978392-rcrm6giop961eufe2f1dem9ttdq1uqfp.apps.googleusercontent.com'

/** `VITE_FIREBASE_EMULATOR=1 npm run dev` uses the local emulators instead. */
export const useEmulator = !!import.meta.env.VITE_FIREBASE_EMULATOR
export const firebaseConfig: FirebaseOptions | null = useEmulator ? { projectId: 'demo-quran', apiKey: 'demo', authDomain: 'localhost' } : project
