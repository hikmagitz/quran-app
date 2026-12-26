import { useState } from 'react'
import { AccountCard } from '../components/AccountCard'
import { FriendsCard } from '../components/FriendsCard'
import { accountsAvailable } from '../lib/account'
import { addKnown, dayKey, forget, memorizedMap, memorizedPages, roundPages, streak, type Passage } from '../lib/hifz'
import { useT } from '../lib/i18n'
import { useNames } from '../lib/names'
import { PAGES, type Quran, type Surah } from '../lib/quran'
import { setState, useStore } from '../lib/store'

export function Dashboard({ q }: { q: Quran }) {
  const s = useStore()
  const { t } = useT()
  const names = useNames()
  const [undo, setUndo] = useState<{ text: string; passages: Passage[] } | null>(null)
  const today = dayKey()
  const known = memorizedMap(q.arabic.length, s.passages)
  const due = memorizedMap(q.arabic.length, s.passages.filter((p) => p.due <= today))

  const share = (from: number, to: number) => { let n = 0; for (let i = from; i <= to; i++) n += known[i]; return n / (to - from + 1) }
  const pageState = (p: number) => {
    const [from, to] = q.pageRange(p)
    const done = share(from, to)
    const isDue = due.subarray(from, to + 1).includes(1)
    return isDue ? 'lDue' : done === 1 ? 'lDone' : done > 0 ? 'lPart' : 'lNone'
  }
  const complete = q.surahs.filter((x) => share(...q.surahRange(x.id)) === 1).length

  const change = (x: Surah, add: boolean) => {
    setUndo({ text: t(add ? 'marked' : 'removed', { s: names.surah(x) }), passages: s.passages })
    const range = q.surahRange(x.id)
    setState({ passages: add ? addKnown(q, s.passages, range, today) : forget(s.passages, range) })
  }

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
        const done = share(...q.surahRange(x.id))
        return (
          <li key={x.id}>
            <span className="num">{x.id}</span>
            <a href={`#/read/${x.id}`}><strong>{names.surah(x)}</strong></a>
            {done > 0 && <span className="bar"><i style={{ inlineSize: `${done * 100}%` }} /></span>}
            <span className="muted pct">{done === 1 ? '100%' : done > 0 ? `${Math.max(1, Math.floor(done * 100))}%` : ''}</span>
            {done > 0 && <button type="button" className="link" aria-label={`${t('unlearn')}: ${names.surah(x)}`} onClick={() => change(x, false)}>{t('unlearn')}</button>}
            {done < 1 && <button type="button" className="link" aria-label={`${t('knowIt')}: ${names.surah(x)}`} onClick={() => change(x, true)}>{t('knowIt')}</button>}
          </li>
        )
      })}</ul>
      {undo && <div className="toast" role="status">{undo.text}<button type="button" className="link" onClick={() => { setState({ passages: undo.passages }); setUndo(null) }}>{t('undo')}</button></div>}
    </div>
  )
}
