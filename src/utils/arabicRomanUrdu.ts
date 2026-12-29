// Standalone Quranic waqf/pause marks and ornamental markers that should NOT be clickable words
const STANDALONE_MARK_RE = /^[\u0600-\u0605\u0610-\u061A\u06D6-\u06ED\u06DD\u06DE\u06E9\u08D4-\u08E1\u08E3-\u08FF\s\u0660-\u06690-9۞۩]+$/;

// Exact dictionary for Huruf-e-Muqatta'at and high-frequency Quranic words
const EXACT_ROMAN_DICT: Record<string, string> = {
  'الم': 'Alif Laam Meem',
  'المص': 'Alif Laam Meem Saad',
  'الر': 'Alif Laam Raa',
  'المر': 'Alif Laam Meem Raa',
  'كهيعص': 'Kaaf Haa Yaa Ain Saad',
  'طه': 'Taa Haa',
  'طسم': 'Taa Seen Meem',
  'طس': 'Taa Seen',
  'يس': 'Yaa Seen',
  'ص': 'Saad',
  'حم': 'Haa Meem',
  'عسق': 'Ain Seen Qaaf',
  'ق': 'Qaaf',
  'ن': 'Noon',
  'بسم': 'Bismi',
  'الله': 'Allaah',
  'لله': 'Lillaahi',
  'بالله': 'Billaahi',
  'والله': 'Wallaahi',
  'تالله': 'Tallaahi',
  'الرحمن': 'Ar-Rahmaani',
  'الرحيم': 'Ar-Raheemi',
  'الحمد': 'Al-Hamdu',
  'رب': 'Rabbi',
  'العالمين': 'Al-Aalameen',
  'مالك': 'Maaliki',
  'يوم': 'Yawmi',
  'الدين': 'Ad-Deeni',
  'اياك': 'Iyyaaka',
  'نعبد': 'Na‘budu',
  'واياك': 'Wa Iyyaaka',
  'نستعين': 'Nasta‘een',
  'اهدنا': 'Ihdinaa',
  'الصراط': 'As-Siraata',
  'المستقيم': 'Al-Mustaqeem',
  'صراط': 'Siraata',
  'الذين': 'Allazeena',
  'انعمت': 'An‘amta',
  'عليهم': 'Alaihim',
  'غير': 'Ghairi',
  'المغضوب': 'Al-Maghdoobi',
  'ولا': 'Wa Laa',
  'الضالين': 'Ad-Daalleen',
  'ذلك': 'Zaalika',
  'الكتاب': 'Al-Kitaabu',
  'لا': 'Laa',
  'ريب': 'Raiba',
  'فيه': 'Feehi',
  'فيها': 'Feehaa',
  'في': 'Fee',
  'هدى': 'Hudan',
  'للمتقين': 'Lil-Muttaqeen',
  'يؤمنون': 'Yu’minoona',
  'بالغيب': 'Bil-Ghaibi',
  'ويقيمون': 'Wa Yuqeemoona',
  'الصلاة': 'As-Salaata',
  'ومما': 'Wa Mimmaa',
  'رزقناهم': 'Razaqnaahum',
  'ينفقون': 'Yunfiqoon',
  'قل': 'Qul',
  'هو': 'Huwa',
  'احد': 'Ahad',
  'الصمد': 'As-Samad',
  'لم': 'Lam',
  'يلد': 'Yalid',
  'ولم': 'Wa Lam',
  'يولد': 'Yoolad',
  'يكن': 'Yakun',
  'له': 'Lahoo',
  'كفوا': 'Kufuwan',
  'اعوذ': 'A‘oozu',
  'برب': 'Birabbi',
  'الفلق': 'Al-Falaq',
  'الناس': 'An-Naas',
  'من': 'Min',
  'شر': 'Sharri',
  'ما': 'Maa',
  'خلق': 'Khalaq',
  'ان': 'Inna',
  'انا': 'Innaa',
  'مع': 'Ma‘a',
  'على': 'Alaa',
  'الى': 'Ilaa',
  'عن': 'An',
  'هذا': 'Haazaa',
  'هذه': 'Haazihi',
  'الذي': 'Allazee',
  'التي': 'Allatee',
  'اللهم': 'Allahumma',
  'يا': 'Yaa',
  'ايها': 'Ayyuhaa',
  'سبحان': 'Subhaana',
  'اكبر': 'Akbar',
};

// Normalize Arabic string for dictionary lookup (remove tashkeel, tatweel & invisible joiners)
export function stripDiacritics(str: string): string {
  return str
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u0653-\u0655\u0671\u06DF-\u06E8\u06EA-\u06EC\u200A\u2009\u2006\u2005\u2004\u2002\u2003\u202F\u2060\uFEFF]/g, (ch) => {
      if (ch === '\u0671') return 'ا'; // Alif wasla -> plain Alif
      return '';
    })
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ى')
    .replace(/ة/g, 'ة')
    .trim();
}

