import { useT, type Key } from '../lib/i18n'
import type { Colour } from '../lib/tajweed-colours'

/** Each colour, and the lesson that explains it. */
const KEY: [Colour, Key, string][] = [
  ['madd6', 'cMadd6', 'madd-long'],
  ['madd45', 'cMadd45', 'madd-long'],
  ['madd246', 'cMadd246', 'madd-long'],
  ['ghunnah', 'cGhunnah', 'noon'],
  ['qalqalah', 'cQalqalah', 'qalqalah'],
  ['silent', 'cSilent', 'merging'],
]

export function TajweedKey() {
  const { t } = useT()
  return (
    <div className="tj-key">
      <ul aria-label={t('tajweedColours')}>{KEY.map(([colour, key, lesson]) => (
        <li key={colour}><a href={`#/tajweed/${lesson}`}><i className={colour} />{t(key)}</a></li>
      ))}</ul>
      <p className="muted"><small>{t('tajweedKeyNote')}</small></p>
    </div>
  )
}
