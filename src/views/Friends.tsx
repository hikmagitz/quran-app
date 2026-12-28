import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Icon } from '../components/Icon'
import { Notice } from '../components/Notice'
import { openAccounts, useAccount } from '../lib/account'
import { cleanName, currentStreak, NAME_MAX, readCode, showCode } from '../lib/friend-data'
import { accept, addByCode, changeMe, keepInvite, loadFriends, remove, turnOff, turnOn, useFriends, type Friend } from '../lib/friends'
import { dayKey } from '../lib/hifz'
import { formatDay, useT } from '../lib/i18n'
import { native, phone } from '../lib/native'

/** Invitations made in the Android app open the website, because the app has no address of its own. */
const SITE = 'https://hikmagitz.github.io/quran-app/'

export function Friends({ invite }: { invite: string }) {
  const a = useAccount()
  const f = useFriends()
  const { t, lang } = useT()
  const invited = readCode(invite)
  const [code, setCode] = useState(invited ? showCode(invited) : '')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<{ text: string; bad: boolean } | null>(null)
  const [removing, setRemoving] = useState('')
  const [stopping, setStopping] = useState(false)
  const signedIn = a.status === 'in'
  const myName = f.me?.name

  useEffect(() => { void openAccounts() }, [])
  useEffect(() => { if (signedIn) void loadFriends() }, [signedIn])
  useEffect(() => { if (a.status === 'out' && invited) keepInvite(invited) }, [a.status, invited])
  useEffect(() => { if (myName) setName(myName) }, [myName])
  useEffect(() => {
    const back = () => { if (!document.hidden) void loadFriends() }
    document.addEventListener('visibilitychange', back)
    return () => document.removeEventListener('visibilitychange', back)
  }, [])

  const attempt = async (work: () => Promise<{ text: string; bad: boolean } | void>) => {
    setBusy(true); setNote(null)
    try { setNote((await work()) ?? null); setRemoving(''); setStopping(false) }
    catch (e) { console.error(e); setNote({ text: t(navigator.onLine ? 'eOther' : 'eNetwork'), bad: true }) }
    finally { setBusy(false) }
  }
  const page = (...children: ReactNode[]) => (
    <div className="narrow friends">
      <header className="study-head">
        <a className="icon-btn" href="#/dashboard" title={t('dashboard')} aria-label={t('dashboard')}><Icon name="start" /></a>
        <h1>{t('friends')}</h1>
      </header>
      {...children}
    </div>
  )
  const reload = <div className="empty"><p>{t('eNetwork')}</p><button type="button" className="btn primary" onClick={() => location.reload()}>{t('reload')}</button></div>

  if (a.status === 'failed' || (signedIn && f.status === 'failed')) return page(reload)
  if (a.status === 'out') return page(
    <p className="lead">{t('friendsIntro')}</p>,
    <p>{t('friendsSignIn')}</p>,
    <div><a className="btn primary" href="#/account">{t('signInOrCreate')}</a></div>,
    <p className="muted">{t('friendsShared')}</p>,
  )
  if (!signedIn || f.status !== 'ready') return page(<p className="empty" role="status">{t('friendsLoading')}</p>)

  const message = note && <Notice bad={note.bad} onClose={() => setNote(null)}>{note.text}</Notice>
  const nameField = <label>{t('friendName')}<input type="text" required maxLength={NAME_MAX} autoComplete="nickname" dir="auto" value={name} onChange={(e) => setName(e.target.value)} /></label>

  if (!f.me) return page(
    <p className="lead">{t('friendsIntro')}</p>,
    <form onSubmit={(e) => { e.preventDefault(); if (cleanName(name)) void attempt(() => turnOn(cleanName(name))) }}>
      {nameField}
      <button type="submit" className="btn primary" disabled={busy || !cleanName(name) || a.sync !== 'saved'}>{t('friendsStart')}</button>
    </form>,
    message,
    <p className="muted">{t('friendsShared')}</p>,
  )

  const me = f.me
  const link = `${native ? SITE : location.origin + location.pathname}#/friends/${me.code}`
  const copy = async () => {
    try { await (native ? phone.copy({ text: link }) : navigator.clipboard.writeText(link)); setNote({ text: t('copied'), bad: false }) }
    catch { setNote({ text: t('copyFailed'), bad: true }) }
  }
  const canShare = native || 'share' in navigator
  const share = () => { (native ? phone.share({ title: t('friends'), text: link }) : navigator.share({ title: t('friends'), url: link })).catch((e) => { if (e?.name !== 'AbortError') void copy() }) }
  const add = (e: FormEvent) => {
    e.preventDefault()
    const c = readCode(code)
    if (!c) return setNote({ text: t('friendNoCode'), bad: true })
    void attempt(async () => {
      const r = await addByCode(c)
      const bad = r.result === 'friendNoCode' || r.result === 'friendOwnCode'
      if (!bad) setCode('')
      return { text: t(r.result, 'name' in r ? { s: r.name } : {}), bad }
    })
  }
  const today = dayKey()
  const only = (state: Friend['state']) => f.list.filter((x) => x.state === state)
  const requests = only('received'), sent = only('sent'), mine = only('friend')
  const row = (x: Friend, detail: ReactNode, actions: ReactNode) => (
    <li key={x.uid}>
      <div className="who">
        <span className="avatar" aria-hidden="true">{[...x.name][0]?.toUpperCase()}</span>
        <strong><bdi>{x.name}</bdi></strong>
        <div className="muted">{detail}</div>
      </div>
      {actions}
    </li>
  )

  return page(
    message,
    requests.length > 0 && (
      <section>
        <h2>{t('friendRequests')}</h2>
        <ul className="friend-list">{requests.map((x) => row(x, null, (
          <div className="study-tools">
            <button type="button" className="btn primary" disabled={busy} aria-label={`${t('friendAccept')}: ${x.name}`} onClick={() => void attempt(async () => { await accept(x); return { text: t('friendNow', { s: x.name }), bad: false } })}>{t('friendAccept')}</button>
            <button type="button" className="btn" disabled={busy} aria-label={`${t('friendDecline')}: ${x.name}`} onClick={() => void attempt(() => remove(x))}>{t('friendDecline')}</button>
          </div>
        )))}</ul>
      </section>
    ),
    <section>
      <h2>{t('friendsYours')}</h2>
      <p className="muted">{t('streakRule')}</p>
      {mine.length === 0 ? <p className="muted">{t('friendsNone')}</p> : (
        <ul className="friend-list">{mine.map((x) => row(x, x.stats && <>
          <p className="friend-streak">{t('friendStreak', { n: currentStreak(x.stats, today) })}</p>
          {x.stats.last ? t('friendLast', { date: formatDay(lang, x.stats.last, { day: 'numeric', month: 'long' }) }) : t('friendNever')}
        </>, removing === x.uid ? (
          <div className="group">
            <p>{t('friendRemoveAsk', { s: x.name })}</p>
            <div className="study-tools">
              <button type="button" className="btn danger" disabled={busy} onClick={() => void attempt(() => remove(x))}>{t('unlearn')}</button>
              <button type="button" className="btn" disabled={busy} onClick={() => setRemoving('')}>{t('cancel')}</button>
            </div>
          </div>
        ) : <button type="button" className="link" aria-label={`${t('unlearn')}: ${x.name}`} onClick={() => setRemoving(x.uid)}>{t('unlearn')}</button>))}</ul>
      )}
    </section>,
    <section>
      <h2>{t('friendAdd')}</h2>
      <form onSubmit={add}>
        <label>{t('friendAddCode')}<input type="text" required dir="ltr" autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="ABCD-2345" value={code} onChange={(e) => setCode(e.target.value)} /></label>
        <button type="submit" className={invited ? 'btn primary' : 'btn'} disabled={busy}>{t('friendSend')}</button>
      </form>
      {sent.length > 0 && <>
        <h2>{t('friendsSent')}</h2>
        <ul className="friend-list">{sent.map((x) => row(x, t('friendPending'), (
          <button type="button" className="link" disabled={busy} aria-label={`${t('cancel')}: ${x.name}`} onClick={() => void attempt(() => remove(x))}>{t('cancel')}</button>
        )))}</ul>
      </>}
    </section>,
    <section>
      <h2>{t('friendInvite')}</h2>
      <p className="muted">{t('friendInviteNote')}</p>
      <p>{t('friendCode')}: <bdi className="friend-code">{showCode(me.code)}</bdi></p>
      <div className="study-tools">
        {canShare && <button type="button" className="btn primary" onClick={share}>{t('shareLink')}</button>}
        <button type="button" className={canShare ? 'btn' : 'btn primary'} onClick={() => void copy()}>{t('copyLink')}</button>
      </div>
    </section>,
    <section>
      <h2>{t('friendSettings')}</h2>
      <form onSubmit={(e) => { e.preventDefault(); if (cleanName(name)) void attempt(async () => { await changeMe(cleanName(name)); return { text: t('nameSaved'), bad: false } }) }}>
        {nameField}
        <button type="submit" className="btn" disabled={busy || !cleanName(name) || cleanName(name) === me.name}>{t('save')}</button>
      </form>
      <p className="muted">{t('friendsShared')}</p>
      {stopping && <p>{t('friendsStopNote')}</p>}
      <div className="study-tools">
        {stopping ? <>
          <button type="button" className="btn danger" disabled={busy} onClick={() => void attempt(turnOff)}>{t('friendsStop')}</button>
          <button type="button" className="btn" disabled={busy} onClick={() => setStopping(false)}>{t('cancel')}</button>
        </> : <>
          <button type="button" className="btn" disabled={busy} onClick={() => void attempt(async () => { await changeMe(me.name, true); return { text: t('newCodeDone'), bad: false } })}>{t('newCode')}</button>
          <button type="button" className="btn" disabled={busy} onClick={() => setStopping(true)}>{t('friendsStop')}</button>
        </>}
      </div>
    </section>,
  )
}
