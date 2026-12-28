import { useEffect, useRef, useState } from 'react'
import { Choice } from '../components/Choice'
import { Icon } from '../components/Icon'
import { Notice } from '../components/Notice'
import { addDays } from '../lib/hifz'
import { formatDay, formatHijri, formatTime, useT, type Lang } from '../lib/i18n'
import { dayAt, findCities, loadCities, locate, METHOD_IDS, methodFor, nextPrayer, prayerDay, TIMES, type Cities, type Place, type PrayerSettings } from '../lib/prayer'
import { setState, useStore } from '../lib/store'

const save = (patch: Partial<PrayerSettings>) => setState((s) => ({ prayer: { ...s.prayer, ...patch } }))

const placeName = (lang: Lang, p: Place) => {
  let country = p.country
  try { country = new Intl.DisplayNames([lang], { type: 'region' }).of(p.country) ?? country } catch { /* the code will do */ }
  return { city: p.names[lang === 'fr' ? 1 : lang === 'ar' ? 2 : 0], country }
}

function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const tick = () => setNow(new Date())
    const id = setInterval(tick, 5000)
    // Phones pause timers in the background.
    document.addEventListener('visibilitychange', tick)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', tick) }
  }, [])
  return now
}

function PlacePicker({ onPick }: { onPick: (p: Place) => void }) {
  const { t, lang } = useT()
  const [text, setText] = useState('')
  const [cities, setCities] = useState<Cities | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<'placeDenied' | 'placeError' | 'citiesError' | null>(null)
  const alive = useRef(true)
  useEffect(() => { alive.current = true; return () => { alive.current = false } }, [])

  const here = async () => {
    setBusy(true)
    setError(null)
    try {
      const place = await locate()
      if (alive.current) onPick(place)
    } catch (e) {
      if (alive.current) setError((e as GeolocationPositionError).code === 1 ? 'placeDenied' : 'placeError')
    } finally { if (alive.current) setBusy(false) }
  }
  const search = (value: string) => {
    setText(value)
    if (!cities && value) loadCities().then((c) => { if (alive.current) { setCities(c); setError(null) } }, () => { if (alive.current) setError('citiesError') })
  }
  const hits = cities ? findCities(cities, text) : []

  return (
    <div className="place-picker">
      <button type="button" className="btn primary" disabled={busy} onClick={() => void here()}><Icon name="pin" />{t(busy ? 'locating' : 'useLocation')}</button>
      <div className="search">
        <Icon name="search" />
        <input type="search" value={text} onChange={(e) => search(e.target.value)} placeholder={t('searchCity')} aria-label={t('searchCity')} autoComplete="off" />
      </div>
      {error && <Notice bad onClose={() => setError(null)}>{t(error)}</Notice>}
      {hits.length > 0 && <ul className="places">{hits.map((p) => {
        const n = placeName(lang, p)
        return <li key={`${p.lat},${p.lon},${p.names[0]}`}><button type="button" onClick={() => onPick(p)}><strong>{n.city}</strong><span className="muted">{n.country}</span></button></li>
      })}</ul>}
      {cities && text.trim() && hits.length === 0 && <p className="muted" role="status">{t('noCity')}</p>}
      <p className="muted"><small>{t('placePrivacy')}</small></p>
    </div>
  )
}

export function Prayer() {
  const { prayer } = useStore()
  const { t } = useT()
  if (prayer.place) return <Times place={prayer.place} settings={prayer} />
  return (
    <div className="narrow">
      <header className="hero ornate">
        <h1>{t('prayerTitle')}</h1>
        <p>{t('prayerIntro')}</p>
      </header>
      <PlacePicker onPick={(place) => save({ place })} />
    </div>
  )
}

function Times({ place, settings }: { place: Place; settings: PrayerSettings }) {
  const { t, lang } = useT()
  const now = useNow()
  const [offset, setOffset] = useState(0)
  const [changing, setChanging] = useState(false)
  const today = dayAt(place.zone, now)
  const day = addDays(today, offset)
  const next = nextPrayer(place, settings, now)
  const times = prayerDay(place, settings, day)
  const where = placeName(lang, place)
  const minutes = Math.ceil((next.at.getTime() - now.getTime()) / 60000)
  const h = Math.floor(minutes / 60), m = minutes % 60

  return (
    <div className="narrow">
      <header className="day">
        <h1>{t('prayerTitle')}</h1>
        <button type="button" className="btn" aria-expanded={changing} aria-label={`${t('changePlace')}: ${where.city}, ${where.country}`} onClick={() => setChanging(!changing)}><Icon name="pin" />{where.city}</button>
      </header>
      {changing && <PlacePicker onPick={(p) => { save({ place: p }); setChanging(false); setOffset(0) }} />}

      <section className="hero ornate next-prayer">
        <p className="hero-label"><strong>{t('nextPrayer')}</strong><span>{h ? t('inHours', { h, m }) : t('inMinutes', { m })}</span></p>
        <h2>{t(next.name)}</h2>
        <p className="next-time"><time dateTime={next.at.toISOString()}>{formatTime(lang, next.at, place.zone)}</time></p>
      </section>

      <section className="block">
        <div className="day-turn">
          <button type="button" className="icon-btn" aria-label={t('prevDay')} onClick={() => setOffset(offset - 1)}><Icon name="start" /></button>
          <div className="center" aria-live="polite">
            <h2>{formatDay(lang, day)}</h2>
            <p className="muted">{formatHijri(lang, day)}</p>
          </div>
          <button type="button" className="icon-btn" aria-label={t('nextDay')} onClick={() => setOffset(offset + 1)}><Icon name="end" /></button>
        </div>
        {offset !== 0 && <button type="button" className="link back-today" onClick={() => setOffset(0)}>{t('backToday')}</button>}
        <ul className="prayer-times">{TIMES.map((name) => (
          <li key={name} className={next.day === day && next.name === name ? 'next' : name === 'sunrise' ? 'minor' : undefined}>
            <span>{t(name)}{lang !== 'ar' && <span className="ar-name" lang="ar">{t(name, {}, 'ar')}</span>}</span>
            <time dateTime={times[name].toISOString()}>{formatTime(lang, times[name], place.zone)}</time>
          </li>
        ))}</ul>
        <p className="muted">{t('prayerNote')}</p>
      </section>

      <section className="block prayer-options">
        <h2>{t('calculation')}</h2>
        <label>{t('method')}
          <select value={settings.method} onChange={(e) => save({ method: e.target.value as PrayerSettings['method'] })}>
            <option value="auto">{t('methodAuto', { m: t(`m_${methodFor(place.country)}`) })}</option>
            {METHOD_IDS.map((id) => <option key={id} value={id}>{t(`m_${id}`)}</option>)}
          </select>
        </label>
        <div><p>{t('asrRule')}</p>
          <Choice label={t('asrRule')} value={settings.asr} onChange={(asr) => save({ asr })} options={[{ value: 'standard', label: t('asrStandard') }, { value: 'hanafi', label: t('asrHanafi') }]} />
        </div>
      </section>
    </div>
  )
}
