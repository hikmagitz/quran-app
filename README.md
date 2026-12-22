# Quran reading and memorization app

A Vite + React app to read the Quran in the Hafs recitation with English and French
translations, listen word by word, and memorize the whole Quran with a daily plan.

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer.

- **Windows:** double-click `start.bat`. The first run installs what the app needs.
- **Any system:** `npm install`, then `npm run dev`, and open the address it prints.

`npm run build` writes a static site to `dist/` that any web host can serve. `npm test` checks the
Quran data and the memorization logic.

The text, translations and fonts are part of the app. Recitations stream from everyayah.com, so
listening needs an internet connection.

## How memorization works

1. **Lesson.** The plan picks the next unlearned verses up to your daily amount. Each lesson goes
   from listening, to reciting with half of the words hidden, to reciting from memory.
2. **Revision.** A learned passage comes back after 1, 3, 7, 14, 21 and then every 30 days.
   "Good" moves it one step on, "Perfect" two, "Hesitated" keeps it in place and "Forgot"
   restarts it at one day.
3. **Known surahs.** Mark what you already know in Progress, so it enters revision instead of lessons.

Progress is kept in the browser (localStorage). Use Settings > Backup to save or move it.

## Where the content comes from

| Content | Source |
| --- | --- |
| Arabic, Uthmani, Hafs | The Noble Qur'an Encyclopedia (quranenc.com), via the `quran-json` package |
| English | Saheeh International, via tanzil.net and `quran-json` |
| French | Muhammad Hamidullah, via tanzil.net and `quran-json` |
| Pages, juz | `quran-meta`, Hafs lists (Madani mushaf, 604 pages) |
| Search spelling | `ara-quransimple` from github.com/fawazahmed0/quran-api |
| Recitations | everyayah.com |
| Word timings | github.com/cpfair/quran-align, CC BY 4.0 |
| Fonts | Amiri Quran, Scheherazade New, IBM Plex (SIL Open Font License) |

`scripts/build-data.mjs` builds `public/data/` from these sources. The only change to the Arabic is
that three legacy code points for open tanween are replaced by the characters Unicode now has for them.
Tanzil's translations are for non-commercial use, so check its terms before selling the app.

Mushaf page view starts and ends each page where the printed Madani mushaf does, but its line breaks
follow your screen.
