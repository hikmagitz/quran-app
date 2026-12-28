import { useState } from 'react'
import { AccountCard } from '../components/AccountCard'
import { FriendsCard } from '../components/FriendsCard'
import { Icon } from '../components/Icon'
import { useMarking } from '../components/Marking'
import { accountsAvailable } from '../lib/account'
import { dayKey, memorizedMap, memorizedShare, streak } from '../lib/hifz'
import { useT } from '../lib/i18n'
import { useNames } from '../lib/names'
import { PAGES, type Quran, type Surah } from '../lib/quran'
import { useStore } from '../lib/store'
import { memorizedPages, roundPages } from './Today'

export function Dashboard({ q }: { q: Quran }) {
  const s = useStore()
  const { t } = useT()
  const names = useNames()
  const { mark, toast } = useMarking(q)
  const [open, setOpen] = useState(0)
  const today = dayKey()
  const known = memorizedMap(q.arabic.length, s.passages)
  const due = memorizedMap(q.arabic.length, s.passages.filter((p) => p.due <= today))

  const pageState = (p: number) => {
    const [from, to] = q.pageRange(p)
    const done = memorizedShare(known, [from, to])
    const isDue = due.subarray(from, to + 1).includes(1)
    return isDue ? 'lDue' : done === 1 ? 'lDone' : done > 0 ? 'lPart' : 'lNone'
  }
  const complete = q.surahs.filter((x) => memorizedShare(known, q.surahRange(x.id)) === 1).length

  return (
    <div className="wide">
      <h1>{t('dashboard')}</h1>
      {accountsAvailable && <><AccountCard /><FriendsCard /></>}
      <dl className="stats">
        <div><dt>{t('statPages')}</dt><dd>{roundPages(memorizedPages(q, known))}</dd></div>
        <div><dt>{t('statSurahs')}</dt><dd>{complete}</dd></div>
        <div><dt>{t('statStreak')}</dt><dd>{streak(Object.keys(s.log), today)}</dd></div>
      </dl>

      <h2>{t('mapTitle')}</h2>
      <p className="muted">{t('mapNote')}</p>
      <ul className="legend">{(['lNone', 'lPart', 'lDone', 'lDue'] as const).map((k) => <li key={k}><i className={`cell ${k}`} />{t(k)}</li>)}</ul>
      <div className="map" dir="rtl">
        {q.mushaf.juz.map((from, j) => {
          // The first page of a juz can begin in the previous one; count it once, where the juz starts.
          const first = q.pageOf(from)
          const end = j < 29 ? q.pageOf(q.mushaf.juz[j + 1]) - 1 : PAGES
          return (
            <div key={j} className="map-row">
              <span title={t('juzN', { n: j + 1 })}>{j + 1}</span>
              {Array.from({ length: end - first + 1 }, (_, k) => {
                const p = first + k, state = pageState(p)
                return <a key={p} className={`cell ${state}`} href={`#/page/${p}`} title={`${t('page', { n: p })}: ${t(state)}`} aria-label={`${t('page', { n: p })}: ${t(state)}`} />
              })}
            </div>
          )
        })}
      </div>

      <h2>{t('surahs')}</h2>
      <ul className="surah-progress">{q.surahs.map((x) => {
        const range = q.surahRange(x.id)
        const done = memorizedShare(known, range)
        const pages = q.surahPages(x.id)
        return (
          <li key={x.id}>
            <span className="num">{x.id}</span>
            <span className="surah-name">
              <a href={`#/read/${x.id}`}><strong>{names.surah(x)}</strong></a>
              {pages.length > 1 && <button type="button" className="link pages-toggle" aria-expanded={open === x.id} aria-label={`${t('surahPages', { n: pages.length })}: ${names.surah(x)}`} onClick={() => setOpen(open === x.id ? 0 : x.id)}>{t('surahPages', { n: pages.length })}<Icon name="end" /></button>}
            </span>
            {done > 0 && <span className="bar"><i style={{ inlineSize: `${done * 100}%` }} /></span>}
            <span className="muted pct">{done === 1 ? '100%' : done > 0 ? `${Math.max(1, Math.floor(done * 100))}%` : ''}</span>
            {done > 0 && <button type="button" className="link" aria-label={`${t('unlearn')}: ${names.surah(x)}`} onClick={() => mark(range, names.surah(x), false)}>{t('unlearn')}</button>}
            {done < 1 && <button type="button" className="link" aria-label={`${t('knowIt')}: ${names.surah(x)}`} onClick={() => mark(range, names.surah(x), true)}>{t('knowIt')}</button>}
            {open === x.id && <SurahPages q={q} surah={x} known={known} mark={mark} />}
          </li>
        )
      })}</ul>
      {toast}
    </div>
  )
}

/** Every page of a surah as a switch, for someone who knows only part of it. */
function SurahPages({ q, surah, known, mark }: { q: Quran; surah: Surah; known: Uint8Array; mark: ReturnType<typeof useMarking>['mark'] }) {
  const { t } = useT()
  const names = useNames()
  const [start, end] = q.surahRange(surah.id)
  const pages = q.surahPages(surah.id)
  const shared = q.pageRange(pages[0].page)[0] < start || q.pageRange(pages[pages.length - 1].page)[1] > end
  return (
    <div className="surah-pages">
      <p className="muted">{t('pickPages')}{shared && ` ${t('pickShared')}`}</p>
      <div>{pages.map(({ page, range }) => {
        const done = memorizedShare(known, range)
        const label = t('page', { n: page })
        return (
          <button key={page} type="button" className={done > 0 && done < 1 ? 'part' : undefined} aria-pressed={done === 1 ? true : done > 0 ? 'mixed' : false}
            aria-label={label} title={label} onClick={() => mark(range, `${names.surah(surah)} · ${label}`, done < 1)}>{page}</button>
        )
      })}</div>
    </div>
  )
}
