import { Fragment, useEffect } from 'react'
import { Icon } from '../components/Icon'
import { useT, type Lang } from '../lib/i18n'
import { player, usePlayer } from '../lib/player'
import { isWord, loadTimings, type Quran } from '../lib/quran'
import { useStore } from '../lib/store'
import { findMark, LESSONS, pick, SOURCES, type Example, type Lesson, type Rule, type Text } from '../lib/tajweed'

const ARABIC = /([\u0600-\u06FF\u08F0-\u08F2]+(?: [\u0600-\u06FF\u08F0-\u08F2]+)*)/
const QUOTED = /(﴿[^﴾]*﴾)/

/** A sentence whose Arabic letters and Quran words are set in the Quran font. */
function Prose({ text, lang }: { text: Text; lang: Lang }) {
  return pick(lang, text).split(lang === 'ar' ? QUOTED : ARABIC).map((part, i) =>
    i % 2 ? <bdi key={i} className="ar" lang="ar">{part}</bdi> : <Fragment key={i}>{part}</Fragment>)
}

/** The example's words, with the letters the rule applies to in colour. */
function ExampleText({ words, mark, lit }: { words: string[]; mark: string; lit: (word: number) => boolean }) {
  const [from, to] = findMark(words.join(' '), mark) ?? [0, 0]
  let at = 0
  return words.map((word, i) => {
    const a = Math.min(word.length, Math.max(0, from - at)), b = Math.min(word.length, Math.max(0, to - at))
    at += word.length + 1
    return (
      <Fragment key={i}>
        {i > 0 && ' '}
        <span className={lit(i) ? 'w lit' : 'w'}>{word.slice(0, a)}{b > a && <mark>{word.slice(a, b)}</mark>}{word.slice(b)}</span>
      </Fragment>
    )
  })
}

function ExampleCard({ q, example }: { q: Quran; example: Example }) {
  const { t } = useT()
  const p = usePlayer()
  const { surah, ayah, words: [first, last], mark } = example
  const verse = q.index(surah, ayah)
  const ref = `${surah}:${ayah}`
  const playing = p.status !== 'idle' && p.verse === verse && p.clip?.[0] === first && p.clip[1] === last + 1
  const busy = playing && (p.status === 'playing' || p.status === 'loading')
  return (
    <li className={playing ? 'example playing' : 'example'}>
      <p className="quran" lang="ar" dir="rtl">
        <ExampleText words={q.arabic[verse].split(' ').filter(isWord).slice(first, last + 1)} mark={mark}
          lit={(i) => playing && !!p.words && first + i >= p.words[0] && first + i < p.words[1]} />
      </p>
      <div className="example-foot">
        <a href={`#/read/${surah}/${ayah}`}><bdi>{ref}</bdi></a>
        <button type="button" className="icon-btn" aria-label={busy ? t('pause') : t('hearExample', { ref })}
          onClick={() => (playing ? player.toggle() : player.play(verse, verse, { clip: [first, last + 1] }))}><Icon name={busy ? 'pause' : 'play'} /></button>
      </div>
    </li>
  )
}

function RuleSection({ q, rule }: { q: Quran; rule: Rule }) {
  const { t, lang } = useT()
  return (
    <section className="rule" aria-labelledby={rule.id}>
      <div className="rule-head">
        <h2 id={rule.id}><Prose text={rule.name} lang={lang} /></h2>
        {lang !== 'ar' && <span className="ar-name" lang="ar" dir="rtl">{rule.name[2]}</span>}
      </div>
      {(rule.letters || rule.counts) && (
        <div className="rule-letters">
          {rule.letters?.split(' ').map((l) => <b key={l} lang="ar">{l}</b>)}
          {rule.counts && <span className="counts">{t('countsN', { n: rule.counts })}</span>}
        </div>
      )}
      <p><Prose text={rule.how} lang={lang} /></p>
      {rule.signs && (
        <dl className="sign-list">{rule.signs.map((s) => (
          <div key={s.sign}><dt className={/\d/.test(s.sign) ? 'ref' : undefined} lang="ar"><bdi>{s.sign}</bdi></dt><dd><Prose text={s.meaning} lang={lang} /></dd></div>
        ))}</dl>
      )}
      {rule.sign && <p className="muted"><strong>{t('inMushaf')}{lang === 'fr' ? ' : ' : ': '}</strong><Prose text={rule.sign} lang={lang} /></p>}
      {rule.note && <p className="muted"><Prose text={rule.note} lang={lang} /></p>}
      {rule.examples && <ul className="examples">{rule.examples.map((e) => <ExampleCard key={`${e.surah}:${e.ayah}:${e.words[0]}`} q={q} example={e} />)}</ul>}
    </section>
  )
}

function LessonPage({ q, lesson }: { q: Quran; lesson: Lesson }) {
  const { t, lang } = useT()
  const { reciter } = useStore()
  const n = LESSONS.indexOf(lesson)
  // Safari only starts audio straight after a tap, so the timings an example needs must be here by then.
  useEffect(() => { void loadTimings(reciter) }, [reciter])
  const prev = LESSONS[n - 1], next = LESSONS[n + 1]
  return (
    <div className="narrow">
      <header className="lesson-head">
        <a className="back" href="#/tajweed"><Icon name="start" />{t('allLessons')}</a>
        <h1>{pick(lang, lesson.name)}</h1>
        {lang !== 'ar' && <span className="ar-name" lang="ar">{lesson.name[2]}</span>}
        <p className="lead"><Prose text={lesson.about} lang={lang} /></p>
      </header>
      <div>{lesson.rules.map((r) => <RuleSection key={r.id} q={q} rule={r} />)}</div>
      <nav className="pager" aria-label={t('tajweed')}>
        {prev ? <a className="btn" href={`#/tajweed/${prev.id}`}><Icon name="start" />{t('prevLesson')}</a> : <span />}
        {next && <a className="btn primary" href={`#/tajweed/${next.id}`}>{t('nextLesson')}<Icon name="end" /></a>}
      </nav>
    </div>
  )
}

export function Tajweed({ q, id }: { q: Quran; id: string }) {
  const { t, lang } = useT()
  const lesson = LESSONS.find((l) => l.id === id)
  if (lesson) return <LessonPage q={q} lesson={lesson} />
  return (
    <div className="wide">
      <h1>{t('tajweedTitle')}</h1>
      <p className="lead">{t('tajweedIntro')}</p>
      <ol className="surahs">{LESSONS.map((l, i) => (
        <li key={l.id}><a href={`#/tajweed/${l.id}`}>
          <span className="num">{i + 1}</span>
          <span><strong>{pick(lang, l.name)}</strong>{lang !== 'ar' && <small lang="ar">{l.name[2]}</small>}</span>
        </a></li>
      ))}</ol>
      <p className="lead">{t('tajweedTeacher')}</p>
      <p className="muted"><small>{t('tajweedSources')} {SOURCES.map((s, i) => <Fragment key={s.url}>{i > 0 && ', '}<a href={s.url}><bdi>{s.name}</bdi></a></Fragment>)}</small></p>
    </div>
  )
}
