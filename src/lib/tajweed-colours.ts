/** What a colour stands for. Most to least important where two rules meet on one letter. */
export const COLOURS = ['madd6', 'madd45', 'madd246', 'ghunnah', 'qalqalah', 'silent'] as const
export type Colour = (typeof COLOURS)[number]
export type Span = [start: number, end: number, colour: Colour]

const FATHA = '\u064E', DAMMA = '\u064F', KASRA = '\u0650', SHADDAH = '\u0651'
/** The mushaf's sign for a sounded sukoon. The round one (0652) sits on letters that are written but never read. */
const SUKOON = '\u06E1', UNREAD = '\u0652', READ_ON_STOP = '\u06E0'
const DAGGER_ALIF = '\u0670', MADDAH = '\u0653', SMALL_YA = '\u06E7', SMALL_NOON = '\u06E8'
const SMALL_MEEM = /[\u06E2\u06ED]/, OPEN_TANWEEN = /[\u08F0-\u08F2]/
const VOWEL = /[\u064B-\u0650\u08F0-\u08F2\u0656-\u065F]/
const MARK = /[\u064B-\u065F\u0670\u06D6-\u06E4\u06E7-\u06ED\u08F0-\u08F2]/
const LETTER = /[\u0621-\u064A\u0671\u06E5\u06E6]/
const HAMZA = /[ءأإؤئ]/
/** The letters that open some surahs are read by name, so the joining rules do not apply to them. */
const OPENING = /^(?:الم|المص|الر|المر|كهيعص|طه|طسم|طس|يس|ص|حم|عسق|ق|ن)$/

interface Letter { c: string; marks: string; start: number; end: number; word: number }

function lettersOf(text: string): Letter[] {
  const out: Letter[] = []
  let word = 0
  for (let i = 0; i < text.length; i++) {
    if (text[i] === ' ') { word++; continue }
    if (!LETTER.test(text[i])) continue
    let end = i + 1
    while (end < text.length && MARK.test(text[end])) end++
    out.push({ c: text[i], marks: text.slice(i + 1, end), start: i, end, word })
    i = end - 1
  }
  return out
}

/** A letter that prolongs the vowel before it, or carries a small alif or ya that does. */
function prolongs(l: Letter, before: Letter | undefined): boolean {
  if (l.marks.includes(DAGGER_ALIF) || l.marks.includes(SMALL_YA)) return true
  if (VOWEL.test(l.marks) || l.marks.includes(SHADDAH) || l.marks.includes(UNREAD)) return false
  if (l.c === 'ا') return true
  if ('ويۥۦ'.includes(l.c)) {
    if (l.marks.includes(SUKOON)) return !!before?.marks.includes(FATHA)
    return !!before?.marks.includes('وۥ'.includes(l.c) ? DAMMA : KASRA)
  }
  return false
}

/**
 * The letters of a verse that a tajweed rule changes, read as Hafs reads by the way of ash-Shatibiyyah,
 * joining the words of the verse and stopping at its end. The rules follow the signs of the Madinah mushaf.
 */
export function colourVerse(text: string): Span[] {
  const letters = lettersOf(text)
  const words = new Map<number, string>()
  for (const l of letters) words.set(l.word, (words.get(l.word) ?? '') + l.c)
  const spans = new Map<Letter, Colour>()
  const paint = (l: Letter, colour: Colour) => {
    const has = spans.get(l)
    if (!has || COLOURS.indexOf(colour) < COLOURS.indexOf(has)) spans.set(l, colour)
  }
  const lastWord = letters.at(-1)?.word

  letters.forEach((l, i) => {
    const before = letters[i - 1]
    const { c, marks } = l
    if (l.word < 3 && OPENING.test(words.get(l.word)!) && marks.includes(MADDAH)) { paint(l, 'madd6'); return }

    // The seat of a tanween (alif or ya) is not the letter that follows it.
    let next = letters[i + 1]
    if (next && (/[\u064B\u08F0]/.test(marks) || (marks.includes(FATHA) && SMALL_MEEM.test(marks))) && /[اى]/.test(next.c) && next.word === l.word) next = letters[i + 2]
    const joined = next && next.word === l.word
    const bare = !VOWEL.test(marks) && !marks.includes(SHADDAH) && !marks.includes(SUKOON) && !marks.includes(UNREAD) && !SMALL_MEEM.test(marks)

    if (marks.includes(MADDAH) && !HAMZA.test(c)) {
      const doubled = joined && (next.marks.includes(SHADDAH) || next.marks.includes(SUKOON) || (next.c === 'ل' && before?.c === 'ء' && !VOWEL.test(next.marks)))
      // At the end of the verse, a madd that waits for the hamzah of the next word goes back to two counts.
      if (doubled) paint(l, 'madd6')
      else if (letters.slice(i + 1).some((x) => !x.marks.includes(UNREAD))) { paint(l, 'madd45'); if ('ۥۦ'.includes(c) && before) paint(before, 'madd45') }
    }

    if (marks.includes(SMALL_NOON)) paint(l, 'ghunnah')
    // A shaddah on the first letter of a verse belongs to joining it with the verse before.
    if (i > 0 && 'نم'.includes(c) && marks.includes(SHADDAH)) paint(l, 'ghunnah')
    if (next && SMALL_MEEM.test(marks) && next.c === 'ب') paint(l, 'ghunnah')
    if (next && ((c === 'ن' && bare) || OPEN_TANWEEN.test(marks)) && next.c !== 'ٱ') {
      if ('لر'.includes(next.c)) { if (c === 'ن' && bare) paint(l, 'silent') }
      else {
        paint(l, 'ghunnah')
        if ('يومن'.includes(next.c) && !joined) paint(next, 'ghunnah')
      }
    }
    if (c === 'م' && bare && next && 'مب'.includes(next.c)) paint(l, 'ghunnah')

    if ('قطبجد'.includes(c) && marks.includes(SUKOON)) paint(l, 'qalqalah')

    if (marks.includes(UNREAD) || (marks.includes(READ_ON_STOP) && next)) paint(l, 'silent')
    if (c === 'ٱ' && i > 0) paint(l, 'silent')
    // Merged into the doubled letter after it. The name of Allah keeps both lams.
    if (bare && next?.marks.includes(SHADDAH) && 'تثدذطقكلبه'.includes(c)
      && !(c === 'ل' && next.c === 'ل' && letters[i + 2]?.c === 'ه' && letters[i + 2].word === l.word)) paint(l, 'silent')
  })

  // The verse ends with a stop: its last letter loses its vowel.
  let n = letters.length - 1
  if (n > 0 && 'ۥۦ'.includes(letters[n].c)) n--
  const end = letters[n], prior = letters[n - 1]
  if (end && prior?.word === lastWord && !OPENING.test(words.get(lastWord)!) && !'اىويۥۦ'.includes(end.c)) {
    if (prolongs(prior, letters[n - 2]) && !prior.marks.includes(MADDAH)) paint(prior, 'madd246')
  }
  if (end && 'قطبجد'.includes(end.c) && !OPENING.test(words.get(end.word)!)) paint(end, 'qalqalah')

  const out: Span[] = []
  for (const l of letters) {
    const colour = spans.get(l)
    if (!colour) continue
    const last = out.at(-1)
    if (last && last[1] === l.start && last[2] === colour) last[1] = l.end
    else out.push([l.start, l.end, colour])
  }
  return out
}