// Keep word clean for speech/lookup (strip trailing waqf marks, ayah numbers & invisible joiners)
export function cleanForSpeech(rawWord: string): string {
  return rawWord
    .replace(/[\u06D6-\u06ED\u0600-\u0605\u06DD\u06DE\u06E9\u0660-\u06690-9۞۩\u200A\u2009\u2006\u2005\u2004\u2002\u2003\u202F\u2060\uFEFF]/g, '')
    .trim();
}

const CONSONANT_MAP: Record<string, string> = {
  'ا': 'a',
  'ٱ': 'a',
  'أ': 'a',
  'إ': 'i',
  'آ': 'aa',
  'ء': '’',
  'ؤ': 'u',
  'ئ': 'i',
  'ب': 'b',
  'ت': 't',
  'ث': 'th',
  'ج': 'j',
  'ح': 'h',
  'خ': 'kh',
  'د': 'd',
  'ذ': 'z',
  'ر': 'r',
  'ز': 'z',
  'س': 's',
  'ش': 'sh',
  'ص': 's',
  'ض': 'd',
  'ط': 't',
  'ظ': 'z',
  'ع': '‘',
  'غ': 'gh',
  'ف': 'f',
  'ق': 'q',
  'ك': 'k',
  'ل': 'l',
  'م': 'm',
  'ن': 'n',
  'ه': 'h',
  'ة': 'h',
  'و': 'w',
  'ي': 'y',
  'ى': 'aa',
};

const FATHA = '\u064E';
const DAMMA = '\u064F';
const KASRA = '\u0650';
const SHADDA = '\u0651';
const SUKOON = '\u0652';
const FATHATAN = '\u064B';
const DAMMATAN = '\u064C';
const KASRATAN = '\u064D';
const DAGGER_ALIF = '\u0670';
const MADDAH = '\u0653';
const SMALL_HIGH_YAA = '\u06E6';
const SMALL_HIGH_WAW = '\u06E5';

/**
 * Phonological Arabic-to-Roman-Urdu transliterator for single words.
 * Accurate on tashkeel-rich Uthmani Quran text (e.g. فِيهِ -> Feehi).
 */
export function arabicWordToRomanUrdu(rawWord: string): string {
  const cleaned = cleanForSpeech(rawWord);
  if (!cleaned) return '';

  const bare = stripDiacritics(cleaned);
  // Check exact lookup first (Muqatta'at, Allah, Feehi, etc.)
  if (EXACT_ROMAN_DICT[bare]) {
    // Preserve ending vowel inflection for key words like اللّٰهِ / اللّٰهُ / اللّٰهَ
    if (bare === 'الله' || bare === 'لله' || bare === 'بالله' || bare === 'والله') {
      const last = cleaned[cleaned.length - 1];
      if (last === KASRA) return EXACT_ROMAN_DICT[bare].replace(/aah$/, 'aahi');
      if (last === DAMMA) return EXACT_ROMAN_DICT[bare].replace(/aah$/, 'aahu');
      if (last === FATHA) return EXACT_ROMAN_DICT[bare].replace(/aah$/, 'aaha');
    }
    return EXACT_ROMAN_DICT[bare];
  }

  // Handle Uthmani bare letters with maddah (like الٓمٓ or يسٓ)
  if (cleaned.includes(MADDAH) && bare.length <= 5 && /^[المصركهطسقنحعى]+$/.test(bare)) {
    const letterNames: Record<string, string> = {
      'ا': 'Alif', 'ل': 'Laam', 'م': 'Meem', 'ص': 'Saad', 'ر': 'Raa',
      'ك': 'Kaaf', 'ه': 'Haa', 'ي': 'Yaa', 'ع': 'Ain', 'ط': 'Taa',
      'س': 'Seen', 'ح': 'Haa', 'ق': 'Qaaf', 'ن': 'Noon',
    };
    const expanded = bare.split('').map((c) => letterNames[c] || c).join(' ');
    if (expanded) return expanded;
  }

  // General character-by-character tashkeel transliterator
  const chars = Array.from(cleaned.replace(/[\u0640\u06DF-\u06E4\u06E7-\u06E8\u06EA-\u06ED]/g, ''));
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1];
    const next2 = chars[i + 2];

    if (ch === FATHA || ch === DAMMA || ch === KASRA || ch === SHADDA || ch === SUKOON || ch === FATHATAN || ch === DAMMATAN || ch === KASRATAN || ch === DAGGER_ALIF || ch === MADDAH) {
      continue;
    }

    // Leading Alif + Lam definite article
    if (i === 0 && (ch === 'ا' || ch === 'ٱ') && next === 'ل') {
      out += 'Al-';
      i += 1;
      // Skip sukoon or vowel after lam if present
      if (chars[i + 1] === SUKOON) i += 1;
      continue;
    }

    const base = CONSONANT_MAP[ch];
    if (!base) continue;

    // Inspect diacritics attached to this consonant
    let hasShadda = false;
    let vowel = '';
    let hasDagger = false;
    let j = i + 1;
    while (j < chars.length && /[\u064B-\u0653\u0670\u06E5\u06E6]/.test(chars[j])) {
      const m = chars[j];
      if (m === SHADDA) hasShadda = true;
      else if (m === FATHA) vowel = 'a';
      else if (m === DAMMA) vowel = 'u';
      else if (m === KASRA) vowel = 'i';
      else if (m === FATHATAN) vowel = 'an';
      else if (m === DAMMATAN) vowel = 'un';
      else if (m === KASRATAN) vowel = 'in';
      else if (m === DAGGER_ALIF) hasDagger = true;
      else if (m === SMALL_HIGH_YAA) vowel = 'ee';
      else if (m === SMALL_HIGH_WAW) vowel = 'oo';
      j++;
    }

    // Handle silent elongation letters (alif / waw / yaa after matching vowel)
    const afterConsonant = chars[j];
    const afterDiac = chars[j + 1];
    const isNextPlainLong = afterConsonant && (!afterDiac || afterDiac === SUKOON || afterDiac === MADDAH || !/[\u064B-\u0652]/.test(afterDiac));

    if (ch === 'ا' && i > 0 && !vowel && !hasShadda && !hasDagger) {
      // Check if previous already appended 'a' -> lengthen
      if (out.endsWith('a')) {
        out += 'a';
      }
      continue;
    }

    if (hasShadda && base.length === 1 && !['‘', '’'].includes(base)) {
      out += base + base;
    } else if (i === 0 && (ch === 'ا' || ch === 'ٱ') && vowel) {
      out += vowel;
    } else if (i === 0 && (ch === 'ا' || ch === 'ٱ') && !vowel) {
      out += 'a';
    } else {
      out += base;
    }

    if (hasDagger) {
      out += 'aa';
    } else if (vowel === 'i' && afterConsonant === 'ي' && isNextPlainLong) {
      out += 'ee';
      i = j; // consume elongation yaa
      continue;
    } else if (vowel === 'u' && afterConsonant === 'و' && isNextPlainLong) {
      out += 'oo';
      i = j; // consume elongation waw
      continue;
    } else if (vowel === 'a' && (afterConsonant === 'ا' || afterConsonant === 'ى') && isNextPlainLong) {
      out += 'aa';
      i = j;
      continue;
    } else {
      out += vowel;
    }

    i = j - 1;
    void next2;
  }

  const normalized = out
    .replace(/aaa+/g, 'aa')
    .replace(/eee+/g, 'ee')
    .replace(/ooo+/g, 'oo')
    .replace(/^al-/, 'Al-')
    .replace(/Al-([tzdsnr])\1/, (_, c) => `A${c}-${c}`);

  return normalized ? normalized.charAt(0).toUpperCase() + normalized.slice(1) : cleaned;
}

