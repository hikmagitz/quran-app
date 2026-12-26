import { useEffect } from 'react'
import { loadFriends, useFriends } from '../lib/friends'
import { useT } from '../lib/i18n'
import { Icon } from './Icon'

/** The way to the friends page, and whether anyone is waiting for an answer. */
export function FriendsCard() {
  const f = useFriends()
  const { t } = useT()
  const waiting = f.list.filter((x) => x.state === 'received').length
  useEffect(() => { void loadFriends() }, [])
  return (
    <section className="me" aria-label={t('friends')}>
      <div className="who">
        <span className="avatar" aria-hidden="true"><Icon name="people" /></span>
        <strong>{t('friends')}</strong>
        <p className={waiting ? '' : 'muted'}>{waiting ? t('friendsWaiting', { n: waiting }) : t('friendsCard')}</p>
      </div>
      <a className={waiting ? 'btn primary' : 'btn'} href="#/friends">{t('friendsOpen')}</a>
    </section>
  )
}
