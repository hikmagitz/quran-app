import { useEffect, useState, useSyncExternalStore } from 'react'
import { Icon, type IconName } from './components/Icon'
import { PlayerBar } from './components/PlayerBar'
import { accountsAvailable } from './lib/account'
import { initFriends } from './lib/friends'
import { useT, type Key } from './lib/i18n'
import { player } from './lib/player'
import { loadQuran, PAGES, TOTAL, type Quran } from './lib/quran'
import { useStore } from './lib/store'
import { Account } from './views/Account'
import { Dashboard } from './views/Dashboard'
import { Friends } from './views/Friends'
import { Index } from './views/Index'
import { Prayer } from './views/Prayer'
import { PageReader, VerseReader } from './views/Reader'
import { Settings } from './views/Settings'
import { Study } from './views/Study'
import { Tajweed } from './views/Tajweed'
import { Today } from './views/Today'

const useHash = () => useSyncExternalStore(
  (l) => { window.addEventListener('hashchange', l); return () => window.removeEventListener('hashchange', l) },
  () => window.location.hash,
)

const NAV: { href: string; key: Key; icon: IconName; match: string[]; wide?: boolean }[] = [
  { href: '#/', key: 'today', icon: 'sun', match: ['', 'learn', 'review'] },
  { href: '#/quran', key: 'quran', icon: 'book', match: ['quran', 'read', 'page'] },
  // On phones the bar has no room for this one: it is reached from the Quran tab.
  { href: '#/tajweed', key: 'tajweed', icon: 'sound', match: ['tajweed'], wide: true },
  { href: '#/prayer', key: 'prayer', icon: 'mosque', match: ['prayer'] },
  { href: '#/dashboard', key: 'dashboard', icon: 'grid', match: ['dashboard', 'progress', 'account', 'friends'] },
  { href: '#/settings', key: 'settings', icon: 'sliders', match: ['settings'] },
]

export function App() {
  const s = useStore()
  const { t, lang } = useT()
  const [q, setQ] = useState<Quran | null>(null)
  const [failed, setFailed] = useState(false)
  const [view = '', a = '', b = ''] = useHash().replace(/^#\/?/, '').split('/')

  useEffect(() => { loadQuran().then((x) => { player.init(x); initFriends(x); setQ(x) }, () => setFailed(true)) }, [])
  useEffect(() => {
    const root = document.documentElement
    root.lang = lang
    root.dir = lang === 'ar' ? 'rtl' : 'ltr'
    root.dataset.theme = s.theme
    root.style.setProperty('--quran-font', s.font === 'amiri' ? "'Amiri Quran'" : "'Scheherazade New'")
    root.style.setProperty('--quran-size', `${s.size}px`)
  }, [lang, s.theme, s.font, s.size])
  useEffect(() => { if (view !== 'read') window.scrollTo(0, 0) }, [view, a, b])

  const page = () => {
    if (view === 'prayer') return <Prayer />
    if (failed) return <div className="empty"><p>{t('loadError')}</p><button type="button" className="btn primary" onClick={() => location.reload()}>{t('reload')}</button></div>
    if (view === 'account' && accountsAvailable) return <Account />
    if (view === 'friends' && accountsAvailable) return <Friends key={a} invite={a} />
    if (!q) return <p className="empty" role="status">{t('loading')}</p>
    const int = (x: string, min: number, max: number) => (/^\d+$/.test(x) && +x >= min && +x <= max ? +x : null)
    if (view === 'quran') return <Index q={q} tab={a} />
    if (view === 'tajweed') return <Tajweed key={a} q={q} id={a} />
    if (view === 'read') {
      const surah = q.surahs[(int(a, 1, 114) ?? 1) - 1]
      return <VerseReader key={surah.id} q={q} surah={surah} ayah={int(b, 1, surah.count)} />
    }
    if (view === 'page') return <PageReader key={a} q={q} page={int(a, 1, PAGES) ?? 1} />
    if (view === 'learn' || view === 'review') {
      const from = int(a, 0, TOTAL - 1), to = int(b, 0, TOTAL - 1)
      if (from !== null && to !== null && from <= to && q.surahOf(from) === q.surahOf(to)) return <Study key={`${view}${a}-${b}`} q={q} from={from} to={to} mode={view} />
    }
    // Links saved before the Dashboard existed point to #/progress.
    if (view === 'dashboard' || view === 'progress') return <Dashboard q={q} />
    if (view === 'settings') return <Settings q={q} />
    return <Today q={q} />
  }

  return (
    <div className={view === 'learn' || view === 'review' ? 'shell focus' : 'shell'}>
      <nav className="nav" aria-label="Main">
        <a className="brand" href="#/" tabIndex={-1} aria-hidden="true"><img src="./icon.svg" alt="" width="36" height="36" /><span>Hifz<b lang="ar">حِفْظ</b></span></a>
        {NAV.map((n) => (
          <a key={n.href} href={n.href} className={n.wide ? 'wide-only' : n.key === 'quran' && view === 'tajweed' ? 'near' : undefined} aria-current={n.match.includes(view) ? 'page' : undefined}><Icon name={n.icon} /><span>{t(n.key)}</span></a>
        ))}
      </nav>
      <main>{page()}</main>
      {q && <PlayerBar q={q} />}
    </div>
  )
}