export interface QuranWordToken {
  raw: string; // exact Uthmani token to render
  speechText: string; // cleaned Arabic word for lookup
  roman: string; // Roman Urdu pronunciation
  rawIndex1: number; // 1-based space-split index matching QuranCDN wbw MP3 URL
  wordOrdinal1: number; // 1-based clickable word index matching QDC Mishary Alafasy segments
  isClickable: boolean;
}

/**
 * Splits an Arabic Ayah into tokens while preserving both:
 * - rawIndex1 (for QuranCDN wbw MP3 URLs `wbw/SSS_AAA_WWW.mp3`)
 * - wordOrdinal1 (for QDC Mishary Alafasy word-by-word timestamp segments)
 */
export function tokenizeAyahWords(ayahArabic: string): QuranWordToken[] {
  // Split ONLY on regular whitespace so Unicode hair spaces (\u200A) and word joiners (\u2060)
  // inside IndoPak words like ذَ ٰ⁠لِكَ never split a single word into two tokens.
  const parts = ayahArabic.trim().split(/[ \t\r\n]+/);
  const tokens: QuranWordToken[] = [];
  let clickableCount = 0;

  for (let i = 0; i < parts.length; i++) {
    const raw = parts[i];
    if (!raw) continue;
    const isMark = STANDALONE_MARK_RE.test(raw);
    const speechText = cleanForSpeech(raw);
    const isClickable = !isMark && speechText.length > 0;
    if (isClickable) clickableCount++;
    tokens.push({
      raw,
      speechText,
      roman: isClickable ? arabicWordToRomanUrdu(raw) : '',
      rawIndex1: i + 1,
      wordOrdinal1: isClickable ? clickableCount : 0,
      isClickable,
    });
  }
  return tokens;
}

/**
 * Builds deterministic QuranCDN single-word teacher MP3 URL using the 1-based spoken word position.
 */
export function getWordAudioUrl(surahNumber: number, ayahNumber: number, wordPosition1: number): string {
  const s = String(surahNumber).padStart(3, '0');
  const a = String(ayahNumber).padStart(3, '0');
  const w = String(wordPosition1).padStart(3, '0');
  return `https://audio.qurancdn.com/wbw/${s}_${a}_${w}.mp3`;
}
