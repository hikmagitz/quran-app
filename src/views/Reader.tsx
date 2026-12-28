import { memo, useEffect, useLayoutEffect, useRef } from 'react'
import { Choice } from '../components/Choice'
import { SurahDownload } from '../components/Downloads'
import { Icon } from '../components/Icon'
import { useMarking } from '../components/Marking'
import { TajweedKey } from '../components/TajweedKey'
import { VerseText } from '../components/Verse'
import { memorizedMap, memorizedShare } from '../lib/hifz'
import { useT } from '../lib/i18n'
import { useNames } from '../lib/names'
import { native } from '../lib/native'
import { player, usePlayer } from '../lib/player'
import { PAGES, type Quran, type Surah } from '../lib/quran'
import { useReading } from '../lib/reading'
import { getState, setState, useStore } from '../lib/store'

const toggleBookmark = (i: number) => setState((s) => ({ bookmarks: s.bookmarks.includes(i) ? s.bookmarks.filter((x) => x !== i) : [...s.bookmarks, i] }))
/** Plays to the end of the surah that contains the verse. */
const playFrom = (q: Quran, i: number) => { const [from, to] = q.surahRange(q.surahOf(i).id); player.play(from, to, { start: i }) }

/** Keeps the verse being recited in view, unless it already is. */
function useFollow(verse: number) {
  useEffect(() => {
    const el = verse >= 0 ? document.getElementById(`v${verse}`) : null
    if (!el) return
    const r = el.getBoundingClientRect()
    if (r.top < 70 || r.bottom > innerHeight - 190) {
      const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches
      el.scrollIntoView({ block: r.height > innerHeight * 0.55 ? 'start' : 'center', behavior: smooth ? 'smooth' : 'auto' })
    }
  }, [verse])
}

function ReaderTools({ q, mode, at }: { q: Quran; mode: 'verses' | 'page'; at: () => number }) {
  const s = useStore()
  const { t } = useT()
  const go = (view: 'verses' | 'page') => {
    setState({ view })
    const i = at()
    location.hash = view === 'page' ? `#/page/${q.pageOf(i)}` : `#/read/${q.surahOf(i).id}/${q.ayahOf(i)}`
  }
  return (
    <div className="reader-tools">
      <Choice label={t('quran')} value={mode} onChange={go} options={[{ value: 'verses', label: t('byVerse') }, { value: 'page', label: t('byPage') }]} />
      {mode === 'verses' && <>
        <button type="button" className="pill" aria-pressed={s.showEn} onClick={() => setState({ showEn: !s.showEn })}><Icon name="check" />{t('english')}</button>
        <button type="button" className="pill" aria-pressed={s.showFr} onClick={() => setState({ showFr: !s.showFr })}><Icon name="check" />{t('french')}</button>
      </>}
      <button type="button" className="pill" aria-pressed={s.tajweed} onClick={() => setState({ tajweed: !s.tajweed })}><Icon name="check" />{t('tajweedColours')}</button>
      {s.tajweed && <TajweedKey />}
    </div>
  )
}

/** The illuminated headpiece that opens a surah in a printed mushaf, then the basmala. */
export function SurahHead({ q, surah, tajweed }: { q: Quran; surah: Surah; tajweed: boolean }) {
  return (
    <header className="surah-head" lang="ar" dir="rtl">
      <h2 className="ornate">سُورَةُ {surah.ar}</h2>
      {surah.id !== 1 && surah.id !== 9 && <p className="quran"><VerseText text={q.arabic[0]} tajweed={tajweed} /></p>}
    </header>
  )
}

interface RowProps { q: Quran; i: number; playing: boolean; litFrom?: number; litTo?: number; marked: boolean; en: boolean; fr: boolean; tajweed: boolean }

