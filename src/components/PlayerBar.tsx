import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useT } from '../lib/i18n'
import { native } from '../lib/native'
import { player, usePlayer } from '../lib/player'
import type { Quran } from '../lib/quran'
import { setState, useStore } from '../lib/store'
import { useNames } from '../lib/names'
import { Icon } from './Icon'

export const REPEATS = [1, 2, 3, 5, 10, 20]
export const RATES = [0.75, 1, 1.25, 1.5]

export function PlayerBar({ q }: { q: Quran }) {
  const p = usePlayer()
  const s = useStore()
  const { t } = useT()
  const names = useNames()
  useEffect(() => { player.setRate(s.rate) }, [s.rate])
  const [open, setOpen] = useState(false)
  const bar = useRef<HTMLElement>(null)
  const idle = p.status === 'idle'
  // The page keeps this much room free below its content and above its own bottom buttons.
  useLayoutEffect(() => {
    const el = bar.current
    if (!el) return
    const root = document.documentElement.style
    const seen = new ResizeObserver(() => root.setProperty('--player', `${el.offsetHeight}px`))
    seen.observe(el)
    return () => { seen.disconnect(); root.removeProperty('--player') }
  }, [idle])
  if (idle) return null

  const busy = p.status === 'playing' || p.status === 'loading'
  const surah = q.surahOf(p.verse)
  return (
    <section ref={bar} className="player" aria-label={t('play')}>
      <div className="player-main">
        <div className="player-buttons" dir="ltr">
          <button type="button" className="icon-btn" title={t('prevVerse')} aria-label={t('prevVerse')} onClick={() => player.skip(-1)}><Icon name="prev" /></button>
          <button type="button" className="icon-btn solid" title={t(busy ? 'pause' : 'play')} aria-label={t(busy ? 'pause' : 'play')} onClick={() => player.toggle()}><Icon name={busy ? 'pause' : 'play'} /></button>
          <button type="button" className="icon-btn" title={t('nextVerse')} aria-label={t('nextVerse')} onClick={() => player.skip(1)}><Icon name="next" /></button>
        </div>
        <p className="player-now" role="status">
          <strong>{names.surah(surah)} <bdi>{surah.id}:{q.ayahOf(p.verse)}</bdi></strong>
          <span className={p.status === 'error' ? 'bad' : ''}>
            {p.status === 'error' ? t(native ? 'audioOffline' : 'audioError') : p.status === 'waiting' ? t('yourTurn') : <>{names.reciter(s.reciter)}{s.repeat > 1 && <bdi> · {p.pass}/{s.repeat}</bdi>}</>}
          </span>
        </p>
        <button type="button" className="icon-btn options-btn" title={t('options')} aria-label={t('options')} aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="sliders" /></button>
        <button type="button" className="icon-btn" title={t('stop')} aria-label={t('stop')} onClick={() => player.stop()}><Icon name="stop" /></button>
      </div>
      <div className={open ? 'player-options open' : 'player-options'}>
        <label>{t('repeatVerse')}
          <select value={s.repeat} onChange={(e) => setState({ repeat: +e.target.value })}>{REPEATS.map((n) => <option key={n} value={n}>{n}×</option>)}</select>
        </label>
        <label>{t('speed')}
          <select value={s.rate} onChange={(e) => setState({ rate: +e.target.value })}>{RATES.map((n) => <option key={n} value={n}>{n}×</option>)}</select>
        </label>
        <label className="check"><input type="checkbox" checked={s.echo} onChange={(e) => setState({ echo: e.target.checked })} />{t('echo')}</label>
        <label className="check"><input type="checkbox" checked={p.loop} onChange={() => player.toggleLoop()} />{t('loopRange')}</label>
      </div>
    </section>
  )
}
