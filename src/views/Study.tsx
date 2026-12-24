import { useEffect, useState } from 'react'
import { Icon } from '../components/Icon'
import { Recorder } from '../components/Recorder'
import { VerseText, countWords } from '../components/Verse'
import { dayKey, intervalAfter, learn, review, type Grade } from '../lib/hifz'
import { useT } from '../lib/i18n'
import { useNames } from '../lib/names'
import { player, usePlayer } from '../lib/player'
import type { Quran } from '../lib/quran'
import { getState, logDay, setState, useStore } from '../lib/store'

const STEPS = ['stepListen', 'stepHelp', 'stepMemory'] as const
const HINTS = ['listenHint', 'helpHint', 'memoryHint'] as const
const GRADES: { grade: Grade; key: 'gAgain' | 'gHard' | 'gGood' | 'gEasy' }[] = [
  { grade: 'again', key: 'gAgain' }, { grade: 'hard', key: 'gHard' }, { grade: 'good', key: 'gGood' }, { grade: 'easy', key: 'gEasy' },
]

export function Study({ q, from, to, mode }: { q: Quran; from: number; to: number; mode: 'learn' | 'review' }) {
  const s = useStore()
  const p = usePlayer()
  const { t } = useT()
  const names = useNames()
  const [step, setStep] = useState(mode === 'learn' ? 0 : 2)
  /** Hidden words uncovered so far, per verse. */
  const [shown, setShown] = useState<Record<number, number>>({})
  const verses = Array.from({ length: to - from + 1 }, (_, k) => from + k)
  const name = names.range(q, from, to)
  const passage = s.passages.find((x) => x.from === from && x.to === to)

  // Step 1 hides every second word, step 2 hides them all.
  const hiddenIn = (i: number) => (step === 0 ? 0 : step === 1 ? Math.floor(countWords(q.arabic[i]) / 2) : countWords(q.arabic[i]))
  const rank = (word: number) => (step === 1 ? (word % 2 ? (word - 1) / 2 : -1) : word)
  const nextVerse = verses.find((i) => (shown[i] ?? 0) < hiddenIn(i))
  const reveal = (i: number) => setShown((x) => ({ ...x, [i]: Math.min(hiddenIn(i), (x[i] ?? 0) + 1) }))
  const move = (n: number) => { player.stop(); setShown({}); setStep(n); window.scrollTo(0, 0) }

  useEffect(() => () => player.stop(), [])
  useEffect(() => {
    if (step === 0) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== ' ' || (e.target as HTMLElement).closest('button, a, input, select, audio')) return
      e.preventDefault()
      if (nextVerse !== undefined) reveal(nextVerse)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const revealButton = step > 0 && (
    <button type="button" className={mode === 'review' ? 'btn primary' : 'btn'} disabled={nextVerse === undefined} title={t('spaceKey')} onClick={() => nextVerse !== undefined && reveal(nextVerse)}>{t('revealWord')}</button>
  )

  const finish = () => {
    const today = dayKey()
    setState({ passages: learn(getState().passages, [from, to], today) })
    logDay(today, { learned: q.weight(from, to) })
    location.hash = '#/'
  }
  const grade = (g: Grade) => {
    const today = dayKey()
    setState((x) => ({ passages: x.passages.map((y) => (y.from === from && y.to === to ? review(y, g, today) : y)) }))
    logDay(today, { revised: 1 })
    location.hash = '#/'
  }

  return (
    <div className="narrow study">
      <header className="study-head">
        <a className="icon-btn" href="#/" title={t('today')} aria-label={t('today')}><Icon name="stop" /></a>
        <h1>{name.name} <bdi className="muted">{name.verses}</bdi></h1>
      </header>
      {mode === 'learn' && (
        <ol className="steps">{STEPS.map((k, n) => (
          <li key={k}><button type="button" aria-current={n === step ? 'step' : undefined} className={n < step ? 'done' : ''} onClick={() => move(n)}><b>{n < step ? <Icon name="check" /> : n + 1}</b>{t(k)}</button></li>
        ))}</ol>
      )}
      <p className="lead">{t(HINTS[step])}</p>

      <div className="study-tools">
        <button type="button" className={step === 0 ? 'btn primary' : 'btn'} onClick={() => player.play(from, to, { loop: step === 0 })}><Icon name="play" />{t('hearReciter')}</button>
        {step > 0 && <>
          <button type="button" className="btn" onClick={() => setShown(nextVerse === undefined ? {} : Object.fromEntries(verses.map((i) => [i, hiddenIn(i)])))}>{t(nextVerse === undefined ? 'hideAgain' : 'revealAll')}</button>
        </>}
      </div>

      {q.ayahOf(from) > 1 && <div className="cue"><small>{t('comesAfter')}</small><p className="quran small" lang="ar" dir="rtl">{q.arabic[from - 1]}</p></div>}

      <ol className="study-verses">{verses.map((i) => {
        const active = p.status !== 'idle' && !p.basmala && p.verse === i
        const words = active ? p.words : null
        const text = <VerseText text={q.arabic[i]} ayah={q.ayahOf(i)} litFrom={words?.[0]} litTo={words?.[1]} tajweed={s.tajweed}
          hidden={step === 0 ? undefined : (w) => rank(w) >= (shown[i] ?? 0)} />
        return (
          <li key={i} className={active ? 'playing' : ''}>
            {step === 0
              ? <p className="quran" lang="ar" dir="rtl">{text}</p>
              : <button type="button" className="quran" lang="ar" dir="rtl" onClick={() => reveal(i)}>{text}</button>}
            {step === 0 ? <>
              {s.showEn && <p className="tr" lang="en" dir="ltr">{q.en[i]}</p>}
              {s.showFr && <p className="tr fr" lang="fr" dir="ltr">{q.fr[i]}</p>}
            </> : (s.showEn || s.showFr) && (
              <details><summary>{t('meaning')}</summary>
                {s.showEn && <p className="tr" lang="en" dir="ltr">{q.en[i]}</p>}
                {s.showFr && <p className="tr fr" lang="fr" dir="ltr">{q.fr[i]}</p>}
              </details>
            )}
          </li>
        )
      })}</ol>

      {step === 2 && <Recorder />}

      {mode === 'learn' ? (
        <div className="dock">
          {step > 0 && <button type="button" className="btn" title={t('back')} aria-label={t('back')} onClick={() => move(step - 1)}><Icon name="start" /></button>}
          {revealButton}
          {step < 2 ? <button type="button" className="btn primary" onClick={() => move(step + 1)}>{t('next')}</button>
            : <button type="button" className="btn primary" onClick={finish}>{t('memorized')}</button>}
        </div>
      ) : passage && <>
        <section className="grades">
          <h2>{t('howWas')}</h2>
          <div>{GRADES.map(({ grade: g, key }) => {
            const { days } = intervalAfter(passage.level, g)
            return <button key={g} type="button" className={`btn g-${g}`} onClick={() => grade(g)}><strong>{t(key)}</strong><small>{days === 1 ? t('inDay') : t('inDays', { n: days })}</small></button>
          })}</div>
        </section>
        {nextVerse !== undefined && <div className="dock">{revealButton}</div>}
      </>}
    </div>
  )
}
