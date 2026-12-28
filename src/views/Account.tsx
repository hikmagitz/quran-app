import { useEffect, useState, type FormEvent } from 'react'
import { Choice } from '../components/Choice'
import { Icon } from '../components/Icon'
import { Notice } from '../components/Notice'
import { deleteAccount, openAccounts, resetPassword, signInEmail, signInGoogle, signOutSafely, sync, useAccount } from '../lib/account'
import { takeInvite } from '../lib/friends'
import { useT, type Key } from '../lib/i18n'

const ERRORS: Record<string, Key> = {
  'auth/invalid-credential': 'eCredential', 'auth/wrong-password': 'eCredential', 'auth/user-not-found': 'eCredential',
  'auth/email-already-in-use': 'eInUse', 'auth/weak-password': 'eWeak', 'auth/password-does-not-meet-requirements': 'eWeak', 'auth/invalid-email': 'eEmail',
  'auth/popup-blocked': 'ePopup', 'auth/network-request-failed': 'eNetwork', 'auth/too-many-requests': 'eTooMany',
}
/** Closing the Google window is a choice, not an error. */
const CANCELLED = ['auth/popup-closed-by-user', 'auth/cancelled-popup-request', 'auth/user-cancelled']

const GoogleMark = () => (
  <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
)

export function Account() {
  const a = useAccount()
  const { t } = useT()
  const [create, setCreate] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<{ key: Key; bad: boolean } | null>(null)
  const [deleting, setDeleting] = useState(false)
  useEffect(() => { void openAccounts() }, [])
  // Someone who came from a friend's invitation goes back to it.
  useEffect(() => { const code = a.status === 'in' && takeInvite(); if (code) location.hash = `#/friends/${code}` }, [a.status])

  const attempt = async (work: () => Promise<Key | void>) => {
    setBusy(true); setNote(null)
    try {
      const key = await work()
      if (key) setNote({ key, bad: false })
      setPassword(''); setDeleting(false)
    } catch (e) {
      const code = (e as { code?: string }).code ?? ''
      if (!CANCELLED.includes(code)) { console.error(e); setNote({ key: ERRORS[code] ?? 'eOther', bad: true }) }
    } finally { setBusy(false) }
  }
  const submit = (e: FormEvent) => { e.preventDefault(); void attempt(() => signInEmail(email.trim(), password, create)) }
  const message = note && <Notice bad={note.bad} onClose={() => setNote(null)}>{t(note.key)}</Notice>

  if (a.status === 'failed') return <div className="empty"><p>{t('eNetwork')}</p><button type="button" className="btn primary" onClick={() => location.reload()}>{t('reload')}</button></div>
  if (a.status === 'off' || a.status === 'loading') return <p className="empty" role="status">{t('accountLoading')}</p>

  if (a.status === 'in') return (
    <div className="narrow settings account">
      <header className="study-head">
        <a className="icon-btn" href="#/dashboard" title={t('dashboard')} aria-label={t('dashboard')}><Icon name="start" /></a>
        <h1>{t('account')}</h1>
      </header>
      <div className="who">
        <span className="avatar" aria-hidden="true">{a.email?.[0]?.toUpperCase()}</span>
        <p>{t('signedInAs')} <strong><bdi>{a.email}</bdi></strong></p>
        <p role="status" className={a.sync === 'error' ? 'bad' : 'muted'}>{t(a.sync === 'saving' ? 'syncSaving' : a.sync === 'error' ? 'syncError' : 'syncSaved')}</p>
      </div>
      <div className="study-tools">
        <button type="button" className="btn" disabled={busy || a.sync === 'saving'} onClick={() => void sync()}>{t('syncNow')}</button>
        <button type="button" className="btn" disabled={busy} onClick={() => void attempt(async () => { if (!(await signOutSafely())) throw { code: 'auth/network-request-failed' } })}>{t('signOut')}</button>
      </div>
      <p className="muted">{t('signOutNote')}</p>
      {message}
      <section>
        <h2>{t('deleteAccount')}</h2>
        <div className="group">
          <p className="muted">{t('deleteNote')}</p>
          {deleting ? (
            <form className="account-form" onSubmit={(e) => { e.preventDefault(); void attempt(async () => { await deleteAccount(password); return 'deleted' }) }}>
              {a.password && <label>{t('password')}<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>}
              <div className="study-tools">
                <button type="submit" className="btn danger" disabled={busy}>{t('deleteConfirm')}</button>
                <button type="button" className="btn" disabled={busy} onClick={() => { setDeleting(false); setPassword('') }}>{t('cancel')}</button>
              </div>
            </form>
          ) : <button type="button" className="btn" onClick={() => { setDeleting(true); setNote(null) }}>{t('deleteAccount')}</button>}
        </div>
      </section>
    </div>
  )

  return (
    <div className="narrow account">
      <header className="study-head">
        <a className="icon-btn" href="#/dashboard" title={t('dashboard')} aria-label={t('dashboard')}><Icon name="start" /></a>
        <h1>{t('accountTitle')}</h1>
      </header>
      <p className="lead">{t('accountIntro')}</p>
      <button type="button" className="btn google" disabled={busy} onClick={() => void attempt(signInGoogle)}><GoogleMark />{t('google')}</button>
      <p className="or">{t('orEmail')}</p>
      <form className="account-form" onSubmit={submit}>
        <Choice label={t('account')} value={create ? 1 : 0} onChange={(v) => { setCreate(v === 1); setNote(null) }} options={[{ value: 1, label: t('createAccount') }, { value: 0, label: t('signIn') }]} />
        <label>{t('email')}<input type="email" autoComplete="email" required dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>{t('password')}<input type="password" autoComplete={create ? 'new-password' : 'current-password'} required minLength={create ? 8 : undefined} dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} />{create && <small className="muted">{t('passwordRule')}</small>}</label>
        <button type="submit" className="btn primary" disabled={busy}>{t(create ? 'createAccount' : 'signIn')}</button>
        {!create && <button type="button" className="link" disabled={busy} onClick={() => (email.trim() ? void attempt(async () => { await resetPassword(email.trim()); return 'resetSent' }) : setNote({ key: 'eEmail', bad: true }))}>{t('forgot')}</button>}
      </form>
      {message}
      <p className="muted">{t('privacy')}</p>
    </div>
  )
}
