import type { ReactNode } from 'react'
import { useT } from '../lib/i18n'
import { Icon } from './Icon'

/** A message about something that just happened, with a button to close it. */
export function Notice({ bad, toast, onClose, children }: { bad?: boolean; toast?: boolean; onClose: () => void; children: ReactNode }) {
  const { t } = useT()
  return (
    <div className={`${toast ? 'toast' : 'notice'}${bad ? ' bad' : ''}`} role={bad ? 'alert' : 'status'}>
      <span>{children}</span>
      <button type="button" className="icon-btn" title={t('close')} aria-label={t('close')} onClick={onClose}><Icon name="stop" /></button>
    </div>
  )
}
