import { useState } from 'react'
import { addKnown, dayKey, forget, type Passage, type Range } from '../lib/hifz'
import { useT } from '../lib/i18n'
import type { Quran } from '../lib/quran'
import { getState, setState } from '../lib/store'
import { Notice } from './Notice'

/** Marks verses as memorized or removes them, with a message that can undo the last change. */
export function useMarking(q: Quran) {
  const { t } = useT()
  const [undo, setUndo] = useState<{ text: string; passages: Passage[] } | null>(null)
  const mark = (range: Range, name: string, add: boolean) => {
    const { passages } = getState()
    setUndo({ text: t(add ? 'marked' : 'removed', { s: name }), passages })
    setState({ passages: add ? addKnown(q, passages, range, dayKey()) : forget(passages, range) })
  }
  const toast = undo && <Notice toast onClose={() => setUndo(null)}>{undo.text} <button type="button" className="link" onClick={() => { setState({ passages: undo.passages }); setUndo(null) }}>{t('undo')}</button></Notice>
  return { mark, toast }
}
