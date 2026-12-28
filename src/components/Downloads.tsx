import { useEffect, useState } from 'react'
import { cancelDownloads, dismissFailure, download, remove, surahBytes, useDownloads } from '../lib/downloads'
import { useT } from '../lib/i18n'
import { useNames } from '../lib/names'
import { loadTimings, type Quran, type Surah } from '../lib/quran'
import { useStore } from '../lib/store'
import { Icon } from './Icon'
import { Notice } from './Notice'

function useSizes(q: Quran, reciter: string) {
  const [sizes, setSizes] = useState<{ reciter: string; bytes: number[] } | null>(null)
  useEffect(() => {
    let alive = true
    void loadTimings(reciter).then((t) => { if (alive) setSizes({ reciter, bytes: surahBytes(q, reciter, t) }) })
    return () => { alive = false }
  }, [q, reciter])
  return sizes?.reciter === reciter ? sizes.bytes : null
}
const useSizeText = () => {
  const { t } = useT()
  return (bytes: number) => (bytes >= 1e9 ? t('gigabytes', { n: (bytes / 1e9).toFixed(1) }) : t('megabytes', { n: Math.max(1, Math.round(bytes / 1e6)) }))
}

/** What is being downloaded now, or why it stopped. */
function DownloadStatus({ q }: { q: Quran }) {
  const d = useDownloads()
  const { t } = useT()
  const names = useNames()
  const job = d.queue[0]
  if (d.failed) return <Notice bad onClose={dismissFailure}>{t(d.failed === 'space' ? 'dlNoSpace' : 'dlFailed')}</Notice>
  if (!job) return null
  const surah = q.surahs[job.surah - 1]
  return (
    <div className="dl-now">
      <p>{t('dlNow', { s: names.surah(surah) })} {d.queue.length > 1 && <span className="muted">{t('dlLeft', { n: d.queue.length - 1 })}</span>}</p>
      <progress aria-label={t('dlNow', { s: names.surah(surah) })} max={surah.count} value={Math.min(d.verses, surah.count)} />
      <p className="muted"><small>{t('dlKeepOpen')}</small></p>
      <button type="button" className="btn" onClick={cancelDownloads}>{t('cancel')}</button>
    </div>
  )
}

/** On a surah's page: keeps its recitation on the phone. */
export function SurahDownload({ q, surah }: { q: Quran; surah: Surah }) {
  const { reciter } = useStore()
  const d = useDownloads()
  const { t } = useT()
  const sizes = useSizes(q, reciter)
  const size = useSizeText()
  if (d.done[reciter]?.includes(surah.id)) return <p className="dl-here"><Icon name="check" />{t('dlHere')}</p>
  const mine = d.queue.some((j) => j.reciter === reciter && j.surah === surah.id)
  return (
    <div className="dl-surah">
      {!mine && <button type="button" className="btn" onClick={() => download(q, reciter, [surah.id])}><Icon name="download" />{t('dlSurah')}{sizes && <span className="muted">{size(sizes[surah.id - 1])}</span>}</button>}
      {(mine || d.failed) && <DownloadStatus q={q} />}
    </div>
  )
}

/** In Settings: every surah of the chosen reciter. */
export function DownloadList({ q }: { q: Quran }) {
  const { reciter } = useStore()
  const d = useDownloads()
  const { t } = useT()
  const names = useNames()
  const sizes = useSizes(q, reciter)
  const size = useSizeText()
  const [sure, setSure] = useState(false)
  useEffect(() => setSure(false), [reciter])
  const done = d.done[reciter] ?? []
  const waiting = new Set(d.queue.filter((j) => j.reciter === reciter).map((j) => j.surah))
  const total = (ids: number[]) => (sizes ? size(ids.reduce((n, id) => n + sizes[id - 1], 0)) : '')
  const missing = q.surahs.map((s) => s.id).filter((id) => !done.includes(id))
  return (
    <>
      <p className="muted">{t('dlIntro')}</p>
      <p><strong>{names.reciter(reciter)}</strong><br />{t('dlCount', { n: done.length })}{done.length > 0 && sizes && ` · ${total(done)}`}</p>
      <DownloadStatus q={q} />
      <div className="study-tools">
        {missing.length > 0 && d.queue.length === 0 && <button type="button" className="btn" onClick={() => download(q, reciter, missing)}><Icon name="download" />{t(done.length ? 'dlRest' : 'dlAll')}<span className="muted">{total(missing)}</span></button>}
        {done.length > 0 && !sure && <button type="button" className="btn" onClick={() => setSure(true)}>{t('dlRemoveAll')}</button>}
        {sure && <><button type="button" className="btn danger" onClick={() => { setSure(false); void remove(q, reciter, done) }}>{t('dlRemoveSure')}</button><button type="button" className="btn" onClick={() => setSure(false)}>{t('cancel')}</button></>}
      </div>
      <details className="dl-list">
        <summary>{t('dlChoose')}</summary>
        <ul>{q.surahs.map((s) => {
          const here = done.includes(s.id)
          return <li key={s.id}>
            <span>{s.id}. {names.surah(s)}{sizes && <small className="muted">{size(sizes[s.id - 1])}</small>}</span>
            {waiting.has(s.id) ? <small className="muted">{t('dlWaiting')}</small>
              : here ? <button type="button" className="link" aria-label={`${t('dlRemove')}: ${names.surah(s)}`} onClick={() => void remove(q, reciter, [s.id])}>{t('dlRemove')}</button>
                : <button type="button" className="link" aria-label={`${t('dlOne')}: ${names.surah(s)}`} onClick={() => download(q, reciter, [s.id])}>{t('dlOne')}</button>}
          </li>
        })}</ul>
      </details>
    </>
  )
}
