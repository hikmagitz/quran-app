import { Fragment, memo, useMemo, type ReactNode } from 'react'
import { arabicDigits, isWord } from '../lib/quran'
import { colourVerse, type Span } from '../lib/tajweed-colours'

interface Props {
  text: string
  /** Left out for the basmala that opens a surah, which carries no number. */
  ayah?: number
  /** Words to highlight as [first, end), or null. Passed as two numbers so memo can compare them. */
  litFrom?: number
  litTo?: number
  /** Hides word n when it returns true. */
  hidden?: (word: number) => boolean
  /** Colours the letters that a tajweed rule changes. */
  tajweed?: boolean
}

/** The part of the text from start to end, with its coloured letters. */
function coloured(text: string, start: number, end: number, spans: Span[]): ReactNode {
  const parts: ReactNode[] = []
  let at = start
  for (const [a, b, colour] of spans) {
    if (b <= start || a >= end) continue
    parts.push(text.slice(at, a), <i key={a} className={`tj ${colour}`}>{text.slice(a, b)}</i>)
    at = b
  }
  return <>{parts}{text.slice(at, end)}</>
}

/** The Arabic of one verse, split at its own spaces so letters keep their joined shapes. */
export const VerseText = memo(function VerseText({ text, ayah, litFrom = -1, litTo = -1, hidden, tajweed }: Props) {
  const spans = useMemo(() => (tajweed ? colourVerse(text) : []), [tajweed, text])
  let n = -1
  let start = 0
  return (
    <>
      {text.split(' ').map((token, k, all) => {
        // The verse number never starts a line on its own.
        const from = start
        start += token.length + 1
        const gap = k < all.length - 1 ? ' ' : ayah === undefined ? '' : '\u00a0'
        if (!isWord(token)) return <Fragment key={k}>{token}{gap}</Fragment>
        n++
        const covered = hidden?.(n)
        const cls = covered ? 'w covered' : n >= litFrom && n < litTo ? 'w lit' : 'w'
        return <Fragment key={k}><span className={cls} aria-hidden={covered || undefined}>{covered || !spans.length ? token : coloured(text, from, from + token.length, spans)}</span>{gap}</Fragment>
      })}
      {ayah !== undefined && <span className="ayah-end">{'\u06DD' + arabicDigits(ayah)}</span>}
    </>
  )
})
export const countWords = (text: string) => text.split(' ').filter(isWord).length
