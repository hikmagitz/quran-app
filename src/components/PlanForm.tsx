import { useState } from 'react'
import { addDays, dayKey, type Order } from '../lib/hifz'
import { formatDay, useT } from '../lib/i18n'
import { PAGES } from '../lib/quran'
import { Choice } from './Choice'

const SIZES = [{ value: 0.25, key: 'pages_025' }, { value: 0.5, key: 'pages_05' }, { value: 1, key: 'pages_1' }, { value: 2, key: 'pages_2' }] as const

interface Props {
  plan: { order: Order; pages: number } | null
  donePages: number
  /** With a submit label the plan is applied on submit; without one it is applied on every change. */
  submit?: string
  onSave: (plan: { order: Order; pages: number }) => void
}

export function PlanForm({ plan, donePages, submit, onSave }: Props) {
  const { t, lang } = useT()
  const [draft, setDraft] = useState(plan ?? { order: 'short' as Order, pages: 0.5 })
  const change = (p: Partial<typeof draft>) => { const next = { ...draft, ...p }; setDraft(next); if (!submit) onSave(next) }
  const end = addDays(dayKey(), Math.ceil((PAGES - donePages) / draft.pages))
  return (
    <form className="plan-form" onSubmit={(e) => { e.preventDefault(); onSave(draft) }}>
      <fieldset>
        <legend>{t('begin')}</legend>
        {(['short', 'forward'] as const).map((o) => (
          <label key={o} className="radio">
            <input type="radio" name="order" checked={draft.order === o} onChange={() => change({ order: o })} />
            <span><strong>{t(o === 'short' ? 'orderShort' : 'orderForward')}</strong><small>{t(o === 'short' ? 'orderShortSub' : 'orderForwardSub')}</small></span>
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>{t('daily')}</legend>
        <Choice label={t('daily')} value={draft.pages} onChange={(pages) => change({ pages })} options={SIZES.map((x) => ({ value: x.value, label: t(x.key) }))} />
      </fieldset>
      <p className="muted">{t('finishBy', { date: formatDay(lang, end, { month: 'long', year: 'numeric' }) })}</p>
      {submit && <button type="submit" className="btn primary">{submit}</button>}
    </form>
  )
}
