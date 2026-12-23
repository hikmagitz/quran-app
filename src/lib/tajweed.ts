import type { Lang } from './i18n'

/** [English, French, Arabic] */
export type Text = [string, string, string]
export const pick = (lang: Lang, text: Text) => text[lang === 'fr' ? 1 : lang === 'ar' ? 2 : 0]

export interface Example {
  surah: number
  ayah: number
  /** Words shown and played, as positions in the verse [first, last]. */
  words: [number, number]
  /** Letters to colour, without vowel marks: the first place they occur in the shown words. */
  mark: string
}
export interface Rule {
  id: string
  name: Text
  how: Text
  letters?: string
  counts?: string
  /** How the printed mushaf shows the rule. */
  sign?: Text
  note?: Text
  signs?: { sign: string; meaning: Text }[]
  examples?: Example[]
}
export interface Lesson { id: string; name: Text; about: Text; rules: Rule[] }

const ex = (ref: string, first: number, last: number, mark: string): Example => {
  const [surah, ayah] = ref.split(':').map(Number)
  return { surah, ayah, words: [first, last], mark }
}

/** The rules of Hafs 'an 'Asim by the way of ash-Shatibiyyah. */
export const LESSONS: Lesson[] = [
  {
    id: 'letters',
    name: ['Where the letters come from', "Les points d'articulation", 'مخارج الحروف'],
    about: [
      'Each letter has one place in the mouth or throat where its sound is made. To find it, put a sukoon on the letter, say a vowel before it, and notice where the sound stops.',
      "Chaque lettre a un endroit précis, dans la bouche ou la gorge, où naît son son. Pour le trouver, mettez un soukoun sur la lettre, précédez-la d'une voyelle et repérez où le son s'arrête.",
      'لكل حرف مخرج يخرج منه صوته. ولمعرفته سكّن الحرف وأدخل عليه همزة متحركة، فحيث ينقطع الصوت فهو مخرجه.',
    ],
    rules: [
      {
        id: 'jawf', letters: 'ا و ي',
        name: ['Al-Jawf, the open mouth and throat', 'Al-Jawf, la cavité de la bouche et de la gorge', 'الجوف'],
        how: ['The three long vowels: alif after a fathah, waw sakinah after a dammah, ya sakinah after a kasrah. The sound flows freely until the breath ends.', "Les trois voyelles longues : alif après une fatha, waw sakina après une damma, ya sakina après une kasra. Le son s'écoule librement avec le souffle.", 'حروف المد الثلاثة: الألف المفتوح ما قبلها، والواو الساكنة المضموم ما قبلها، والياء الساكنة المكسور ما قبلها، وتنتهي بانتهاء الهواء.'],
      },
      {
        id: 'halq',
        name: ['Al-Halq, the throat', 'Al-Halq, la gorge', 'الحلق'],
        how: ['Three places, from the deepest to the nearest to the mouth.', 'Trois endroits, du plus profond au plus proche de la bouche.', 'ثلاثة مخارج من الأبعد إلى الأقرب إلى الفم.'],
        signs: [
          { sign: 'ء هـ', meaning: ['The deepest part, next to the chest', 'La partie la plus profonde, près de la poitrine', 'أقصى الحلق مما يلي الصدر'] },
          { sign: 'ع ح', meaning: ['The middle of the throat', 'Le milieu de la gorge', 'وسط الحلق'] },
          { sign: 'غ خ', meaning: ['The nearest part to the mouth', 'La partie la plus proche de la bouche', 'أدنى الحلق إلى الفم'] },
        ],
      },
      {
        id: 'lisan',
        name: ['Al-Lisan, the tongue', 'Al-Lisan, la langue', 'اللسان'],
        how: ['Ten places, from the back of the tongue to its tip.', "Dix endroits, de l'arrière de la langue à sa pointe.", 'عشرة مخارج من أقصى اللسان إلى طرفه.'],
        signs: [
          { sign: 'ق', meaning: ['The very back of the tongue against the soft palate', "Le fond de la langue contre le palais mou", 'أقصى اللسان مع ما يحاذيه من الحنك الأعلى'] },
          { sign: 'ك', meaning: ['The back of the tongue, slightly nearer the mouth than ق', "L'arrière de la langue, un peu plus vers la bouche que ق", 'أقصى اللسان أسفل مخرج القاف قليلًا'] },
          { sign: 'ج ش ي', meaning: ['The middle of the tongue with the palate above it (ي when it is not a long vowel)', "Le milieu de la langue avec le palais au-dessus (ي quand ce n'est pas une voyelle longue)", 'وسط اللسان مع ما يحاذيه من الحنك الأعلى (الياء غير المدية)'] },
          { sign: 'ض', meaning: ['One or both sides of the tongue against the upper molars', 'Un côté de la langue, ou les deux, contre les molaires du haut', 'إحدى حافتي اللسان أو كلتاهما مع الأضراس العليا'] },
          { sign: 'ل', meaning: ['The front edges of the tongue against the gums of the upper teeth', 'Les bords avant de la langue contre les gencives des dents du haut', 'أدنى حافتي اللسان إلى منتهاهما مع لثة الأسنان العليا'] },
          { sign: 'ن', meaning: ['The tip of the tongue against the upper gum, just below the place of ل', 'La pointe de la langue contre la gencive du haut, juste sous le point de ل', 'طرف اللسان مع لثة الثنايا العليا تحت مخرج اللام قليلًا'] },
          { sign: 'ر', meaning: ['The tip of the tongue with a little of its upper surface, close to ن', 'La pointe de la langue avec un peu de son dessus, près de ن', 'طرف اللسان مع شيء من ظهره قريبًا من مخرج النون'] },
          { sign: 'ط د ت', meaning: ['The tip of the tongue at the base of the upper front teeth', 'La pointe de la langue à la base des incisives du haut', 'طرف اللسان مع أصول الثنايا العليا'] },
          { sign: 'ص س ز', meaning: ['The tip of the tongue just above the lower front teeth, leaving a narrow gap', 'La pointe de la langue juste au-dessus des incisives du bas, en laissant un petit passage', 'طرف اللسان فويق الثنايا السفلى مع انفراج يسير'] },
          { sign: 'ظ ذ ث', meaning: ['The tip of the tongue at the edges of the upper front teeth', 'La pointe de la langue au bord des incisives du haut', 'طرف اللسان مع أطراف الثنايا العليا'] },
        ],
      },
      {
        id: 'shafatan',
        name: ['Ash-Shafatan, the lips', 'Ash-Shafatan, les lèvres', 'الشفتان'],
        how: ['Two places.', 'Deux endroits.', 'مخرجان.'],
        signs: [
          { sign: 'ف', meaning: ['The inside of the lower lip with the edges of the upper front teeth', "L'intérieur de la lèvre du bas avec le bord des incisives du haut", 'بطن الشفة السفلى مع أطراف الثنايا العليا'] },
          { sign: 'ب م و', meaning: ['Both lips: closed for ب and م, rounded for و (when it is not a long vowel)', "Les deux lèvres : fermées pour ب et م, arrondies pour و (quand ce n'est pas une voyelle longue)", 'الشفتان معًا: بانطباقهما في الباء والميم، وبانضمامهما في الواو غير المدية'] },
        ],
      },
      {
        id: 'khayshum', letters: 'ن م',
        name: ['Al-Khayshum, the nose', 'Al-Khayshum, le nez', 'الخيشوم'],
        how: ['The nasal sound (ghunnah) that comes with noon and meem. Pinch your nose while saying it: the sound stops.', "Le son nasal (ghunna) qui accompagne le noun et le mim. Pincez le nez en le prononçant : le son s'arrête.", 'مخرج الغنة المصاحبة للنون والميم. فإذا أمسكت أنفك عند النطق بها انقطع صوتها.'],
      },
    ],
  },
  {
    id: 'noon',
    name: ['Noon sakinah and tanween', 'Noun sakina et tanwin', 'أحكام النون الساكنة والتنوين'],
    about: [
      'A noon without a vowel (نْ) and the "n" of tanween are read in one of four ways. The letter that comes next decides which.',
      'Le noun sans voyelle (نْ) et le « n » du tanwin se lisent de quatre façons. C\'est la lettre suivante qui décide.',
      'للنون الساكنة والتنوين أربعة أحكام بحسب الحرف الذي بعدهما.',
    ],
    rules: [
      {
        id: 'izhar', letters: 'ء هـ ع ح غ خ',
        name: ['Izhar: say it clearly', 'Izhar : prononcer clairement', 'الإظهار الحلقي'],
        how: ['Before the six throat letters, pronounce the noon clearly from its own place, without holding it in the nose.', 'Devant les six lettres de la gorge, prononcez le noun clairement, sans prolonger la nasalisation.', 'إذا جاء بعدهما أحد حروف الحلق الستة أُخرجت النون من مخرجها واضحة من غير غنة زائدة.'],
        sign: ['The noon carries a small sukoon, or the two tanween marks are stacked evenly.', 'Le noun porte un petit soukoun, ou les deux signes du tanwin sont superposés.', 'ترسم على النون علامة السكون، ويكون التنوين متراكبًا.'],
        examples: [ex('1:7', 2, 2, 'نع'), ex('106:4', 5, 6, 'نخ'), ex('112:4', 3, 4, 'واأ')],
      },
      {
        id: 'idgham-ghunnah', letters: 'ي ن م و', counts: '2',
        name: ['Idgham with ghunnah: merge, with a nasal sound', 'Idgham avec ghunna : fusionner en nasalisant', 'الإدغام بغنة'],
        how: ['Do not pronounce the noon. Go straight into the next letter and hold the nasal sound for two counts.', 'Ne prononcez pas le noun. Passez directement à la lettre suivante en tenant le son nasal deux temps.', 'تُدخل النون في الحرف الذي بعدها مع غنة بمقدار حركتين.'],
        sign: ['The noon has no mark, or the tanween marks are side by side.', "Le noun ne porte aucun signe, ou les signes du tanwin sont décalés.", 'تُعرّى النون من السكون، ويكون التنوين متتابعًا.'],
        note: ['Only between two words. In دنيا, بنيان, قنوان and صنوان the noon stays clear. It also stays clear when يسٓ (36:1) and نٓ (68:1) are joined to the next verse.', "Seulement entre deux mots. Dans دنيا, بنيان, قنوان et صنوان, le noun reste clair. Il reste clair aussi quand on enchaîne يسٓ (36:1) et نٓ (68:1) avec le verset suivant.", 'لا يكون إلا في كلمتين، فتُظهر النون في: دنيا وبنيان وقنوان وصنوان. وتُظهر كذلك عند وصل ﴿يسٓ﴾ و﴿نٓ﴾ بما بعدهما.'],
        examples: [ex('111:5', 3, 4, 'نم'), ex('99:7', 4, 5, 'راي'), ex('105:4', 1, 2, 'ةم')],
      },
      {
        id: 'idgham-no-ghunnah', letters: 'ل ر',
        name: ['Idgham without ghunnah: merge completely', 'Idgham sans ghunna : fusion complète', 'الإدغام بغير غنة'],
        how: ['The noon disappears into the lam or ra, which is doubled. There is no nasal sound.', 'Le noun disparaît dans le lam ou le ra, qui est doublé. Il n\'y a pas de son nasal.', 'تُدغم النون في اللام أو الراء إدغامًا كاملًا من غير غنة، فيصير الحرف مشددًا.'],
        sign: ['The noon has no mark and the next letter carries a shaddah.', 'Le noun ne porte aucun signe et la lettre suivante porte une chadda.', 'تُعرّى النون من السكون ويُشدّد الحرف التالي.'],
        note: ['Not in مَنۡۜ رَاقࣲ (75:27), where Hafs makes a short pause.', 'Sauf dans مَنۡۜ رَاقࣲ (75:27), où Hafs marque une courte pause.', 'ويُستثنى ﴿مَنۡۜ رَاقࣲ﴾ لأجل السكت.'],
        examples: [ex('2:5', 3, 4, 'نر'), ex('112:4', 1, 2, 'نل'), ex('101:7', 2, 3, 'ةر')],
      },
      {
        id: 'iqlab', letters: 'ب', counts: '2',
        name: ['Iqlab: change it to meem', 'Iqlab : changer en mim', 'الإقلاب'],
        how: ['Before ba, turn the noon into a light meem and hold the nasal sound for two counts.', 'Devant le ba, transformez le noun en un mim léger et tenez le son nasal deux temps.', 'تُقلب النون ميمًا مخفاة قبل الباء مع غنة بمقدار حركتين.'],
        sign: ['A small meem is written over the noon, or in place of the second tanween mark.', 'Un petit mim est écrit sur le noun, ou à la place du second signe du tanwin.', 'تُرسم ميم صغيرة فوق النون أو بدل الحركة الثانية من التنوين.'],
        examples: [ex('104:4', 1, 1, 'نب'), ex('2:27', 4, 5, 'نب'), ex('96:15', 4, 5, 'عاب')],
      },
      {
        id: 'ikhfa', letters: 'ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك', counts: '2',
        name: ['Ikhfa: hide it', 'Ikhfa : dissimuler', 'الإخفاء الحقيقي'],
        how: ['Before the other fifteen letters, the noon is between clear and merged. Keep the tongue off the noon position, get ready for the next letter, and hold the nasal sound for two counts.', "Devant les quinze autres lettres, le noun est entre clair et fusionné. La langue ne touche pas le point du noun : préparez la lettre suivante et tenez le son nasal deux temps.", 'حالة بين الإظهار والإدغام عند الحروف الخمسة عشر الباقية، مع بقاء الغنة بمقدار حركتين دون إلصاق اللسان بمخرج النون.'],
        sign: ['The noon has no mark, or the tanween is side by side, and the next letter has no shaddah.', 'Le noun ne porte aucun signe, ou le tanwin est décalé, et la lettre suivante n\'a pas de chadda.', 'تُعرّى النون من السكون أو يتتابع التنوين، من غير تشديد الحرف التالي.'],
        note: ['The nasal sound is heavy before heavy letters (ص ض ط ظ ق) and light before the others.', 'Le son nasal est emphatique devant les lettres emphatiques (ص ض ط ظ ق) et léger devant les autres.', 'تتبع الغنة ما بعدها تفخيمًا وترقيقًا، فتُفخم قبل ص ض ط ظ ق.'],
        examples: [ex('97:1', 1, 1, 'نز'), ex('113:2', 0, 1, 'نش'), ex('105:4', 2, 3, 'نس')],
      },
    ],
  },
  {
    id: 'meem',
    name: ['Meem sakinah and ghunnah', 'Mim sakina et ghunna', 'أحكام الميم الساكنة والغنة'],
    about: [
      'A meem without a vowel (مْ) has three rules. This lesson also covers the nasal sound of a doubled noon or meem.',
      'Le mim sans voyelle (مْ) a trois règles. Cette leçon couvre aussi le son nasal du noun et du mim doublés.',
      'للميم الساكنة ثلاثة أحكام، ويُضاف إليها هنا حكم النون والميم المشددتين.',
    ],
    rules: [
      {
        id: 'ikhfa-shafawi', letters: 'ب', counts: '2',
        name: ['Ikhfa shafawi: hide it at the lips', 'Ikhfa chafawi : dissimuler aux lèvres', 'الإخفاء الشفوي'],
        how: ['Before ba, close the lips lightly on the meem and hold the nasal sound for two counts.', 'Devant le ba, posez les lèvres légèrement sur le mim et tenez le son nasal deux temps.', 'تُخفى الميم عند الباء مع غنة بمقدار حركتين من غير ضغط على الشفتين.'],
        sign: ['The meem has no mark.', 'Le mim ne porte aucun signe.', 'تُعرّى الميم من السكون.'],
        examples: [ex('105:4', 0, 1, 'مب'), ex('100:11', 1, 2, 'مب')],
      },
      {
        id: 'idgham-shafawi', letters: 'م', counts: '2',
        name: ['Idgham shafawi: merge two meems', 'Idgham chafawi : fusionner deux mims', 'الإدغام الشفوي'],
        how: ['Before another meem, the two become one doubled meem held for two counts in the nose.', 'Devant un autre mim, les deux deviennent un seul mim doublé, tenu deux temps dans le nez.', 'تُدغم الميم الساكنة في ميم بعدها فتصيران ميمًا مشددة مع غنة بمقدار حركتين.'],
        sign: ['The first meem has no mark and the second carries a shaddah.', 'Le premier mim ne porte aucun signe et le second porte une chadda.', 'تُعرّى الميم الأولى وتُشدّد الثانية.'],
        examples: [ex('106:4', 1, 2, 'مم'), ex('104:8', 1, 2, 'مم')],
      },
      {
        id: 'izhar-shafawi',
        name: ['Izhar shafawi: say it clearly', 'Izhar chafawi : prononcer clairement', 'الإظهار الشفوي'],
        how: ['Before every other letter, say the meem clearly with closed lips and do not hold it.', 'Devant toutes les autres lettres, prononcez le mim clairement, lèvres fermées, sans le tenir.', 'تُظهر الميم واضحة من غير غنة زائدة قبل سائر الحروف.'],
        sign: ['The meem carries a small sukoon.', 'Le mim porte un petit soukoun.', 'ترسم على الميم علامة السكون.'],
        note: ['Take extra care before و and ف, because they are also made at the lips and the meem is easily hidden.', "Faites attention devant و et ف : elles se forment aussi aux lèvres, et le mim se dissimule facilement.", 'ويُحذر من إخفائها عند الواو والفاء لقرب المخرج.'],
        examples: [ex('105:1', 0, 1, 'مت'), ex('109:6', 0, 1, 'مد'), ex('1:7', 6, 7, 'مو')],
      },
      {
        id: 'ghunnah', letters: 'نّ مّ', counts: '2',
        name: ['Ghunnah: doubled noon or meem', 'Ghunna : noun ou mim doublé', 'النون والميم المشددتان'],
        how: ['Whenever noon or meem carries a shaddah, hold the nasal sound for two counts.', 'Chaque fois que le noun ou le mim porte une chadda, tenez le son nasal deux temps.', 'تجب الغنة بمقدار حركتين في كل نون أو ميم مشددة.'],
        examples: [ex('114:6', 1, 1, 'ن'), ex('78:1', 0, 0, 'م'), ex('108:1', 0, 0, 'ن')],
      },
    ],
  },
  {
    id: 'qalqalah',
    name: ['Qalqalah, the echo', "Qalqala, l'écho", 'القلقلة'],
    about: [
      'Five letters bounce when they have no vowel: ق ط ب ج د, collected in قُطْبُ جَدٍّ. Release the letter with a small echo, but do not add a vowel to it.',
      "Cinq lettres rebondissent quand elles n'ont pas de voyelle : ق ط ب ج د, réunies dans قُطْبُ جَدٍّ. Relâchez la lettre avec un petit écho, sans lui ajouter de voyelle.",
      'هي اضطراب الصوت عند النطق بالحرف الساكن حتى تُسمع له نبرة، وحروفها خمسة مجموعة في «قُطْبُ جَدٍّ»، من غير أن تتحول إلى حركة.',
    ],
    rules: [
      {
        id: 'qalqalah-minor', letters: 'ق ط ب ج د',
        name: ['Minor: you read on', 'Mineure : on continue la lecture', 'القلقلة الصغرى'],
        how: ['The letter has a sukoon in the middle of a word, or at its end when you do not stop. The echo is light.', "La lettre porte un soukoun au milieu du mot, ou à la fin sans que l'on s'arrête. L'écho est léger.", 'إذا كان الحرف ساكنًا في وسط الكلمة، أو في آخرها حال الوصل.'],
        examples: [ex('95:4', 1, 1, 'ق'), ex('2:27', 7, 7, 'ق'), ex('112:3', 1, 2, 'د')],
      },
      {
        id: 'qalqalah-major', letters: 'ق ط ب ج د',
        name: ['Major: you stop on it', "Majeure : on s'arrête dessus", 'القلقلة الكبرى'],
        how: ['You stop on a word that ends with one of the five letters. The echo is stronger.', "On s'arrête sur un mot qui finit par l'une des cinq lettres. L'écho est plus fort.", 'إذا وُقف على الحرف في آخر الكلمة، وهي أقوى من الصغرى.'],
        examples: [ex('113:1', 3, 3, 'ق'), ex('112:1', 3, 3, 'د'), ex('85:20', 3, 3, 'ط')],
      },
      {
        id: 'qalqalah-strongest', letters: 'قّ طّ بّ جّ دّ',
        name: ['Strongest: you stop on a doubled letter', "La plus forte : on s'arrête sur une lettre doublée", 'القلقلة الأكبر'],
        how: ['The final letter carries a shaddah and you stop on it. Press on the letter first, then release the echo.', "La dernière lettre porte une chadda et on s'arrête dessus. Appuyez d'abord sur la lettre, puis relâchez l'écho.", 'إذا وُقف على حرف قلقلة مشدد، فيُضغط على الحرف ثم يُقلقل.'],
        examples: [ex('111:1', 4, 4, 'ب')],
      },
    ],
  },
  {
    id: 'madd',
    name: ['Madd of two counts', 'Les prolongations de deux temps', 'المد الطبيعي وما يلحق به'],
    about: [
      'Madd is lengthening a long vowel: alif after fathah, waw after dammah, ya after kasrah. One count is about the time to open or close a finger. These are held for two.',
      "Le madd prolonge une voyelle longue : alif après fatha, waw après damma, ya après kasra. Un temps dure à peu près le geste d'ouvrir ou de fermer un doigt. Ceux-ci durent deux temps.",
      'المد إطالة الصوت بحرف من حروف المد: الألف والواو والياء. وتُقدّر الحركة بزمن قبض الإصبع أو بسطه. وهذه المدود مقدارها حركتان.',
    ],
    rules: [
      {
        id: 'madd-natural', letters: 'ا و ي', counts: '2',
        name: ['Natural madd', 'Madd naturel', 'المد الطبيعي'],
        how: ['The long vowel has no hamzah and no sukoon after it. Hold it for two counts, no more and no less.', "La voyelle longue n'est suivie ni d'un hamza ni d'un soukoun. Tenez-la deux temps, ni plus ni moins.", 'ألا يأتي بعد حرف المد همز ولا سكون، ويُمد حركتين لا يزيد ولا ينقص.'],
        sign: ['No wave sign above it. A small raised alif, waw or ya counts as a full letter.', "Pas de signe ondulé au-dessus. Un petit alif, waw ou ya suscrit compte comme une lettre entière.", 'لا توضع عليه علامة المد، والألف الصغيرة والواو والياء الصغيرتان في حكم الحرف التام.'],
        examples: [ex('110:3', 5, 5, 'ا'), ex('114:1', 1, 1, 'و'), ex('75:27', 0, 0, 'ي')],
      },
      {
        id: 'madd-badal', counts: '2',
        name: ['Madd badal: hamzah before the long vowel', 'Madd badal : le hamza précède la voyelle longue', 'مد البدل'],
        how: ['The hamzah comes before the long vowel, not after it. Hafs reads it with two counts.', 'Le hamza vient avant la voyelle longue, et non après. Hafs la lit en deux temps.', 'أن يتقدم الهمز على حرف المد، ويمده حفص حركتين.'],
        examples: [ex('98:7', 2, 2, 'ءا'), ex('106:1', 0, 0, 'إي')],
      },
      {
        id: 'madd-iwad', counts: '2',
        name: ['Madd iwad: stopping on double fathah', "Madd iwad : s'arrêter sur une double fatha", 'مد العوض'],
        how: ['When you stop on a word ending in double fathah, drop the "n" and hold an alif for two counts.', "Quand on s'arrête sur un mot terminé par une double fatha, on supprime le « n » et on tient un alif deux temps.", 'عند الوقف على التنوين المنصوب يُبدل ألفًا تُمد حركتين.'],
        note: ['Not on ta marbutah (ة). It becomes a silent ha.', 'Sauf sur le ta marbouta (ة), qui devient un ha muet.', 'ولا يكون في التاء المربوطة، فإنه يوقف عليها بالهاء الساكنة.'],
        examples: [ex('100:1', 1, 1, 'حا'), ex('100:2', 1, 1, 'حا')],
      },
      {
        id: 'silah-minor', counts: '2',
        name: ['Small silah: the pronoun ha', 'Petite sila : le ha du pronom', 'مد الصلة الصغرى'],
        how: ['The pronoun ha (his, him, it) stands between two vowelled letters, with no hamzah after it. Lengthen its vowel for two counts when you read on. When you stop, it is a plain ha.', "Le ha du pronom (son, lui) se trouve entre deux lettres voyellées, sans hamza après lui. Prolongez sa voyelle deux temps quand vous continuez. À l'arrêt, c'est un simple ha.", 'هاء الضمير الواقعة بين متحركين وليس بعدها همز، تُمد حركتين وصلًا، ويوقف عليها بالسكون.'],
        sign: ['A small waw or ya is written after the ha.', 'Un petit waw ou ya est écrit après le ha.', 'تُرسم بعد الهاء واو صغيرة أو ياء صغيرة.'],
        note: ['Hafs has two exceptions: يَرۡضَهُ لَكُمۡ (39:7) is not lengthened, and فِيهِۦ مُهَانًا (25:69) is lengthened.', "Hafs a deux exceptions : يَرۡضَهُ لَكُمۡ (39:7) n'est pas prolongé, et فِيهِۦ مُهَانًا (25:69) l'est.", 'ويُستثنى لحفص ﴿يَرۡضَهُ لَكُمۡ﴾ فلا صلة فيها، و﴿فِيهِۦ مُهَانًا﴾ ففيها الصلة.'],
        examples: [ex('92:18', 2, 3, 'ه'), ex('100:4', 1, 2, 'ه'), ex('25:69', 6, 7, 'ه')],
      },
    ],
  },
  {
    id: 'madd-long',
    name: ['Madd longer than two counts', 'Les prolongations de plus de deux temps', 'المد الفرعي'],
    about: [
      'A hamzah or a sukoon after the long vowel makes it longer. Choose one length for each kind and keep it for the whole recitation.',
      "Un hamza ou un soukoun après la voyelle longue l'allonge. Choisissez une durée pour chaque type et gardez-la pendant toute la récitation.",
      'يزيد المد على حركتين إذا جاء بعد حرف المد همز أو سكون. ويلتزم القارئ مقدارًا واحدًا لكل نوع في القراءة الواحدة.',
    ],
    rules: [
      {
        id: 'muttasil', counts: '4–5',
        name: ['Muttasil: hamzah in the same word', 'Mouttasil : hamza dans le même mot', 'المد الواجب المتصل'],
        how: ['The long vowel and the hamzah are in one word. Lengthening is obligatory: four or five counts.', 'La voyelle longue et le hamza sont dans un seul mot. La prolongation est obligatoire : quatre ou cinq temps.', 'أن يجتمع حرف المد والهمز في كلمة واحدة، ويُمد وجوبًا أربع حركات أو خمسًا.'],
        sign: ['A wave sign is written above the long vowel.', 'Un signe ondulé est écrit au-dessus de la voyelle longue.', 'توضع علامة المد فوق حرف المد.'],
        note: ['If you stop on the hamzah itself, six counts are also allowed.', "Si l'on s'arrête sur le hamza lui-même, six temps sont aussi permis.", 'وإذا كان الهمز متطرفًا ووُقف عليه جاز المد ستًا أيضًا.'],
        examples: [ex('110:1', 1, 1, 'اء'), ex('86:1', 0, 0, 'اء'), ex('98:7', 5, 5, 'لئ')],
      },
      {
        id: 'munfasil', counts: '4–5',
        name: ['Munfasil: hamzah in the next word', 'Mounfasil : hamza dans le mot suivant', 'المد الجائز المنفصل'],
        how: ['The long vowel ends one word and the hamzah begins the next. By ash-Shatibiyyah, Hafs reads four or five counts. If you stop on the first word, only two remain.', "La voyelle longue finit un mot et le hamza commence le suivant. Par la voie d'ach-Chatibiyya, Hafs lit quatre ou cinq temps. Si l'on s'arrête sur le premier mot, il n'en reste que deux.", 'أن يكون حرف المد آخر كلمة والهمز أول التالية، ويُمد لحفص من الشاطبية أربعًا أو خمسًا. وإن وُقف على الكلمة الأولى عاد طبيعيًا.'],
        note: ['Some reciters use two counts. That is Hafs by another route (Tayyibat an-Nashr), which has its own conditions.', "Certains récitateurs lisent deux temps. C'est Hafs par une autre voie (Tayyibat an-Nachr), qui a ses propres conditions.", 'وقصره حركتين هو من طريق طيبة النشر، وله أحكام تتبعه.'],
        examples: [ex('108:1', 0, 1, 'اأ'), ex('109:1', 1, 1, 'يأ'), ex('97:1', 0, 1, 'اأ')],
      },
      {
        id: 'silah-major', counts: '4–5',
        name: ['Great silah: pronoun ha before hamzah', 'Grande sila : ha du pronom devant un hamza', 'مد الصلة الكبرى'],
        how: ['The pronoun ha is followed by a hamzah. Read it like munfasil, with the same length.', 'Le ha du pronom est suivi d\'un hamza. Lisez-le comme le mounfasil, avec la même durée.', 'أن يقع بعد هاء الضمير همز، وحكمه حكم المنفصل ومقداره مقداره.'],
        examples: [ex('104:3', 2, 3, 'هأ'), ex('90:7', 3, 4, 'هأ')],
      },
      {
        id: 'arid', counts: '2, 4, 6',
        name: ['Arid lis-sukoon: made by stopping', "Arid lis-soukoun : créé par l'arrêt", 'المد العارض للسكون'],
        how: ['You stop on a word whose second-last letter is a long vowel. Two, four or six counts are all correct.', "On s'arrête sur un mot dont l'avant-dernière lettre est une voyelle longue. Deux, quatre ou six temps sont tous corrects.", 'أن يأتي بعد حرف المد حرف سكن لأجل الوقف، ويجوز فيه حركتان أو أربع أو ست.'],
        examples: [ex('1:2', 3, 3, 'ي'), ex('1:4', 2, 2, 'ي'), ex('109:1', 2, 2, 'و')],
      },
      {
        id: 'leen', letters: 'و ي', counts: '2, 4, 6',
        name: ['Leen: the soft waw and ya', 'Lin : le waw et le ya doux', 'مد اللين'],
        how: ['A waw or ya with sukoon after a fathah, just before the letter you stop on. Two, four or six counts.', "Un waw ou un ya avec soukoun après une fatha, juste avant la lettre où l'on s'arrête. Deux, quatre ou six temps.", 'الواو والياء الساكنتان المفتوح ما قبلهما إذا وُقف على ما بعدهما، ويجوز فيه حركتان أو أربع أو ست.'],
        note: ['Its length should not be more than the one you use for arid lis-sukoon.', 'Sa durée ne doit pas dépasser celle que vous donnez au arid lis-soukoun.', 'ولا يزيد مقداره على مقدار العارض للسكون.'],
        examples: [ex('106:3', 3, 3, 'ي'), ex('106:4', 6, 6, 'و')],
      },
      {
        id: 'lazim', counts: '6',
        name: ['Lazim: a permanent sukoon', 'Lazim : un soukoun permanent', 'المد اللازم الكلمي'],
        how: ['After the long vowel comes a shaddah, or a sukoon that is there whether you stop or not. Always six counts.', "Après la voyelle longue vient une chadda, ou un soukoun présent que l'on s'arrête ou non. Toujours six temps.", 'أن يأتي بعد حرف المد حرف مشدد أو ساكن سكونًا أصليًا في الكلمة نفسها، ويُمد ست حركات لزومًا.'],
        examples: [ex('1:7', 8, 8, 'ال'), ex('69:1', 0, 0, 'اق'), ex('10:91', 0, 0, 'ال')],
      },
      {
        id: 'lazim-letters', counts: '6',
        name: ['The letters that open some surahs', 'Les lettres qui ouvrent certaines sourates', 'المد اللازم الحرفي'],
        how: ['Say each letter by its name.', 'Prononcez chaque lettre par son nom.', 'تُقرأ هذه الحروف بأسمائها.'],
        signs: [
          { sign: 'ن ق ص س ل ك م', meaning: ['Six counts', 'Six temps', 'ست حركات'] },
          { sign: 'ع', meaning: ['Four or six counts. Six is preferred (19:1 and 42:2)', 'Quatre ou six temps. Six est préféré (19:1 et 42:2)', 'أربع أو ست، والست أولى (مريم والشورى)'] },
          { sign: 'ح ي ط هـ ر', meaning: ['Two counts', 'Deux temps', 'حركتان'] },
          { sign: 'ا', meaning: ['No lengthening', 'Pas de prolongation', 'لا مد فيها'] },
        ],
        examples: [ex('2:1', 0, 0, 'لم'), ex('50:1', 0, 0, 'ق'), ex('19:1', 0, 0, 'ك')],
      },
    ],
  },
  {
    id: 'heavy',
    name: ['Heavy and light letters', 'Lettres emphatiques et légères', 'التفخيم والترقيق'],
    about: [
      'Heavy letters (tafkhim) fill the mouth because the back of the tongue rises. Light letters (tarqiq) stay thin. Most letters are always one or the other, but ra and the lam of Allah change.',
      "Les lettres emphatiques (tafkhim) remplissent la bouche, car l'arrière de la langue se lève. Les lettres légères (tarqiq) restent fines. La plupart ne changent jamais, sauf le ra et le lam du nom d'Allah.",
      'التفخيم تسمين الحرف حتى يمتلئ الفم بصداه، والترقيق تنحيفه. وأكثر الحروف على حال واحدة، إلا الراء ولام لفظ الجلالة فلهما حالان.',
    ],
    rules: [
      {
        id: 'istila', letters: 'خ ص ض غ ط ق ظ',
        name: ['The seven heavy letters', 'Les sept lettres emphatiques', 'حروف الاستعلاء'],
        how: ['Always heavy, collected in خُصَّ ضَغْطٍ قِظْ. The strongest are ص ض ط ظ. An alif after a heavy letter is heavy too.', "Toujours emphatiques, réunies dans خُصَّ ضَغْطٍ قِظْ. Les plus fortes sont ص ض ط ظ. L'alif qui suit une lettre emphatique l'est aussi.", 'تُفخم دائمًا، ويجمعها «خُصَّ ضَغْطٍ قِظْ»، وأقواها حروف الإطباق: ص ض ط ظ. والألف تتبع ما قبلها.'],
        examples: [ex('1:6', 1, 1, 'ص'), ex('113:2', 3, 3, 'خ'), ex('1:7', 5, 5, 'غض')],
      },
      {
        id: 'ra-heavy', letters: 'ر',
        name: ['Heavy ra', 'Ra emphatique', 'تفخيم الراء'],
        how: ['Ra is heavy when it has a fathah or dammah, or when it has a sukoon after a fathah or dammah.', "Le ra est emphatique avec une fatha ou une damma, ou avec un soukoun après une fatha ou une damma.", 'تُفخم الراء إذا كانت مفتوحة أو مضمومة، أو ساكنة بعد فتح أو ضم.'],
        note: ['Also after a temporary kasrah, as when you start on ٱرۡجِعُوٓاْ, and when a heavy letter without kasrah follows in the same word, as in لَبِٱلۡمِرۡصَادِ.', "Aussi après une kasra passagère, comme en commençant par ٱرۡجِعُوٓاْ, et quand une lettre emphatique sans kasra suit dans le même mot, comme dans لَبِٱلۡمِرۡصَادِ.", 'وتُفخم أيضًا إذا سكنت بعد كسر عارض مثل ﴿ٱرۡجِعُوٓاْ﴾ ابتداءً، أو جاء بعدها في الكلمة حرف استعلاء غير مكسور مثل ﴿لَبِٱلۡمِرۡصَادِ﴾.'],
        examples: [ex('1:2', 2, 2, 'ر'), ex('110:1', 2, 2, 'ر'), ex('89:14', 2, 2, 'ر')],
      },
      {
        id: 'ra-light', letters: 'ر',
        name: ['Light ra', 'Ra léger', 'ترقيق الراء'],
        how: ['Ra is light when it has a kasrah, or a sukoon after an original kasrah with no heavy letter after it in the word. When you stop, it is also light after a ya with sukoon.', "Le ra est léger avec une kasra, ou avec un soukoun après une kasra d'origine sans lettre emphatique après lui dans le mot. À l'arrêt, il est léger aussi après un ya avec soukoun.", 'تُرقق الراء إذا كانت مكسورة، أو ساكنة بعد كسر أصلي وليس بعدها حرف استعلاء في الكلمة، أو ساكنة للوقف بعد ياء ساكنة.'],
        examples: [ex('113:3', 1, 1, 'ر'), ex('79:17', 2, 2, 'ر'), ex('67:1', 8, 8, 'ر')],
      },
      {
        id: 'ra-both', letters: 'ر',
        name: ['Ra that may be either', 'Ra lu des deux façons', 'ما يجوز فيه الوجهان'],
        how: ['Both readings are correct in فِرۡقࣲ (26:63). They are also correct when you stop on مِصۡرَ, ٱلۡقِطۡرِ and يَسۡرِ.', "Les deux lectures sont correctes dans فِرۡقࣲ (26:63). Elles le sont aussi quand on s'arrête sur مِصۡرَ, ٱلۡقِطۡرِ et يَسۡرِ.", 'يجوز التفخيم والترقيق في ﴿فِرۡقࣲ﴾، وعند الوقف على ﴿مِصۡرَ﴾ و﴿ٱلۡقِطۡرِ﴾ و﴿يَسۡرِ﴾.'],
        examples: [ex('26:63', 9, 10, 'ر'), ex('89:4', 2, 2, 'ر')],
      },
      {
        id: 'lam-heavy', letters: 'ل',
        name: ['Heavy lam in the name of Allah', "Lam emphatique dans le nom d'Allah", 'تفخيم لام لفظ الجلالة'],
        how: ['After a fathah or dammah, or when you begin with the name, its lam is heavy.', "Après une fatha ou une damma, ou quand on commence par le nom, son lam est emphatique.", 'تُفخم لام لفظ الجلالة بعد الفتح والضم، وعند الابتداء بها.'],
        examples: [ex('112:1', 1, 2, 'لل'), ex('110:1', 2, 3, 'لل')],
      },
      {
        id: 'lam-light', letters: 'ل',
        name: ['Light lam in the name of Allah', "Lam léger dans le nom d'Allah", 'ترقيق لام لفظ الجلالة'],
        how: ['After a kasrah, its lam is light. Every other lam in the Quran is light in Hafs.', "Après une kasra, son lam est léger. Tous les autres lams du Coran sont légers chez Hafs.", 'تُرقق بعد الكسر. وكل لام سواها في القرآن مرققة عند حفص.'],
        examples: [ex('1:1', 0, 1, 'لل'), ex('1:2', 1, 1, 'لل')],
      },
    ],
  },
  {
    id: 'lam',
    name: ['The lam of "al-"', "Le lam de l'article « al- »", 'أحكام لام التعريف'],
    about: [
      'The lam in the article ٱلۡ is either pronounced or absorbed by the next letter. Fourteen letters go each way.',
      "Le lam de l'article ٱلۡ est soit prononcé, soit absorbé par la lettre suivante. Quatorze lettres suivent chaque règle.",
      'لام «أل» تُظهر عند أربعة عشر حرفًا وتُدغم عند أربعة عشر.',
    ],
    rules: [
      {
        id: 'qamariyyah', letters: 'ء ب غ ح ج ك و خ ف ع ق ي م هـ',
        name: ['Moon letters: say the lam', 'Lettres lunaires : prononcer le lam', 'اللام القمرية'],
        how: ['Pronounce the lam clearly. The letters are collected in ابْغِ حَجَّكَ وَخَفْ عَقِيمَهُ.', 'Prononcez le lam clairement. Les lettres sont réunies dans ابْغِ حَجَّكَ وَخَفْ عَقِيمَهُ.', 'تُظهر اللام عند حروف «ابْغِ حَجَّكَ وَخَفْ عَقِيمَهُ».'],
        sign: ['The lam carries a small sukoon.', 'Le lam porte un petit soukoun.', 'ترسم على اللام علامة السكون.'],
        examples: [ex('1:2', 0, 0, 'لح'), ex('113:1', 3, 3, 'لف'), ex('106:3', 3, 3, 'لب')],
      },
      {
        id: 'shamsiyyah', letters: 'ت ث د ذ ر ز س ش ص ض ط ظ ل ن',
        name: ['Sun letters: skip the lam', 'Lettres solaires : ne pas prononcer le lam', 'اللام الشمسية'],
        how: ['Do not pronounce the lam. Double the letter after it.', 'Ne prononcez pas le lam. Doublez la lettre qui le suit.', 'تُدغم اللام في الحرف الذي بعدها فلا تُنطق، ويُشدّد ما بعدها.'],
        sign: ['The lam has no mark and the next letter carries a shaddah.', 'Le lam ne porte aucun signe et la lettre suivante porte une chadda.', 'تُعرّى اللام من السكون ويُشدّد الحرف التالي.'],
        examples: [ex('91:1', 0, 0, 'لش'), ex('1:4', 2, 2, 'لد'), ex('114:1', 3, 3, 'لن')],
      },
    ],
  },
  {
    id: 'merging',
    name: ['Merging similar letters', 'Fusion des lettres semblables', 'إدغام المتماثلين والمتجانسين والمتقاربين'],
    about: [
      'When a letter without a vowel meets one that is the same or very close, Hafs merges them in the places below.',
      "Quand une lettre sans voyelle rencontre une lettre identique ou très proche, Hafs les fusionne dans les cas ci-dessous.",
      'إذا سكن الحرف الأول وتحرك الثاني وكانا متماثلين أو متجانسين أو متقاربين أدغم حفص في المواضع الآتية.',
    ],
    rules: [
      {
        id: 'mutamathilayn',
        name: ['The same letter twice', 'Deux fois la même lettre', 'إدغام المتماثلين'],
        how: ['Read the two as one doubled letter.', 'Lisez les deux comme une seule lettre doublée.', 'يُدغم الحرف الساكن في مثله فيصيران حرفًا واحدًا مشددًا.'],
        note: ['Not when the first is a long waw or ya, as in فِي يَوۡمࣲ. Lengthen it as usual.', 'Sauf si la première est un waw ou un ya long, comme dans فِي يَوۡمࣲ. Prolongez-la normalement.', 'ولا يُدغم إذا كان الأول حرف مد مثل ﴿فِي يَوۡمࣲ﴾.'],
        examples: [ex('2:16', 6, 7, 'تت'), ex('26:63', 4, 5, 'بب')],
      },
      {
        id: 'mutajanisayn',
        name: ['Same place, different letter', 'Même point, lettre différente', 'إدغام المتجانسين'],
        how: ['The two letters share one point of articulation. Hafs merges د into ت, ت into د or ط, ذ into ظ, ث into ذ (7:176) and ب into م (11:42).', "Les deux lettres partagent le même point d'articulation. Hafs fusionne د dans ت, ت dans د ou ط, ذ dans ظ, ث dans ذ (7:176) et ب dans م (11:42).", 'حرفان اتفقا مخرجًا واختلفا صفة. ويُدغم حفص الدال في التاء، والتاء في الدال والطاء، والذال في الظاء، والثاء في الذال (الأعراف 176)، والباء في الميم (هود 42).'],
        examples: [ex('2:256', 4, 5, 'دت'), ex('4:64', 10, 11, 'ذظ'), ex('11:42', 13, 14, 'بم')],
      },
      {
        id: 'mutajanisayn-partial',
        name: ['Ta into ta, incomplete', 'Le ta emphatique dans le ta, fusion incomplète', 'إدغام الطاء في التاء'],
        how: ['Merge ط into ت, but keep the heaviness of ط before releasing the ت. There is no qalqalah.', "Fusionnez ط dans ت, mais gardez l'emphase du ط avant de relâcher le ت. Il n'y a pas de qalqala.", 'تُدغم الطاء في التاء إدغامًا ناقصًا، فتبقى صفة الإطباق وتذهب القلقلة.'],
        examples: [ex('5:28', 1, 1, 'طت')],
      },
      {
        id: 'mutaqaribayn',
        name: ['Neighbouring letters', 'Lettres voisines', 'إدغام المتقاربين'],
        how: ['Merge ل into ر, and ق into ك in نَخۡلُقكُّم (77:20).', 'Fusionnez ل dans ر, et ق dans ك dans نَخۡلُقكُّم (77:20).', 'تُدغم اللام في الراء، والقاف في الكاف في ﴿نَخۡلُقكُّم﴾.'],
        note: ['Not in بَلۡۜ رَانَ (83:14), where Hafs makes a short pause.', 'Sauf dans بَلۡۜ رَانَ (83:14), où Hafs marque une courte pause.', 'ويُستثنى ﴿بَلۡۜ رَانَ﴾ لأجل السكت.'],
        examples: [ex('23:118', 0, 1, 'لر'), ex('77:20', 1, 1, 'قك')],
      },
    ],
  },
  {
    id: 'stopping',
    name: ['Stopping', "L'arrêt", 'الوقف'],
    about: [
      'Breathe only where you stop, and stop only at the end of a word. If you run out of breath in the middle of a phrase, stop, then go back a little so the meaning stays whole.',
      "Ne respirez que là où vous vous arrêtez, et seulement à la fin d'un mot. Si le souffle vous manque au milieu d'une phrase, arrêtez-vous, puis reprenez un peu avant pour garder le sens.",
      'لا يُتنفس إلا عند الوقف، ولا يوقف إلا على آخر الكلمة. فإن ضاق النفس في أثناء الجملة وُقف ثم أُعيد من موضع يتم به المعنى.',
    ],
    rules: [
      {
        id: 'stop-end',
        name: ['How to end the last word', 'Comment finir le dernier mot', 'كيفية الوقف على آخر الكلمة'],
        how: ['The last letter loses its vowel.', 'La dernière lettre perd sa voyelle.', 'الأصل أن يُسكّن الحرف الأخير.'],
        signs: [
          { sign: 'ـَ ـُ ـِ', meaning: ['Drop the vowel and read a sukoon', 'Supprimez la voyelle et lisez un soukoun', 'تُحذف الحركة ويُسكّن الحرف'] },
          { sign: 'ـٌ ـٍ', meaning: ['Drop the tanween and read a sukoon', 'Supprimez le tanwin et lisez un soukoun', 'يُحذف التنوين ويُسكّن الحرف'] },
          { sign: 'ـً', meaning: ['Read an alif of two counts', 'Lisez un alif de deux temps', 'يُبدل ألفًا بمقدار حركتين'] },
          { sign: 'ة', meaning: ['Read a silent ha', 'Lisez un ha muet', 'تُبدل هاءً ساكنة'] },
        ],
        examples: [ex('112:1', 3, 3, 'د'), ex('100:1', 1, 1, 'حا'), ex('98:7', 8, 8, 'ة')],
      },
      {
        id: 'stop-signs',
        name: ['The stop signs', "Les signes d'arrêt", 'علامات الوقف'],
        how: ['Small signs above the text tell you where to stop. Stopping at the end of a verse is always allowed.', "De petits signes au-dessus du texte indiquent où s'arrêter. L'arrêt à la fin d'un verset est toujours permis.", 'علامات صغيرة فوق النص تبين مواضع الوقف. والوقف على رؤوس الآي جائز.'],
        signs: [
          { sign: 'ـۘ', meaning: ['You must stop', "Arrêt obligatoire", 'وقف لازم'] },
          { sign: 'ـۗ', meaning: ['You may continue, but stopping is better', "On peut continuer, mais l'arrêt est préférable", 'الوقف أولى مع جواز الوصل'] },
          { sign: 'ـۚ', meaning: ['Stop or continue, both equal', "Arrêt ou suite, au choix", 'وقف جائز يستوي فيه الوقف والوصل'] },
          { sign: 'ـۖ', meaning: ['You may stop, but continuing is better', "On peut s'arrêter, mais continuer est préférable", 'الوصل أولى مع جواز الوقف'] },
          { sign: 'ـۛ ـۛ', meaning: ['Stop at one of the two places, not at both', "Arrêtez-vous à l'un des deux endroits, pas aux deux", 'إذا وُقف على أحد الموضعين فلا يوقف على الآخر'] },
          { sign: 'ـۜ', meaning: ['A short pause without breathing, or a seen above a sad', 'Une courte pause sans respirer, ou un sin au-dessus d\'un sad', 'سكتة لطيفة من غير تنفس، أو سين فوق الصاد'] },
        ],
        examples: [ex('36:76', 1, 2, 'هم'), ex('2:2', 3, 4, 'ب')],
      },
    ],
  },
  {
    id: 'hafs',
    name: ['Words special to Hafs', 'Les mots propres à Hafs', 'ما يراعى لحفص'],
    about: [
      'These words are read in a way you cannot guess from the general rules. This is how Hafs reads them by the way of ash-Shatibiyyah. Listen to each one closely.',
      "Ces mots se lisent d'une façon que les règles générales ne laissent pas deviner. Voici la lecture de Hafs par la voie d'ach-Chatibiyya. Écoutez-les attentivement.",
      'كلمات لها أحكام خاصة عند حفص من طريق الشاطبية، ولا تُضبط إلا بالسماع والتلقي.',
    ],
    rules: [
      {
        id: 'sakt', counts: '2',
        name: ['Sakt: a pause without breathing', 'Sakt : une pause sans respirer', 'السكت'],
        how: ['Cut the sound for about two counts, do not breathe, then read on. Hafs does this in four places when he joins the words.', 'Coupez le son environ deux temps, sans respirer, puis continuez. Hafs le fait en quatre endroits quand il enchaîne les mots.', 'قطع الصوت زمنًا يسيرًا بمقدار حركتين من غير تنفس بنية متابعة القراءة، وهو واجب لحفص وصلًا في أربعة مواضع.'],
        sign: ['A small seen (ـۜ) is written above.', 'Un petit sin (ـۜ) est écrit au-dessus.', 'ترسم سين صغيرة فوق الموضع.'],
        note: ['At 18:1 and 36:52 you may also stop fully and breathe. Joining 69:28 to 69:29 allows two readings: a sakt on مَالِيَهۡ, or merging the two ha.', "En 18:1 et 36:52, on peut aussi s'arrêter et respirer. Enchaîner 69:28 et 69:29 permet deux lectures : un sakt sur مَالِيَهۡ, ou la fusion des deux ha.", 'ويجوز الوقف التام على ﴿عِوَجَاۜ﴾ و﴿مَّرۡقَدِنَاۜ﴾. وفي وصل ﴿مَالِيَهۡۜ﴾ بـ﴿هَلَكَ﴾ وجهان: السكت والإدغام.'],
        examples: [ex('18:1', 10, 10, 'جا'), ex('36:52', 5, 6, 'نا'), ex('75:27', 1, 2, 'ن'), ex('83:14', 1, 2, 'ل')],
      },
      {
        id: 'imalah',
        name: ['Imalah: tilting the alif', "Imala : incliner l'alif", 'الإمالة'],
        how: ['Only once in Hafs. Tilt the alif after the ra towards ya, close to the "é" of "café". The ra is light.', "Une seule fois chez Hafs. Inclinez l'alif après le ra vers le ya, proche du « é » de « café ». Le ra est léger.", 'لم يُمل حفص إلا ألف ﴿مَجۡرٜىٰهَا﴾، فتُقرّب الفتحة من الكسرة والألف من الياء، مع ترقيق الراء.'],
        examples: [ex('11:41', 3, 5, 'رى')],
      },
      {
        id: 'tashil',
        name: ['Tas-hil: easing the second hamzah', 'Tas-hil : adoucir le second hamza', 'التسهيل'],
        how: ['Only in this word. Read the second hamzah softly, halfway between a hamzah and an alif.', "Seulement dans ce mot. Lisez le second hamza doucement, entre le hamza et l'alif.", 'تُقرأ الهمزة الثانية من ﴿ءَا۬عۡجَمِيࣱّ﴾ بين الهمزة والألف.'],
        sign: ['A round dot is written above the alif.', "Un point rond est écrit au-dessus de l'alif.", 'توضع نقطة مدورة فوق الألف.'],
        examples: [ex('41:44', 8, 9, 'ءا')],
      },
      {
        id: 'tamanna',
        name: ['Ishmam or rawm in one word', 'Ichmam ou rawm dans un mot', 'الإشمام والروم في ﴿تَأۡمَ۬نَّا﴾'],
        how: ['Two readings are allowed. Either merge the two noons and round the lips silently during the ghunnah, or read two noons and say only part of the first one\'s dammah.', "Deux lectures sont permises. Soit fusionner les deux nouns en arrondissant les lèvres sans son pendant la ghunna, soit lire deux nouns en ne prononçant qu'une partie de la damma du premier.", 'فيها وجهان: الإدغام مع الإشمام، وهو ضم الشفتين من غير صوت أثناء الغنة، والإظهار مع اختلاس ضمة النون الأولى.'],
        examples: [ex('12:11', 5, 5, 'من')],
      },
      {
        id: 'question-al', counts: '6',
        name: ['A question before "al-"', "Une question devant « al- »", 'همزة الاستفهام مع همزة الوصل'],
        how: ['In ءَآلذَّكَرَيۡنِ (6:143–144), ءَآلۡـَٰٔنَ (10:51, 10:91) and ءَآللَّهُ (10:59, 27:59), hold the alif for six counts, which is preferred, or ease the second hamzah with no lengthening.', "Dans ءَآلذَّكَرَيۡنِ (6:143–144), ءَآلۡـَٰٔنَ (10:51, 10:91) et ءَآللَّهُ (10:59, 27:59), tenez l'alif six temps, ce qui est préféré, ou adoucissez le second hamza sans prolonger.", 'في ﴿ءَآلذَّكَرَيۡنِ﴾ موضعي الأنعام، و﴿ءَآلۡـَٰٔنَ﴾ موضعي يونس، و﴿ءَآللَّهُ﴾ بيونس والنمل وجهان: الإبدال مع المد ست حركات وهو المقدم، والتسهيل من غير مد.'],
        examples: [ex('10:59', 12, 13, 'ءا'), ex('6:143', 8, 9, 'ءا')],
      },
      {
        id: 'seen-sad', letters: 'س ص',
        name: ['Sad read as seen', 'Sad lu comme sin', 'السين والصاد'],
        how: ['In four words a sad is written, and a small seen shows the reading.', 'Dans quatre mots, un sad est écrit et un petit sin indique la lecture.', 'أربع كلمات رُسمت بالصاد، وتبين السين الصغيرة وجه القراءة.'],
        signs: [
          { sign: '2:245', meaning: ['Read seen', 'Lire sin', 'تُقرأ بالسين'] },
          { sign: '7:69', meaning: ['Read seen', 'Lire sin', 'تُقرأ بالسين'] },
          { sign: '52:37', meaning: ['Sad or seen. Sad is preferred', 'Sad ou sin. Le sad est préféré', 'بالصاد والسين، والصاد مقدمة'] },
          { sign: '88:22', meaning: ['Read sad', 'Lire sad', 'تُقرأ بالصاد'] },
        ],
        examples: [ex('2:245', 13, 13, 'ص'), ex('7:69', 21, 21, 'ص'), ex('52:37', 6, 6, 'ص'), ex('88:22', 2, 2, 'ص')],
      },
      {
        id: 'daf',
        name: ['Da\'f or du\'f in Ar-Rum', "Da'f ou dou'f dans Ar-Roum", '﴿ضَعۡفࣲ﴾ في سورة الروم'],
        how: ['The word comes three times in 30:54. You may read its first letter with fathah, which is preferred, or with dammah. Keep the same choice for all three.', "Le mot vient trois fois en 30:54. Sa première lettre se lit avec fatha, ce qui est préféré, ou avec damma. Gardez le même choix les trois fois.", 'وردت الكلمة ثلاث مرات في الآية 54، ويجوز فيها فتح الضاد وضمها، والفتح مقدم، ويُلتزم وجه واحد في المواضع الثلاثة.'],
        examples: [ex('30:54', 3, 4, 'ض')],
      },
      {
        id: 'alifs',
        name: ['Alifs read only when you stop', "Les alifs lus seulement à l'arrêt", 'الألفات التي تثبت وقفًا وتسقط وصلًا'],
        how: ['Skip the final alif when you read on, and say it when you stop: أَنَا۠ everywhere, لَّـٰكِنَّا۠ (18:38), ٱلظُّنُونَا۠ (33:10), ٱلرَّسُولَا۠ (33:66), ٱلسَّبِيلَا۠ (33:67) and the first قَوَارِيرَا۠ (76:15).', "Ne lisez pas l'alif final en continuant, et lisez-le à l'arrêt : أَنَا۠ partout, لَّـٰكِنَّا۠ (18:38), ٱلظُّنُونَا۠ (33:10), ٱلرَّسُولَا۠ (33:66), ٱلسَّبِيلَا۠ (33:67) et le premier قَوَارِيرَا۠ (76:15).", 'تُحذف الألف وصلًا وتثبت وقفًا في: ﴿أَنَا۠﴾ حيث وردت، و﴿لَّـٰكِنَّا۠﴾ بالكهف، و﴿ٱلظُّنُونَا۠﴾ و﴿ٱلرَّسُولَا۠﴾ و﴿ٱلسَّبِيلَا۠﴾ بالأحزاب، و﴿قَوَارِيرَا۠﴾ الأولى بالإنسان.'],
        sign: ['A small circle is written above the alif.', "Un petit cercle est écrit au-dessus de l'alif.", 'توضع دائرة صغيرة فوق الألف.'],
        note: ['The second قَوَارِيرَاْ (76:16) has no alif, even when you stop. For سَلَٰسِلَاْ (76:4), both ways of stopping are allowed: with the alif, or on the lam.', "Le second قَوَارِيرَاْ (76:16) se lit sans alif, même à l'arrêt. Pour سَلَٰسِلَاْ (76:4), les deux arrêts sont permis : avec l'alif, ou sur le lam.", 'أما ﴿قَوَارِيرَاْ﴾ الثانية فبحذف الألف وصلًا ووقفًا. وفي الوقف على ﴿سَلَٰسِلَاْ﴾ وجهان: إثبات الألف، وحذفها مع إسكان اللام.'],
        examples: [ex('109:4', 1, 2, 'نا'), ex('18:38', 0, 1, 'نا'), ex('76:15', 7, 7, 'را')],
      },
      {
        id: 'atani',
        name: ['Stopping on atani', "S'arrêter sur atani", 'الوقف على ﴿ءَاتَىٰنِۦَ﴾'],
        how: ['When you read on, the ya has a fathah. When you stop, either keep the ya as a long vowel, or drop it and stop on the noon.', "En continuant, le ya porte une fatha. À l'arrêt, on garde le ya comme voyelle longue, ou on le supprime et on s'arrête sur le noun.", 'تثبت الياء مفتوحة وصلًا. وفي الوقف وجهان: إثبات الياء ساكنة، وحذفها مع إسكان النون.'],
        examples: [ex('27:36', 6, 8, 'ن')],
      },
    ],
  },
]

const SKIP = /[\u0640\u064B-\u065F\u0670\u06D6-\u06ED\u08F0-\u08F2\s]/

/** The [start, end) of the marked letters in the text, with the vowel signs that sit on them, or null. */
export function findMark(text: string, mark: string): [number, number] | null {
  const chars = [...text].flatMap((c, i) => (SKIP.test(c) ? [] : [{ c, i }]))
  const letters = chars.map((x) => x.c).join('')
  const at = letters.indexOf(mark)
  if (at < 0) return null
  let end = chars[at + mark.length - 1].i + 1
  while (end < text.length && SKIP.test(text[end]) && text[end] !== ' ') end++
  return [chars[at].i, end]
}

export const SOURCES = [
  { name: 'An Introduction to Tajweed (Saheeh International)', url: 'https://archive.org/details/en-tajweed-sahih-international' },
  { name: 'SurahQuran', url: 'https://surahquran.com/Tajweed/tajweed-index-en.html' },
  { name: 'About Tajweed', url: 'https://www.abouttajweed.com/' },
  { name: 'الوجيز في علم التجويد', url: 'https://usul.ai/t/al-wajeez-fi-ilm-al-tajweed' },
]