const Row = memo(function Row({ q, i, playing, litFrom, litTo, marked, en, fr, tajweed }: RowProps) {
  const { t } = useT()
  const ayah = q.ayahOf(i)
  return (
    <li id={`v${i}`} data-i={i} className={playing ? 'verse playing' : 'verse'}>
      <div className="verse-side">
        <bdi>{q.surahOf(i).id}:{ayah}</bdi>
        <button type="button" className="icon-btn" title={t('playFrom')} aria-label={`${t('playFrom')} ${ayah}`} onClick={() => playFrom(q, i)}><Icon name="play" /></button>
        <button type="button" className="icon-btn" title={t(marked ? 'removeBookmark' : 'addBookmark')} aria-label={`${t(marked ? 'removeBookmark' : 'addBookmark')} ${ayah}`} aria-pressed={marked} onClick={() => toggleBookmark(i)}><Icon name={marked ? 'bookmarked' : 'bookmark'} /></button>
      </div>
      <div className="verse-body">
        <p className="quran" lang="ar" dir="rtl"><VerseText text={q.arabic[i]} ayah={ayah} litFrom={litFrom} litTo={litTo} tajweed={tajweed} /></p>
        {en && <p className="tr" lang="en" dir="ltr">{q.en[i]}</p>}
        {fr && <p className="tr fr" lang="fr" dir="ltr">{q.fr[i]}</p>}
        {q.arabic[i].includes('۩') && <p className="sajda">{t('sajda')}</p>}
      </div>
    </li>
  )
})

export function VerseReader({ q, surah, ayah }: { q: Quran; surah: Surah; ayah: number | null }) {
  const s = useStore()
  const p = usePlayer()
  const { t } = useT()
  const names = useNames()
  const list = useRef<HTMLOListElement>(null)
  useReading()
  const [from, to] = q.surahRange(surah.id)
  const active = p.status !== 'idle' && !p.basmala ? p.verse : -1
  useFollow(active)

  useLayoutEffect(() => {
    const el = ayah && ayah > 1 ? document.getElementById(`v${from + ayah - 1}`) : null
    if (el) el.scrollIntoView({ block: 'start' })
    else window.scrollTo(0, 0)
  }, [from, ayah])

  // The verse crossing a thin band near the top of the window is where the reader is.
  useEffect(() => {
    const seen = new IntersectionObserver((entries) => {
      const e = entries.find((x) => x.isIntersecting)
      if (e) { const last = Number((e.target as HTMLElement).dataset.i); if (last !== getState().last) setState({ last }) }
    }, { rootMargin: '-20% 0px -79% 0px' })
    for (const li of list.current!.children) seen.observe(li)
    return () => seen.disconnect()
  }, [surah.id])

  return (
    <div className="reader">
      <div className="reader-bar">
        <div className="turn">
          {surah.id > 1 && <a className="icon-btn" href={`#/read/${surah.id - 1}`} title={t('prevSurah')} aria-label={t('prevSurah')}><Icon name="start" /></a>}
          <select aria-label={t('chooseSurah')} value={surah.id} onChange={(e) => { location.hash = `#/read/${e.target.value}` }}>
            {q.surahs.map((x) => <option key={x.id} value={x.id}>{x.id}. {names.surah(x)}</option>)}
          </select>
          {surah.id < 114 && <a className="icon-btn" href={`#/read/${surah.id + 1}`} title={t('nextSurah')} aria-label={t('nextSurah')}><Icon name="end" /></a>}
        </div>
        <button type="button" className="btn primary" onClick={() => player.play(from, to)}><Icon name="play" /><span>{t('playSurah')}</span></button>
      </div>
      <div>
        <h1>{names.surah(surah)}</h1>
        <p className="muted">{names.meaning(surah)} · {t(surah.type)} · {t('verses', { n: surah.count })}</p>
        {native && <SurahDownload q={q} surah={surah} />}
      </div>
      <ReaderTools q={q} mode="verses" at={() => { const { last } = getState(); return last >= from && last <= to ? last : from }} />
      <SurahHead q={q} surah={surah} tajweed={s.tajweed} />
      <ol className="verses" ref={list}>
        {Array.from({ length: surah.count }, (_, k) => {
          const i = from + k
          const words = active === i ? p.words : null
          return <Row key={i} q={q} i={i} playing={active === i} litFrom={words?.[0]} litTo={words?.[1]} marked={s.bookmarks.includes(i)} en={s.showEn} fr={s.showFr} tajweed={s.tajweed} />
        })}
      </ol>
      <div className="pager">
        {surah.id > 1 ? <a className="btn" href={`#/read/${surah.id - 1}`}><Icon name="start" />{t('prevSurah')}</a> : <span />}
        {surah.id < 114 && <a className="btn" href={`#/read/${surah.id + 1}`}>{t('nextSurah')}<Icon name="end" /></a>}
      </div>
    </div>
  )
}

