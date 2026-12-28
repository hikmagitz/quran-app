import { Icon } from '../components/Icon'
import { PlanForm } from '../components/PlanForm'
import { addDays, dayKey, duePassages, memorizedMap, nextLesson, streak } from '../lib/hifz'
import { formatDay, formatHijri, useT } from '../lib/i18n'
import { useNames } from '../lib/names'
import { TOTAL, type Quran } from '../lib/quran'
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
      <header className="hero ornate">
        <h1>{t('planTitle')}</h1>
        <p>{t('planIntro')}</p>
      </header>
      <PlanForm plan={null} donePages={pages} submit={t('startPlan')} onSave={(plan) => setState({ plan })} />
      <p className="muted"><a href="#/dashboard">{t('alreadyKnow')}</a></p>
      {reading}
    </div>
  )

  const left = s.plan.pages - (s.log[today]?.learned ?? 0)
  const finished = left < s.plan.pages * 0.15
  const lesson = finished && !extra ? [] : nextLesson(q, known, s.plan.order, finished ? s.plan.pages : left)
  const complete = s.passages.length > 0 && known.every(Boolean)
  const nextDue = s.passages.map((p) => p.due).sort()[0]

  const tasks = [
    ...due.map((p) => ({ kind: 'review' as const, from: p.from, to: p.to })),
    ...lesson.map(([from, to]) => ({ kind: 'learn' as const, from, to })),
  ]
  const [first, ...rest] = tasks
  const label = (kind: 'review' | 'learn') => t(kind === 'review' ? 'revision' : 'newLesson')
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  // How much of each juz is memorized, by pages.
  const juz = q.mushaf.juz.map((from, i) => {
    const end = q.mushaf.juz[i + 1] ?? TOTAL
    let sum = 0, all = 0
    for (let v = from; v < end; v++) { all += q.weights[v]; if (known[v]) sum += q.weights[v] }
    return sum / all
  })

  return (
    <div className="wide">
      <header className="day">
        <h1>{formatDay(lang, today)}</h1>
        <p className="muted">{formatHijri(lang, today)}</p>
      </header>

      {first ? (() => {
        const r = names.range(q, first.from, first.to)
        return (
          <section className="hero ornate">
            <p className="hero-label"><strong>{label(first.kind)}</strong><span>{t('leftToday', { n: tasks.length })}</span></p>
            <p className="hero-verse" lang="ar" dir="rtl">{q.arabic[first.from]}</p>
            <div className="hero-foot">
              <h2>{r.name} <bdi>{r.verses}</bdi></h2>
              <a className="btn light" href={`#/${first.kind}/${first.from}/${first.to}`}>{t(first.kind === 'review' ? 'revise' : 'learnThis')}<Icon name="end" /></a>
            </div>
          </section>
        )
      })() : (
        <section className="hero ornate">
          <h2>{t('doneToday')}</h2>
          <p>{complete ? t('allDone') : t('lessonDone')} {nextDue && t('revisionNext', { date: formatDay(lang, nextDue) })}</p>
          {!complete && <button type="button" className="btn light" onClick={() => setExtra(true)}>{t('learnMore')}</button>}
        </section>
      )}

      <div className="day-grid">
        <div className="block">
          {rest.length > 0 && <>
            <h2>{t('after')}</h2>
            {due.length > 0 && lesson.length > 0 && <p className="muted">{t('revisionFirst')}</p>}
            <ul className="rows">{rest.map((x) => {
              const r = names.range(q, x.from, x.to)
              return (
                <li key={x.from}><a href={`#/${x.kind}/${x.from}/${x.to}`}>
                  <span><small>{label(x.kind)}</small><strong>{r.name}</strong> <bdi className="muted">{r.verses}</bdi></span>
                  <span className="peek" lang="ar" dir="rtl">{q.arabic[x.from]}</span>
                  <Icon name="end" />
                </a></li>
              )
            })}</ul>
          </>}
          {first && lesson.length === 0 && !complete && <p className="muted">{t('lessonDone')} <button type="button" className="link" onClick={() => setExtra(true)}>{t('learnMore')}</button></p>}
          {reading}
        </div>
        <aside className="block">
          <h2>{t('progress')}</h2>
          <p className="figure"><strong>{roundPages(pages)}</strong> <span>{t('pagesOfShort')}</span></p>
          <div className="juz-bar" role="img" aria-label={t('pagesOf', { n: roundPages(pages) })}>{juz.map((x, i) => <i key={i} title={t('juzN', { n: i + 1 })}><b style={{ blockSize: `${x > 0 ? Math.max(12, x * 100) : 0}%` }} /></i>)}</div>
          <a href="#/dashboard">{t('seeProgress')}</a>
          <h2>{t('week')}</h2>
          <ol className="week">{week.map((d) => (
            <li key={d} className={s.log[d] ? 'on' : ''} aria-label={`${formatDay(lang, d)}: ${t(s.log[d] ? 'practised' : 'notPractised')}`}><i>{s.log[d] && <Icon name="check" />}</i><span aria-hidden="true">{formatDay(lang, d, { weekday: lang === 'ar' ? 'narrow' : 'short' })}</span></li>
          ))}</ol>
          {days > 0 && <p className="muted">{days === 1 ? t('streakOne') : t('streakDays', { n: days })}</p>}
          <p className="muted">{t('streakRule')}</p>
        </aside>
      </div>
    </div>
  )
}
