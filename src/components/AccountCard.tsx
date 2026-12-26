import { useAccount } from '../lib/account'
import { useT } from '../lib/i18n'
import { Icon } from './Icon'

/** Who is signed in and whether progress is saved, with the way to the account page. */
export function AccountCard() {
  const a = useAccount()
  const { t } = useT()
  const signedIn = a.status === 'in'
  return (
    <section className="me" aria-label={t('account')}>
      <div className="who">
        <span className="avatar" aria-hidden="true">{signedIn ? a.email[0]?.toUpperCase() : <Icon name="user" />}</span>
        <strong>{signedIn ? <bdi>{a.email}</bdi> : t(a.status === 'loading' ? 'accountLoading' : 'accountTitle')}</strong>
        <p role="status" className={signedIn && a.sync === 'error' ? 'bad' : 'muted'}>
          {signedIn ? t(a.sync === 'saving' ? 'syncSaving' : a.sync === 'error' ? 'syncError' : 'syncSaved') : a.status !== 'loading' && t(a.status === 'failed' ? 'eNetwork' : 'noAccountYet')}
        </p>
      </div>
      {a.status !== 'loading' && <a className={signedIn ? 'btn' : 'btn primary'} href="#/account">{t(signedIn || a.status === 'failed' ? 'manageAccount' : 'signInOrCreate')}</a>}
    </section>
  )
}
