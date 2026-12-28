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

## Android app

`android/` wraps the site in an Android app with [Capacitor](https://capacitorjs.com). The app holds its own copy of the
site, so changes reach phones only through a new APK. You need Node.js 24, JDK 21 and the Android SDK.

1. Put the signing key (`hifz.jks` and `keystore.properties`) in `android/`. Never commit it. Without the same key, a
   new APK cannot update the installed app.
2. Raise `versionCode` in `android/app/build.gradle`.
3. Run `npm run build`, `npx cap sync android`, then `./gradlew assembleRelease` in `android/`.

In the app, recitations can be downloaded (`src/lib/downloads.ts`), so they play without a connection. Progress made
offline stays on the phone and is saved to the account when the connection returns.

Google sign-in needs an Android app registered in the Firebase project, with the package name
`io.github.hikmagitz.quran` and the SHA-1 fingerprint of the signing key. No `google-services.json` is needed.

## How memorization works

1. **Lesson.** The plan picks the next unlearned verses up to your daily amount. Each lesson goes
   from listening, to reciting with half of the words hidden, to reciting from memory.
2. **Revision.** A learned passage comes back after 1, 3, 7, 14, 21 and then every 30 days.
   "Good" moves it one step on, "Perfect" two, "Hesitated" keeps it in place and "Forgot"
   restarts it at one day.
3. **Known surahs and pages.** Mark what you already know, so it enters revision instead of lessons: a surah or
   some of its pages in Dashboard, or any page under its text in mushaf page view.

Without an account, progress is kept in the browser (localStorage). Settings > Backup saves or moves it.

**Streak.** A day counts once the reader was in use for a minute, by reading or listening (`src/lib/reading.ts`), or when something
was learned or revised.

## Accounts

Signing in with Google or an email address saves progress to the account and merges it across devices.
Accounts use Firebase Authentication and Cloud Firestore, both within the free Spark plan. To connect a project:

1. In the [Firebase console](https://console.firebase.google.com), create a project and register a web app.
2. Authentication > Sign-in method: turn on Google and Email/Password. Under Settings > Authorized
   domains, add the domain that serves the app.
3. Create a Firestore database in production mode and publish the contents of `firestore.rules`.
4. Copy the web app's settings into `src/lib/firebase-config.ts`. They are not secret.

While that file holds `null`, accounts are hidden from the Dashboard. To develop against local emulators, run
`npx firebase-tools emulators:start --project demo-quran` and `VITE_FIREBASE_EMULATOR=1 npm run dev`.

## Friends

People with an account can turn on Friends, choose a name and share a code or link. The other person sends a request, and once
it is accepted both see each other's name, streak and last active day, never an email or what they memorized.

`profiles` holds what friends see, `codes` finds the person behind a code, and `friendships` has one document per pair.
`firestore.rules` enforces who can read and change each of them. Publish the rules in the Firebase console **before** a version of
the app that needs them. `src/lib/friend-data.ts` works out what is shared and `src/lib/friends.ts` keeps it up to date.

## Prayer times

The Prayer tab calculates times in the browser with [adhan](https://github.com/batoulapps/adhan-js), so it needs no
service or key. It picks the method used in the chosen country, and the page lets you choose another. The location
stays on the device and is not saved to accounts, but a downloaded backup includes it. `src/lib/prayer.ts` holds the
methods. `node scripts/build-cities.mjs` rebuilds the list of cities.

## Tajweed

`src/lib/tajweed.ts` holds the lessons in the three languages. An example names a verse, a range of words and the letters
to colour, so its text always comes from the Quran data. The tests check every example and quotation against that text.

`src/lib/tajweed-colours.ts` finds the letters to colour in a verse from the signs of the Madinah mushaf, as if the words
are joined and the reader stops at the end of the verse. Two-count madd and heavy letters are left uncoloured, so the
text stays easy to read.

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
| Cities | GeoNames (geonames.org), CC BY 4.0, via `all-the-cities` |
| Fonts | Amiri Quran, Scheherazade New, IBM Plex (SIL Open Font License) |

`scripts/build-data.mjs` builds `public/data/` from these sources. The only change to the Arabic is
that three legacy code points for open tanween are replaced by the characters Unicode now has for them.
Tanzil's translations are for non-commercial use, so check its terms before selling the app.

Mushaf page view starts and ends each page where the printed Madani mushaf does, but its line breaks
follow your screen.
