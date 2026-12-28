// What the Android app does through the phone instead of the browser. In a browser, `native` is false.
import { Capacitor, registerPlugin } from '@capacitor/core'
import { App } from '@capacitor/app'

interface Phone {
  /** Rejects with the code `auth/user-cancelled` when the person closes the Google window. */
  googleSignIn(o: { clientId: string }): Promise<{ idToken: string }>
  /** Keeps the screen on while something long is under way. */
  keepAwake(o: { on: boolean }): Promise<void>
  copy(o: { text: string }): Promise<void>
  /** Opens the phone's own share menu. */
  share(o: { title: string; text: string }): Promise<void>
  /** Lets the person choose where to save a text file. */
  saveFile(o: { name: string; type: string; text: string }): Promise<{ saved: boolean }>
}

export const native = Capacitor.isNativePlatform()
export const phone = registerPlugin<Phone>('Phone')

/** The back button goes to the previous page, and leaves the app from the first one. */
export function startNative() {
  if (native) void App.addListener('backButton', ({ canGoBack }) => { if (canGoBack) history.back(); else void App.minimizeApp() })
}
