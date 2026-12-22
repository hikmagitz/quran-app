import { Fragment, memo } from 'react'
import { arabicDigits, isWord } from '../lib/quran'

interface Props {
  text: string
  ayah: number
  /** Words to highlight as [first, end), or null. Passed as two numbers so memo can compare them. */
  litFrom?: number
  litTo?: number
  /** Hides word n when it returns true. */
  hidden?: (word: number) => boolean
}

/** The Arabic of one verse, split at its own spaces so letters keep their joined shapes. */
export const VerseText = memo(function VerseText({ text, ayah, litFrom = -1, litTo = -1, hidden }: Props) {
  let n = -1
  return (
    <>
      {text.split(' ').map((token, k) => {
        if (!isWord(token)) return <Fragment key={k}>{token} </Fragment>
        n++
        const covered = hidden?.(n)
        const cls = covered ? 'w covered' : n >= litFrom && n < litTo ? 'w lit' : 'w'
        return <Fragment key={k}><span className={cls} aria-hidden={covered || undefined}>{token}</span> </Fragment>
      })}
      <span className="ayah-end">{'\u06DD' + arabicDigits(ayah)}</span>
    </>
  )
})
export const countWords = (text: string) => text.split(' ').filter(isWord).length