export function PageReader({ q, page }: { q: Quran; page: number }) {
  const p = usePlayer()
  const { tajweed, passages } = useStore()
  const { mark, toast } = useMarking(q)
  const { t, lang } = useT()
  const names = useNames()
  const [from, to] = q.pageRange(page)
  useReading()
  const active = p.status !== 'idle' && !p.basmala ? p.verse : -1
  useFollow(active)
  useEffect(() => { setState({ last: from }) }, [from])

  // Turn the page along with the recitation.
  const before = useRef(active)
  useEffect(() => {
    if (before.current >= from && before.current <= to && active > to) location.hash = `#/page/${q.pageOf(active)}`
    before.current = active
  }, [active, from, to, q])

  // A mushaf opens from right to left, so the left arrow goes forward.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input, select, textarea')) return
      if (e.key === 'ArrowLeft' && page < PAGES) location.hash = `#/page/${page + 1}`
      if (e.key === 'ArrowRight' && page > 1) location.hash = `#/page/${page - 1}`
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [page])

  const done = memorizedShare(memorizedMap(q.arabic.length, passages), [from, to])
  const groups: { surah: Surah; verses: number[] }[] = []
  for (let i = from; i <= to; i++) {
    const surah = q.surahOf(i)
    if (groups.at(-1)?.surah !== surah) groups.push({ surah, verses: [] })
    groups.at(-1)!.verses.push(i)
  }
  return (
    <div className="reader">
      <div className="reader-bar">
        <div className="turn" dir="rtl">
          {page > 1 && <a className="icon-btn" href={`#/page/${page - 1}`} title={t('prevPage')} aria-label={t('prevPage')}><Icon name="start" /></a>}
          <select dir={lang === 'ar' ? 'rtl' : 'ltr'} aria-label={t('goTo')} value={page} onChange={(e) => { location.hash = `#/page/${e.target.value}` }}>
            {Array.from({ length: PAGES }, (_, i) => <option key={i} value={i + 1}>{t('page', { n: i + 1 })}</option>)}
          </select>
          {page < PAGES && <a className="icon-btn" href={`#/page/${page + 1}`} title={t('nextPage')} aria-label={t('nextPage')}><Icon name="end" /></a>}
        </div>
        <button type="button" className="btn primary" onClick={() => player.play(from, to)}><Icon name="play" /><span>{t('playPage')}</span></button>
      </div>
      <div>
        <h1>{t('page', { n: page })}</h1>
        <p className="muted">{groups.map((g) => names.surah(g.surah)).join(', ')} · {t('juzN', { n: q.juzOf(from) })}</p>
      </div>
      <ReaderTools q={q} mode="page" at={() => from} />
      <article className="mushaf" lang="ar" dir="rtl">
        {groups.map((g) => (
          <section key={g.surah.id}>
            {q.ayahOf(g.verses[0]) === 1 && <SurahHead q={q} surah={g.surah} tajweed={tajweed} />}
            <p className="quran">
              {g.verses.map((i) => {
                const words = active === i ? p.words : null
                return (
                  <span key={i} id={`v${i}`} role="button" tabIndex={0} className={active === i ? 'inline-verse playing' : 'inline-verse'}
                    onClick={() => playFrom(q, i)} onKeyDown={(e) => { if (e.key === 'Enter') playFrom(q, i) }}>
                    <VerseText text={q.arabic[i]} ayah={q.ayahOf(i)} litFrom={words?.[0]} litTo={words?.[1]} tajweed={tajweed} />{' '}
                  </span>
                )
              })}
            </p>
          </section>
        ))}
      </article>
      <p className="muted center">{t('tapToHear')}</p>
      <div className="page-mark">
        {done > 0 && <span className={done === 1 ? 'known' : 'muted'}>{done === 1 && <Icon name="check" />}{t(done === 1 ? 'lDone' : 'lPart')}</span>}
        {done < 1 && <button type="button" className="btn" onClick={() => mark([from, to], t('page', { n: page }), true)}><Icon name="check" />{t('markPage')}</button>}
        {done > 0 && <button type="button" className="link" aria-label={`${t('unlearn')}: ${t('page', { n: page })}`} onClick={() => mark([from, to], t('page', { n: page }), false)}>{t('unlearn')}</button>}
      </div>
      <div className="pager" dir="rtl">
        {page > 1 ? <a className="btn" href={`#/page/${page - 1}`}><Icon name="start" />{t('prevPage')}</a> : <span />}
        {page < PAGES && <a className="btn" href={`#/page/${page + 1}`}>{t('nextPage')}<Icon name="end" /></a>}
      </div>
      {toast}
    </div>
  )
}
