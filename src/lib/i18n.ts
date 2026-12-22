import { useStore } from './store'

export type Lang = 'en' | 'fr' | 'ar'

// Each entry: [English, French, Arabic]. {x} is replaced by a parameter. {x:few|many} adds the
// Arabic noun form that goes with the number: few for 3 to 10, many otherwise.
const T = {
  today: ['Today', "Aujourd'hui", 'اليوم'],
  quran: ['Quran', 'Coran', 'القرآن'],
  progress: ['Progress', 'Progrès', 'التقدم'],
  settings: ['Settings', 'Réglages', 'الإعدادات'],
  loading: ['Opening the Quran…', 'Ouverture du Coran…', 'جارٍ فتح المصحف…'],
  loadError: ['The Quran text could not be loaded. Check that the app is still running, then reload.', "Le texte du Coran n'a pas pu être chargé. Vérifiez que l'application tourne toujours, puis rechargez.", 'تعذر تحميل نص القرآن. تأكد من أن التطبيق يعمل ثم أعد التحميل.'],
  reload: ['Reload', 'Recharger', 'إعادة التحميل'],
  // plan
  planTitle: ['Set up your memorization', 'Préparez votre mémorisation', 'أعدّ خطة حفظك'],
  planIntro: ['Choose where to begin and how much to learn each day. You can change both later without losing progress.', 'Choisissez par où commencer et combien apprendre chaque jour. Vous pourrez changer sans perdre vos progrès.', 'اختر من أين تبدأ ومقدار حفظك اليومي. يمكنك تغييرهما لاحقًا دون أن تفقد تقدمك.'],
  begin: ['Begin with', 'Commencer par', 'ابدأ من'],
  orderShort: ['Short surahs', 'Les sourates courtes', 'قصار السور'],
  orderShortSub: ['Al-Fatihah, then An-Nas back to Al-Baqarah', 'Al-Fatihah, puis An-Nas en remontant à Al-Baqarah', 'الفاتحة ثم من الناس إلى البقرة'],
  orderForward: ['Al-Baqarah', 'Al-Baqarah', 'البقرة'],
  orderForwardSub: ['Mushaf order, from first page to last', 'Ordre du mushaf, de la première à la dernière page', 'ترتيب المصحف من أوله إلى آخره'],
  daily: ['New each day', 'Nouveau chaque jour', 'الحفظ الجديد يوميًا'],
  pages_025: ['¼ page', '¼ page', 'ربع صفحة'],
  pages_05: ['½ page', '½ page', 'نصف صفحة'],
  pages_1: ['1 page', '1 page', 'صفحة'],
  pages_2: ['2 pages', '2 pages', 'صفحتان'],
  finishBy: ['At this pace you finish the Quran around {date}.', 'À ce rythme, vous terminez le Coran vers {date}.', 'بهذا المعدل تختم الحفظ قرابة {date}.'],
  startPlan: ['Start', 'Commencer', 'ابدأ'],
  alreadyKnow: ['Already know some surahs? Mark them in Progress.', 'Vous connaissez déjà des sourates ? Indiquez-les dans Progrès.', 'تحفظ سورًا من قبل؟ علّمها في صفحة التقدم.'],
  // today
  newLesson: ['New lesson', 'Nouvelle leçon', 'الحفظ الجديد'],
  learnThis: ['Learn', 'Apprendre', 'احفظ'],
  lessonDone: ["Today's new lesson is done.", 'La nouvelle leçon du jour est terminée.', 'أتممت الحفظ الجديد لهذا اليوم.'],
  learnMore: ['Learn more today', "Apprendre encore aujourd'hui", 'احفظ المزيد اليوم'],
  allDone: ['You have memorized the whole Quran. Keep it with daily revision.', 'Vous avez mémorisé tout le Coran. Gardez-le par la révision quotidienne.', 'أتممت حفظ القرآن كاملًا. ثبّته بالمراجعة اليومية.'],
  revision: ['Revision', 'Révision', 'المراجعة'],
  revisionNone: ['Nothing to revise today.', "Rien à réviser aujourd'hui.", 'لا مراجعة اليوم.'],
  revisionNext: ['Next revision: {date}.', 'Prochaine révision : {date}.', 'المراجعة القادمة: {date}.'],
  revise: ['Revise', 'Réviser', 'راجع'],
  revisionFirst: ['Revise before learning something new, so older passages stay firm.', "Révisez avant d'apprendre du nouveau, pour que les anciens passages restent solides.", 'راجع قبل الحفظ الجديد ليثبت ما حفظت.'],
  continueReading: ['Continue reading', 'Reprendre la lecture', 'تابع القراءة'],
  streakDays: ['{n} days in a row', "{n} jours d'affilée", '{n:أيام متتالية|يومًا متتاليًا}'],
  streakOne: ['1 day in a row', "1 jour d'affilée", 'يوم واحد'],
  pagesOf: ['{n} of 604 pages memorized', '{n} pages mémorisées sur 604', 'حفظت {n} من 604 صفحة'],
  // index
  surahs: ['Surahs', 'Sourates', 'السور'],
  juz: ['Juz', 'Juz', 'الجزء'],
  bookmarks: ['Bookmarks', 'Signets', 'العلامات'],
  search: ['Search a surah, a verse (2:255) or words', 'Chercher une sourate, un verset (2:255) ou des mots', 'ابحث عن سورة أو آية (2:255) أو كلمات'],
  results: ['{n} verses', '{n} versets', '{n:آيات|آية}'],
  resultsCap: ['{n} verses, first {m} shown', '{n} versets, {m} premiers affichés', '{n} آية، يظهر أول {m}'],
  noResults: ['No verse matches. Try fewer words, or search in Arabic, English or French.', 'Aucun verset trouvé. Essayez moins de mots, en arabe, en anglais ou en français.', 'لا توجد آية مطابقة. جرّب كلمات أقل بالعربية أو الإنجليزية أو الفرنسية.'],
  noBookmarks: ['No bookmarks yet. Use the bookmark button beside any verse.', "Pas encore de signet. Utilisez le bouton signet à côté d'un verset.", 'لا علامات بعد. استخدم زر العلامة بجانب أي آية.'],
  verses: ['{n} verses', '{n} versets', '{n:آيات|آية}'],
  meccan: ['Meccan', 'Mecquoise', 'مكية'],
  medinan: ['Medinan', 'Médinoise', 'مدنية'],
  // reader
  byVerse: ['Verse by verse', 'Verset par verset', 'آية آية'],
  byPage: ['Mushaf page', 'Page du mushaf', 'صفحة المصحف'],
  english: ['English', 'Anglais', 'الإنجليزية'],
  french: ['French', 'Français', 'الفرنسية'],
  page: ['Page {n}', 'Page {n}', 'صفحة {n}'],
  juzN: ['Juz {n}', 'Juz {n}', 'الجزء {n}'],
  prevSurah: ['Previous surah', 'Sourate précédente', 'السورة السابقة'],
  nextSurah: ['Next surah', 'Sourate suivante', 'السورة التالية'],
  prevPage: ['Previous page', 'Page précédente', 'الصفحة السابقة'],
  nextPage: ['Next page', 'Page suivante', 'الصفحة التالية'],
  playSurah: ['Play surah', 'Écouter la sourate', 'استمع للسورة'],
  playPage: ['Play page', 'Écouter la page', 'استمع للصفحة'],
  playFrom: ['Play from this verse', 'Écouter depuis ce verset', 'استمع من هذه الآية'],
  addBookmark: ['Bookmark', 'Ajouter un signet', 'أضف علامة'],
  removeBookmark: ['Remove bookmark', 'Retirer le signet', 'أزل العلامة'],
  goTo: ['Go to page', 'Aller à la page', 'اذهب إلى صفحة'],
  sajda: ['Prostration verse', 'Verset de prosternation', 'آية سجدة'],
  tapToHear: ['Select a verse to hear the recitation from there.', "Sélectionnez un verset pour écouter la récitation à partir de là.", 'اختر آية للاستماع من موضعها.'],
  // player
  play: ['Play', 'Lecture', 'تشغيل'],
  pause: ['Pause', 'Pause', 'إيقاف مؤقت'],
  stop: ['Stop', 'Arrêter', 'إيقاف'],
  prevVerse: ['Previous verse', 'Verset précédent', 'الآية السابقة'],
  nextVerse: ['Next verse', 'Verset suivant', 'الآية التالية'],
  loopRange: ['Loop this passage', 'Répéter ce passage', 'كرر المقطع'],
  repeatVerse: ['Each verse', 'Chaque verset', 'كل آية'],
  speed: ['Speed', 'Vitesse', 'السرعة'],
  echo: ['Pause for me to repeat', 'Pause pour que je répète', 'توقف لأردد بعده'],
  yourTurn: ['Your turn, recite it back', 'À vous, récitez', 'دورك، ردّد الآية'],
  audioError: ['The recitation could not be loaded. Check your internet connection, then press play.', "La récitation n'a pas pu être chargée. Vérifiez votre connexion, puis relancez la lecture.", 'تعذر تحميل التلاوة. تحقق من اتصالك بالإنترنت ثم اضغط تشغيل.'],
  times: ['{n}×', '{n}×', '{n}×'],
  // study
  stepListen: ['Listen', 'Écouter', 'استمع'],
  stepHelp: ['Recite with help', 'Réciter avec aide', 'سمّع بمساعدة'],
  stepMemory: ['From memory', 'De mémoire', 'غيبًا'],
  listenHint: ['Follow the reciter word by word. Repeat aloud until your reading matches.', "Suivez le récitateur mot à mot. Répétez à voix haute jusqu'à lire comme lui.", 'تابع القارئ كلمة كلمة، وردّد بصوت مسموع حتى توافق قراءته.'],
  helpHint: ['Half of the words are hidden. Recite, then select a verse to uncover its next word.', 'La moitié des mots est cachée. Récitez, puis sélectionnez un verset pour découvrir le mot suivant.', 'نصف الكلمات مخفية. سمّع، ثم اختر آية لكشف كلمتها التالية.'],
  memoryHint: ['Recite everything. Uncover a word only when you are stuck.', 'Récitez tout. Ne découvrez un mot que si vous bloquez.', 'سمّع المقطع كاملًا، ولا تكشف كلمة إلا إذا توقفت.'],
  next: ['Next', 'Suivant', 'التالي'],
  back: ['Back', 'Retour', 'رجوع'],
  memorized: ['I know it by heart', 'Je le sais par cœur', 'حفظته'],
  revealWord: ['Reveal next word', 'Révéler le mot suivant', 'اكشف الكلمة التالية'],
  revealAll: ['Show all', 'Tout afficher', 'أظهر الكل'],
  hideAgain: ['Hide again', 'Cacher à nouveau', 'أخفِ من جديد'],
  spaceKey: ['Space bar also works', "La barre d'espace marche aussi", 'يمكنك استخدام مفتاح المسافة'],
  meaning: ['Meaning', 'Sens', 'المعنى'],
  comesAfter: ['Comes after', 'Vient après', 'يأتي بعد'],
  howWas: ['How did you recite it?', "Comment l'avez-vous récité ?", 'كيف كان تسميعك؟'],
  gAgain: ['Forgot', 'Oublié', 'نسيت'],
  gHard: ['Hesitated', 'Hésité', 'ترددت'],
  gGood: ['Good', 'Bien', 'جيد'],
  gEasy: ['Perfect', 'Parfait', 'متقن'],
  inDay: ['tomorrow', 'demain', 'غدًا'],
  inDays: ['in {n} days', 'dans {n} jours', 'بعد {n:أيام|يومًا}'],
  record: ['Record myself', "M'enregistrer", 'سجّل تلاوتي'],
  stopRecord: ['Stop recording', "Arrêter l'enregistrement", 'أوقف التسجيل'],
  micError: ['The microphone is blocked. Allow it in your browser to record yourself.', 'Le micro est bloqué. Autorisez-le dans votre navigateur pour vous enregistrer.', 'الميكروفون محجوب. اسمح به في المتصفح لتسجيل تلاوتك.'],
  recordNote: ['Your recording stays on this page and is never sent anywhere.', "L'enregistrement reste sur cette page et n'est jamais envoyé.", 'يبقى التسجيل في هذه الصفحة ولا يُرسل إلى أي مكان.'],
  hearReciter: ['Hear the reciter', 'Écouter le récitateur', 'استمع للقارئ'],
  // progress
  mapTitle: ['Your mushaf', 'Votre mushaf', 'مصحفك'],
  mapNote: ['One square per page, one row per juz.', 'Un carré par page, une ligne par juz.', 'كل مربع صفحة، وكل سطر جزء.'],
  lNone: ['Not started', 'Pas commencé', 'لم يبدأ'],
  lPart: ['Partly memorized', 'En partie mémorisé', 'محفوظ جزئيًا'],
  lDone: ['Memorized', 'Mémorisé', 'محفوظ'],
  lDue: ['Due for revision', 'À réviser', 'مستحق المراجعة'],
  knowIt: ['I know this', 'Je la connais', 'أحفظها'],
  unlearn: ['Remove', 'Retirer', 'إزالة'],
  statPages: ['pages memorized', 'pages mémorisées', 'صفحة محفوظة'],
  statSurahs: ['surahs complete', 'sourates complètes', 'سورة مكتملة'],
  statStreak: ['days in a row', "jours d'affilée", 'أيام متتالية'],
  undo: ['Undo', 'Annuler', 'تراجع'],
  marked: ['{s} marked as memorized. Revisions are spread over two weeks.', '{s} marquée comme mémorisée. Les révisions sont réparties sur deux semaines.', 'عُلّمت {s} محفوظة، ووُزعت مراجعتها على أسبوعين.'],
  removed: ['{s} removed from your memorization.', '{s} retirée de votre mémorisation.', 'أزيلت {s} من محفوظاتك.'],
  // settings
  language: ['App language', "Langue de l'application", 'لغة التطبيق'],
  theme: ['Appearance', 'Apparence', 'المظهر'],
  tAuto: ['Same as device', "Comme l'appareil", 'حسب الجهاز'],
  tLight: ['Light', 'Clair', 'فاتح'],
  tDark: ['Dark', 'Sombre', 'داكن'],
  reciter: ['Reciter', 'Récitateur', 'القارئ'],
  reciterNote: ["All recite Hafs from Asim. The teaching recitation is slow and clear, which suits learning.", "Tous récitent Hafs d'après Asim. La récitation d'enseignement est lente et claire, idéale pour apprendre.", 'جميعهم برواية حفص عن عاصم. والمصحف المعلّم بطيء وواضح ومناسب للتعلم.'],
  teaching: ['teaching', 'enseignement', 'المصحف المعلّم'],
  murattal: ['murattal', 'murattal', 'مرتل'],
  arabicText: ['Arabic text', 'Texte arabe', 'النص العربي'],
  fontAmiri: ['Mushaf style', 'Style mushaf', 'خط المصحف'],
  fontScheh: ['Larger letters', 'Lettres plus grandes', 'حروف أوضح'],
  textSize: ['Size', 'Taille', 'الحجم'],
  translations: ['Translations', 'Traductions', 'الترجمات'],
  plan: ['Memorization plan', 'Plan de mémorisation', 'خطة الحفظ'],
  backup: ['Backup', 'Sauvegarde', 'نسخة احتياطية'],
  backupNote: ['Your progress is saved in this browser only. Download a copy to keep it safe or move it to another device.', "Vos progrès sont enregistrés dans ce navigateur uniquement. Téléchargez une copie pour les protéger ou changer d'appareil.", 'يُحفظ تقدمك في هذا المتصفح فقط. نزّل نسخة لحمايته أو لنقله إلى جهاز آخر.'],
  download: ['Download backup', 'Télécharger la sauvegarde', 'نزّل نسخة'],
  restore: ['Restore backup', 'Restaurer une sauvegarde', 'استعد نسخة'],
  restored: ['Backup restored.', 'Sauvegarde restaurée.', 'تمت الاستعادة.'],
  restoreError: ['This file is not a backup from this app.', "Ce fichier n'est pas une sauvegarde de cette application.", 'هذا الملف ليس نسخة احتياطية من هذا التطبيق.'],
  sources: ['Sources', 'Sources', 'المصادر'],
  sourcesText: [
    "Arabic: Uthmani text, Hafs from Asim, from The Noble Qur'an Encyclopedia (quranenc.com). English: Saheeh International. French: Muhammad Hamidullah. Both translations via Tanzil (tanzil.net). Recitations: EveryAyah (everyayah.com). Word timings: quran-align by Collin Fair, CC BY 4.0. A translation conveys the meaning and does not replace the Arabic.",
    "Arabe : texte uthmani, Hafs d'après Asim, de The Noble Qur'an Encyclopedia (quranenc.com). Anglais : Saheeh International. Français : Muhammad Hamidullah. Les deux traductions via Tanzil (tanzil.net). Récitations : EveryAyah (everyayah.com). Minutage des mots : quran-align de Collin Fair, CC BY 4.0. Une traduction rend le sens et ne remplace pas l'arabe.",
    'النص العربي: الرسم العثماني برواية حفص عن عاصم من موسوعة القرآن الكريم (quranenc.com). الإنجليزية: صحيح إنترناشونال. الفرنسية: محمد حميد الله. الترجمتان عبر تنزيل (tanzil.net). التلاوات: EveryAyah (everyayah.com). توقيت الكلمات: quran-align لكولن فير، CC BY 4.0. الترجمة لمعاني القرآن ولا تغني عن النص العربي.',
  ],
} satisfies Record<string, [string, string, string]>

export type Key = keyof typeof T
const COLUMN: Record<Lang, number> = { en: 0, fr: 1, ar: 2 }

export function translate(lang: Lang, key: Key, params: Record<string, string | number> = {}) {
  return T[key][COLUMN[lang]]
    .replace(/\{(\w+):([^|}]+)\|([^}]+)\}/g, (_, k, few, many) => `${params[k]} ${+params[k] >= 3 && +params[k] <= 10 ? few : many}`)
    .replace(/\{(\w+)\}/g, (_, k) => String(params[k] ?? ''))
}
const LOCALE: Record<Lang, string> = { en: 'en-GB', fr: 'fr-FR', ar: 'ar-u-nu-latn-ca-gregory' }
export const formatDay = (lang: Lang, day: string, opts: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }) => {
  const [y, m, d] = day.split('-').map(Number)
  return new Intl.DateTimeFormat(LOCALE[lang], opts).format(new Date(y, m - 1, d))
}

export function useT() {
  const { lang } = useStore()
  return { lang, t: (key: Key, params?: Record<string, string | number>) => translate(lang, key, params) }
}
