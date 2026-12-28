import { useState } from 'react'
import { Choice } from '../components/Choice'
import { DownloadList } from '../components/Downloads'
import { Notice } from '../components/Notice'
import { PlanForm } from '../components/PlanForm'
import { TajweedKey } from '../components/TajweedKey'
import { VerseText } from '../components/Verse'
import { dayKey, memorizedMap } from '../lib/hifz'
import { useT } from '../lib/i18n'
import { useNames } from '../lib/names'
import { native, phone } from '../lib/native'
import { player } from '../lib/player'
import { RECITERS, type Quran } from '../lib/quran'
import { getState, parseState, setState, useStore } from '../lib/store'
import { memorizedPages } from './Today'

export function Settings({ q }: { q: Quran }) {
  const s = useStore()
  const { t } = useT()
  const names = useNames()
  const [note, setNote] = useState<{ text: string; bad: boolean } | null>(null)

  const download = () => {
    const name = `quran-progress-${dayKey()}.json`, type = 'application/json', text = JSON.stringify(getState())
    if (native) return void phone.saveFile({ name, type, text }).catch((e) => console.error('Could not save the backup', e))
    const url = URL.createObjectURL(new Blob([text], { type }))
    const a = Object.assign(document.createElement('a'), { href: url, download: name })
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const restore = async (file: File) => {
    try {
      const raw = JSON.parse(await file.text())
      if (!Array.isArray(raw?.passages)) throw new Error('no passages')
      setState(parseState(raw))
      setNote({ text: t('restored'), bad: false })
    } catch { setNote({ text: t('restoreError'), bad: true }) }
  }

  return (
    <div className="narrow settings">
      <h1>{t('settings')}</h1>
      <section><h2>{t('reciter')}</h2><div className="group">
        <select aria-label={t('reciter')} value={s.reciter} onChange={(e) => { setState({ reciter: e.target.value }); player.reload() }}>
          {RECITERS.map((r) => <option key={r.id} value={r.id}>{names.reciter(r.id)}</option>)}
        </select>
        <p className="muted">{t('reciterNote')}</p>
      </div></section>
      {native && <section id="offline"><h2>{t('offline')}</h2><div className="group"><DownloadList q={q} /></div></section>}
      <section><h2>{t('arabicText')}</h2><div className="group">
        <Choice label={t('arabicText')} value={s.font} onChange={(font) => setState({ font })} options={[{ value: 'amiri', label: t('fontAmiri') }, { value: 'scheherazade', label: t('fontScheh') }]} />
        <label className="slider">{t('textSize')}<input type="range" min={22} max={52} step={2} value={s.size} onChange={(e) => setState({ size: +e.target.value })} /></label>
        <label className="check"><input type="checkbox" checked={s.tajweed} onChange={(e) => setState({ tajweed: e.target.checked })} />{t('tajweedColours')}</label>
        <p className="quran sample" lang="ar" dir="rtl"><VerseText text={q.arabic[s.tajweed ? 6 : 1]} tajweed={s.tajweed} /></p>
        {s.tajweed && <TajweedKey />}
      </div></section>
      <section><h2>{t('translations')}</h2><div className="group">
        <label className="check"><input type="checkbox" checked={s.showEn} onChange={(e) => setState({ showEn: e.target.checked })} />{t('english')}</label>
        <label className="check"><input type="checkbox" checked={s.showFr} onChange={(e) => setState({ showFr: e.target.checked })} />{t('french')}</label>
      </div></section>
      {s.plan && <section><h2>{t('plan')}</h2><div className="group"><PlanForm plan={s.plan} donePages={memorizedPages(q, memorizedMap(q.arabic.length, s.passages))} onSave={(plan) => setState({ plan })} /></div></section>}
      <section><h2>{t('language')}</h2><div className="group">
        <Choice label={t('language')} value={s.lang} onChange={(lang) => setState({ lang })} options={[{ value: 'en', label: 'English' }, { value: 'fr', label: 'Français' }, { value: 'ar', label: 'العربية' }]} />
      </div></section>
      <section><h2>{t('theme')}</h2><div className="group">
        <Choice label={t('theme')} value={s.theme} onChange={(theme) => setState({ theme })} options={[{ value: 'auto', label: t('tAuto') }, { value: 'light', label: t('tLight') }, { value: 'dark', label: t('tDark') }]} />
      </div></section>
      <section><h2>{t('backup')}</h2><div className="group">
        <p className="muted">{t('backupNote')}</p>
        <div className="study-tools">
          <button type="button" className="btn" onClick={download}>{t('download')}</button>
          <label className="btn file">{t('restore')}<input type="file" accept=".json,application/json" onChange={(e) => { const f = e.target.files?.[0]; if (f) void restore(f); e.target.value = '' }} /></label>
        </div>
        {note && <Notice bad={note.bad} onClose={() => setNote(null)}>{note.text}</Notice>}
      </div></section>
      <section><h2>{t('sources')}</h2><div className="group"><p className="muted">{t('sourcesText')}</p></div></section>
    </div>
  )
}
