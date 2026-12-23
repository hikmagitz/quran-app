import { useEffect, useState } from 'react'
import { Icon } from '../components/Icon'
import { memorizedMap } from '../lib/hifz'
import { useT } from '../lib/i18n'
import { useNames } from '../lib/names'
import { PAGES, searchVerses, type Quran } from '../lib/quran'
import { useStore } from '../lib/store'

const MAX = 100
const fold = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f\u064B-\u065F'’\-\s]/g, '').replace(/[أإآ]/g, 'ا').toLowerCase()

export function Index({ q, tab }: { q: Quran; tab: string }) {
  const { t } = useT()
  const s = useStore()
  const names = useNames()
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState<number[] | null>(null)

  useEffect(() => {
    let live = true
    const timer = setTimeout(() => {
      if (query.trim().length < 2) setHits(null)
      else searchVerses(q, query).then((h) => { if (live) setHits(h) }, () => { if (live) setHits([]) })
    }, 200)
    return () => { live = false; clearTimeout(timer) }
  }, [query, q])

  const known = memorizedMap(q.arabic.length, s.passages)
  const isKnown = (id: number) => { const [from, to] = q.surahRange(id); return known.subarray(from, to + 1).every(Boolean) }
  const last = q.surahOf(s.last)

  const verseLink = (i: number) => {
    const surah = q.surahOf(i)
    return (
      <li key={i}><a className="hit" href={`#/read/${surah.id}/${q.ayahOf(i)}`}>
        <span className="hit-ref">{names.surah(surah)} <bdi>{surah.id}:{q.ayahOf(i)}</bdi></span>
        <span className="quran small" lang="ar" dir="rtl">{q.arabic[i]}</span>
        {s.showEn && <span lang="en" dir="ltr">{q.en[i]}</span>}
        {s.showFr && <span lang="fr" dir="ltr">{q.fr[i]}</span>}
      </a></li>
    )
  }

  const needle = fold(query)
  const surahs = needle ? q.surahs.filter((x) => [x.tr, x.ar, x.en, x.fr].some((n) => fold(n).includes(needle)) || String(x.id) === needle) : q.surahs
  const surahList = (
    <ul className="surahs">{surahs.map((x) => (
      <li key={x.id}><a href={`#/read/${x.id}`}>
        <span className="num">{x.id}</span>
        <span><strong>{names.surah(x)}</strong><small>{names.meaning(x)}</small></span>
        <span className="surah-end"><span className="ar-name" lang="ar">{x.ar}</span><small>{isKnown(x.id) && <span className="known" role="img" title={t('lDone')} aria-label={t('lDone')}><Icon name="check" /></span>}{t('verses', { n: x.count })}</small></span>
      </a></li>
    ))}</ul>
  )

  return (
    <div className="wide">
      <h1>{t('quran')}</h1>
      <div className="index-tools">
        <span className="search"><Icon name="search" /><input type="search" value={query} placeholder={t('search')} aria-label={t('search')} onChange={(e) => setQuery(e.target.value)} dir="auto" /></span>
        <label>{t('goTo')}
          <select value="" onChange={(e) => { location.hash = `#/page/${e.target.value}` }}>
            <option value="" disabled>–</option>
            {Array.from({ length: PAGES }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
          </select>
        </label>
      </div>
      {!query.trim() && s.last > 0 && (
        <a className="resume" href={`#/read/${last.id}/${q.ayahOf(s.last)}`}>
          <span>{t('continueReading')}</span>
          <strong>{names.surah(last)} <bdi>{last.id}:{q.ayahOf(s.last)}</bdi></strong>
          <span className="ar-name" lang="ar">{last.ar}</span>
        </a>
      )}
      {query.trim() ? (
        <>
          {surahs.length > 0 && surahList}
          {hits && (hits.length > 0
            ? <><p className="muted" role="status">{hits.length > MAX ? t('resultsCap', { n: hits.length, m: MAX }) : t('results', { n: hits.length })}</p><ul className="hits">{hits.slice(0, MAX).map(verseLink)}</ul></>
            : surahs.length === 0 && <p className="empty">{t('noResults')}</p>)}
        </>
      ) : (
        <>
          <div className="tabs">
            {([['', 'surahs'], ['juz', 'juz'], ['bookmarks', 'bookmarks']] as const).map(([id, key]) => (
              <a key={id} href={id ? `#/quran/${id}` : '#/quran'} aria-current={tab === id ? 'true' : undefined}>{t(key)}</a>
            ))}
            <a className="phone-only" href="#/tajweed">{t('tajweed')}</a>
          </div>
          {tab === 'juz' ? (
            <ul className="surahs">{q.mushaf.juz.map((from, i) => (
              <li key={i}><a href={`#/page/${q.pageOf(from)}`}>
                <span className="num">{i + 1}</span>
                <span><strong>{t('juzN', { n: i + 1 })}</strong><small>{names.surah(q.surahOf(from))} <bdi>{q.surahOf(from).id}:{q.ayahOf(from)}</bdi> · {t('page', { n: q.pageOf(from) })}</small></span>
              </a></li>
            ))}</ul>
          ) : tab === 'bookmarks' ? (
            s.bookmarks.length ? <ul className="hits">{[...s.bookmarks].sort((x, y) => x - y).map(verseLink)}</ul> : <p className="empty">{t('noBookmarks')}</p>
          ) : surahList}
        </>
      )}
    </div>
  )
}
