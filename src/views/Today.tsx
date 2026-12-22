import { PlanForm } from '../components/PlanForm'
import { dayKey, duePassages, memorizedMap, nextLesson, streak } from '../lib/hifz'
import { formatDay, useT } from '../lib/i18n'
import { useNames } from '../lib/names'
import { PAGES, type Quran } from '../lib/quran'
import { setState, useStore } from '../lib/store'
import { useState } from 'react'

export const memorizedPages = (q: Quran, known: Uint8Array) => known.reduce((n, k, i) => (k ? n + q.weights[i] : n), 0)
export const roundPages = (n: number) => (n >= 10 ? Math.floor(n) : Math.floor(n * 10) / 10)

export function Today({ q }: { q: Quran }) {
  const s = useStore()
  const { t, lang } = useT()
  const names = useNames()
  const [extra, setExtra] = useState(false)
  const today = dayKey()
  const known = memorizedMap(q.arabic.length, s.passages)
  const pages = memorizedPages(q, known)
  const due = duePassages(s.passages, today)
  const days = streak(Object.keys(s.log), today)
  const last = q.surahOf(s.last)

  const reading = (
    <a className="resume" href={`#/read/${last.id}/${q.ayahOf(s.last)}`}>
      <span>{t('continueReading')}</span>
      <strong>{names.surah(last)} <bdi>{last.id}:{q.ayahOf(s.last)}</bdi></strong>
      <span className="ar-name" lang="ar">{last.ar}</span>
    </a>
  )

  if (!s.plan) return (
    <div className="narrow">
      <h1>{t('planTitle')}</h1>
      <p className="lead">{t('planIntro')}</p>
      <PlanForm plan={null} donePages={pages} submit={t('startPlan')} onSave={(plan) => setState({ plan })} />
      <p className="muted"><a href="#/progress">{t('alreadyKnow')}</a></p>
      {reading}
    </div>
  )

  const left = s.plan.pages - (s.log[today]?.learned ?? 0)
  const finished = left < s.plan.pages * 0.15
  const lesson = finished && !extra ? [] : nextLesson(q, known, s.plan.order, finished ? s.plan.pages : left)
  const complete = s.passages.length > 0 && known.every(Boolean)
  const nextDue = s.passages.map((p) => p.due).sort()[0]

  const revision = (
    <section key="rev" className="block">
      <h2>{t('revision')}</h2>
      {due.length > 0 ? (
        <>
          <p className="muted">{t('revisionFirst')}</p>
          <ul className="rows">{due.map((p) => {
            const r = names.range(q, p.from, p.to)
            return <li key={p.from}><div><strong>{r.name}</strong><bdi className="muted">{r.verses}</bdi></div><p className="peek" lang="ar" dir="rtl">{q.arabic[p.from]}</p><a className="btn" href={`#/review/${p.from}/${p.to}`}>{t('revise')}</a></li>
          })}</ul>
        </>
      ) : <p className="muted">{t('revisionNone')} {nextDue && t('revisionNext', { date: formatDay(lang, nextDue) })}</p>}
    </section>
  )
  const fresh = (
    <section key="new" className="block">
      <h2>{t('newLesson')}</h2>
      {complete ? <p>{t('allDone')}</p> : lesson.length > 0 ? (
        <ul className="rows">{lesson.map(([from, to]) => {
          const r = names.range(q, from, to)
          return <li key={from}><div><strong>{r.name}</strong><bdi className="muted">{r.verses}</bdi></div><p className="peek" lang="ar" dir="rtl">{q.arabic[from]}</p><a className="btn primary" href={`#/learn/${from}/${to}`}>{t('learnThis')}</a></li>
        })}</ul>
      ) : <p>{t('lessonDone')} <button type="button" className="link" onClick={() => setExtra(true)}>{t('learnMore')}</button></p>}
    </section>
  )

  return (
    <div className="narrow">
      <h1>{formatDay(lang, today)}</h1>
      <div className="meter" role="img" aria-label={t('pagesOf', { n: roundPages(pages) })}><i style={{ inlineSize: `${(pages / PAGES) * 100}%` }} /></div>
      <p className="meter-text"><span>{t('pagesOf', { n: roundPages(pages) })}</span>{days > 0 && <span>{days === 1 ? t('streakOne') : t('streakDays', { n: days })}</span>}</p>
      {due.length > 0 ? [revision, fresh] : [fresh, revision]}
      {reading}
    </div>
  )
}
