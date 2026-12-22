import { useEffect } from 'react'
import { useT } from '../lib/i18n'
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
  if (p.status === 'idle') return null

  const busy = p.status === 'playing' || p.status === 'loading'
  const surah = q.surahOf(p.verse)
  return (
    <section className="player" aria-label={t('play')}>
      <div className="player-main">
        <div className="player-buttons" dir="ltr">
          <button type="button" className="icon-btn" title={t('prevVerse')} aria-label={t('prevVerse')} onClick={() => player.skip(-1)}><Icon name="prev" /></button>
          <button type="button" className="icon-btn solid" title={t(busy ? 'pause' : 'play')} aria-label={t(busy ? 'pause' : 'play')} onClick={() => player.toggle()}><Icon name={busy ? 'pause' : 'play'} /></button>
          <button type="button" className="icon-btn" title={t('nextVerse')} aria-label={t('nextVerse')} onClick={() => player.skip(1)}><Icon name="next" /></button>
        </div>
        <p className="player-now" role="status">
          <strong>{names.surah(surah)} <bdi>{surah.id}:{q.ayahOf(p.verse)}</bdi></strong>
          <span className={p.status === 'error' ? 'bad' : ''}>
            {p.status === 'error' ? t('audioError') : p.status === 'waiting' ? t('yourTurn') : <>{names.reciter(s.reciter)}{s.repeat > 1 && <bdi> · {p.pass}/{s.repeat}</bdi>}</>}
          </span>
        </p>
        <button type="button" className="icon-btn" title={t('stop')} aria-label={t('stop')} onClick={() => player.stop()}><Icon name="stop" /></button>
      </div>
      <div className="player-options">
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
