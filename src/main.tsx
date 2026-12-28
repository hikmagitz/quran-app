import { createRoot } from 'react-dom/client'
import '@fontsource/ibm-plex-sans/latin-400.css'
import '@fontsource/ibm-plex-sans/latin-500.css'
import '@fontsource/ibm-plex-sans/latin-600.css'
import '@fontsource/ibm-plex-sans/latin-ext-400.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css'
import '@fontsource/amiri-quran/400.css'
import '@fontsource/scheherazade-new/arabic-400.css'
import './styles.css'
import { App } from './App'
import { startAccounts } from './lib/account'
import { startFriends } from './lib/friends'
import { startNative } from './lib/native'

startAccounts()
startFriends()
startNative()

createRoot(document.getElementById('root')!).render(<App />)
