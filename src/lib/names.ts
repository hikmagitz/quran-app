import { useT } from './i18n'
import { RECITERS, type Quran, type Surah } from './quran'

/** Names in the language the app is shown in. */
export function useNames() {
  const { t, lang } = useT()
  const surah = (s: Surah) => (lang === 'ar' ? `سورة ${s.ar}` : s.tr)
  return {
    surah,
    meaning: (s: Surah) => (lang === 'ar' ? s.tr : lang === 'fr' ? s.fr : s.en),
    reciter: (id: string) => {
      const r = RECITERS.find((x) => x.id === id) ?? RECITERS[0]
      return `${lang === 'ar' ? r.ar : r.name} (${t(r.style)})`
    },
    range: (q: Quran, from: number, to: number) => {
      const s = q.surahOf(from)
      const a = q.ayahOf(from), b = q.ayahOf(to)
      return { name: surah(s), verses: a === b ? `${s.id}:${a}` : `${s.id}:${a}–${b}` }
    },
  }
}
