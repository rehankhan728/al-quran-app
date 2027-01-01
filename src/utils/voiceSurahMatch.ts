import { SURAH_URDU_NAMES } from '../data/surahUrduNames';
import type { SurahMeta } from '../types';

// Normalized alias -> Surah number (covers English, Roman Urdu, Urdu, and Arabic speech outputs)
const SURAH_VOICE_ALIASES: Record<string, number> = {
  // 1 Al-Fatihah
  fatiha: 1, fatihah: 1, fatiah: 1, fateha: 1, fatehah: 1, fatha: 1, 'alhamd': 1, 'alhamdu': 1,
  'فاتحہ': 1, 'فاتحة': 1, 'الفاتحہ': 1, 'الفاتحة': 1, 'الحمد': 1,
  // 2 Al-Baqarah
  baqarah: 2, baqra: 2, baqara: 2, baqrah: 2, bakara: 2, bakra: 2, bakarah: 2, cow: 2,
  'بقرہ': 2, 'بقرة': 2, 'البقرہ': 2, 'البقرة': 2, 'بقره': 2,
  // 3 Aal-e-Imran
  imran: 3, 'al imran': 3, 'aal e imran': 3, 'ale imran': 3, 'عمران': 3, 'آل عمران': 3,
  // 4 An-Nisa
  nisa: 4, nisaa: 4, 'النساء': 4, 'نساء': 4,
  // 5 Al-Maidah
  maidah: 5, maida: 5, maeda: 5, 'مائدہ': 5, 'المائدہ': 5, 'المائدة': 5,
  // 6 Al-Anam
  anam: 6, anaam: 6, 'انعام': 6, 'الانعام': 6,
  // 7 Al-Araf
  araf: 7, aaraaf: 7, 'اعراف': 7, 'الاعراف': 7,
  // 8 Al-Anfal
  anfal: 8, 'انفال': 8, 'الانفال': 8,
  // 9 At-Tawbah
  tawbah: 9, tauba: 9, toba: 9, towbah: 9, 'توبہ': 9, 'التوبہ': 9, 'التوبة': 9,
  // 10 Yunus
  yunus: 10, younus: 10, yoonus: 10, 'یونس': 10, 'يونس': 10,
  // 11 Hud
  hud: 11, hood: 11, 'ہود': 11, 'هود': 11,
  // 12 Yusuf
  yusuf: 12, yousuf: 12, yosuf: 12, joseph: 12, 'یوسف': 12, 'يوسف': 12,
  // 13 Ar-Rad
  rad: 13, raad: 13, 'رعد': 13, 'الرعد': 13,
  // 14 Ibrahim
  ibrahim: 14, ibraheem: 14, 'ابراہیم': 14, 'إبراهيم': 14,
  // 15 Al-Hijr
  hijr: 15, 'حجر': 15, 'الحجر': 15,
  // 16 An-Nahl
  nahl: 16, 'نحل': 16, 'النحل': 16,
  // 17 Al-Isra / Bani Israel
  isra: 17, israa: 17, 'bani israel': 17, 'bani israil': 17, 'اسراء': 17, 'الاسراء': 17, 'بنی اسرائیل': 17,
  // 18 Al-Kahf
  kahf: 18, kahaf: 18, kahfi: 18, cave: 18, 'کہف': 18, 'الکہف': 18, 'الكهف': 18, 'كهف': 18,
  // 19 Maryam
  maryam: 19, mariam: 19, mary: 19, 'مریم': 19, 'مريم': 19,
  // 20 Ta-Ha
  taha: 20, 'ta ha': 20, 'طہ': 20, 'طه': 20,
  // 21 Al-Anbiya
  anbiya: 21, ambiya: 21, 'انبیاء': 21, 'الانبیاء': 21,
  // 22 Al-Hajj
  hajj: 22, haj: 22, 'حج': 22, 'الحج': 22,
  // 23 Al-Muminun
  muminun: 23, mominoon: 23, momineen: 23, 'مومنون': 23, 'المؤمنون': 23,
  // 24 An-Nur
  nur: 24, noor: 24, 'نور': 24, 'النور': 24,
  // 25 Al-Furqan
  furqan: 25, furqaan: 25, 'فرقان': 25, 'الفرقان': 25,
  // 27 An-Naml
  naml: 27, namal: 27, 'نمل': 27, 'النمل': 27,
  // 28 Al-Qasas
  qasas: 28, qisas: 28, 'قصص': 28, 'القصص': 28,
  // 29 Al-Ankabut
  ankabut: 29, ankaboot: 29, 'عنکبوت': 29, 'العنكبوت': 29,
  // 30 Ar-Rum
  rum: 30, room: 30, 'روم': 30, 'الروم': 30,
  // 31 Luqman
  luqman: 31, lukman: 31, 'لقمان': 31,
  // 32 As-Sajdah
  sajdah: 32, sajda: 32, 'سجدہ': 32, 'السجدہ': 32, 'السجدة': 32,
  // 33 Al-Ahzab
  ahzab: 33, ahzaab: 33, 'احزاب': 33, 'الاحزاب': 33,
  // 36 Ya-Sin
  yaseen: 36, yasin: 36, yasen: 36, yasein: 36, 'ya seen': 36, 'ya sin': 36, 'yasin sharif': 36, 'yaseen sharif': 36, 'yaaseen': 36, 'yaasin': 36, 'yassine': 36, 'jaseen': 36,
  'یس': 36, 'یاسین': 36, 'ياسين': 36, 'یسین': 36, 'یا سین': 36, 'يا سين': 36,
  // 44 Ad-Dukhan
  dukhan: 44, dukhaan: 44, 'دخان': 44, 'الدخان': 44,
  // 48 Al-Fath
  fath: 48, fatah: 48, 'فتح': 48, 'الفتح': 48,
  // 50 Qaf
  qaf: 50, qaaf: 50, 'ق': 50, 'قاف': 50,
  // 55 Ar-Rahman
  rahman: 55, rehman: 55, rahmaan: 55, 'الرحمٰن': 55, 'الرحمن': 55, 'رحمان': 55, 'رحمٰن': 55,
  // 56 Al-Waqiah
  waqiah: 56, waqia: 56, waqya: 56, waqiya: 56, waqi: 56, 'واقعہ': 56, 'الواقعہ': 56, 'الواقعة': 56,
  // 59 Al-Hashr
  hashr: 59, hashar: 59, 'حشر': 59, 'الحشر': 59,
  // 62 Al-Jumuah
  jumuah: 62, juma: 62, jumah: 62, jummah: 62, 'جمعہ': 62, 'الجمعہ': 62, 'الجمعة': 62,
  // 67 Al-Mulk
  mulk: 67, mulak: 67, tabarak: 67, 'ملک': 67, 'الملک': 67, 'الملك': 67,
  // 68 Al-Qalam
  qalam: 68, kalam: 68, 'قلم': 68, 'القلم': 68,
  // 71 Nuh
  nuh: 71, nooh: 71, 'نوح': 71,
  // 72 Al-Jinn
  jinn: 72, jin: 72, 'جن': 72, 'الجن': 72,
  // 73 Al-Muzzammil
  muzzammil: 73, muzammil: 73, muzamil: 73, 'مزمل': 73, 'المزمل': 73,
  // 74 Al-Muddaththir
  muddaththir: 74, mudassir: 74, mudathir: 74, 'مدثر': 74, 'المدثر': 74,
  // 75 Al-Qiyamah
  qiyamah: 75, qiyama: 75, qayamat: 75, 'قیامہ': 75, 'القیامۃ': 75, 'القيامة': 75,
  // 76 Al-Insan / Ad-Dahr
  insan: 76, dahr: 76, 'انسان': 76, 'دہر': 76,
  // 78 An-Naba
  naba: 78, nabaa: 78, amma: 78, 'نبا': 78, 'النبأ': 78, 'النباء': 78,
  // 87 Al-Ala
  ala: 87, aala: 87, 'اعلی': 87, 'الاعلی': 87, 'الأعلى': 87,
  // 89 Al-Fajr
  fajr: 89, fajar: 89, 'فجر': 89, 'الفجر': 89,
  // 91 Ash-Shams
  shams: 91, 'شمس': 91, 'الشمس': 91,
  // 93 Ad-Duha
  duha: 93, zuha: 93, 'ضحی': 93, 'الضحی': 93, 'الضحى': 93,
  // 94 Ash-Sharh / Inshirah
  sharh: 94, inshirah: 94, alamnashrah: 94, 'شرح': 94, 'انشراح': 94,
  // 95 At-Tin
  tin: 95, teen: 95, 'تین': 95, 'التین': 95, 'التين': 95,
  // 96 Al-Alaq
  alaq: 96, iqra: 96, 'علق': 96, 'العلق': 96,
  // 97 Al-Qadr
  qadr: 97, qadar: 97, 'قدر': 97, 'القدر': 97,
  // 99 Az-Zalzalah
  zalzalah: 99, zalzala: 99, 'زلزلہ': 99, 'الزلزلۃ': 99, 'الزلزلة': 99,
  // 102 At-Takathur
  takathur: 102, takasur: 102, 'تکاثر': 102, 'التکاثر': 102,
  // 103 Al-Asr
  asr: 103, asar: 103, 'عصر': 103, 'العصر': 103,
  // 105 Al-Fil
  fil: 105, feel: 105, 'فیل': 105, 'الفیل': 105, 'الفيل': 105,
  // 106 Quraish
  quraish: 106, quraysh: 106, 'قریش': 106, 'قريش': 106,
  // 107 Al-Maun
  maun: 107, maoon: 107, 'ماعون': 107, 'الماعون': 107,
  // 108 Al-Kawthar
  kawthar: 108, kausar: 108, kauthar: 108, 'کوثر': 108, 'الکوثر': 108, 'الكوثر': 108,
  // 109 Al-Kafirun
  kafirun: 109, kafiroon: 109, 'کافرون': 109, 'الکافرون': 109, 'الكافرون': 109,
  // 110 An-Nasr
  nasr: 110, nasar: 110, 'نصر': 110, 'النصر': 110,
  // 111 Al-Masad / Lahab
  masad: 111, lahab: 111, 'مسد': 111, 'لہب': 111, 'المسد': 111,
  // 112 Al-Ikhlas
  ikhlas: 112, ikhlaas: 112, qulhu: 112, 'اخلاص': 112, 'الاخلاص': 112, 'الإخلاص': 112,
  // 113 Al-Falaq
  falaq: 113, falak: 113, 'فلق': 113, 'الفلق': 113,
  // 114 An-Nas
  nas: 114, naas: 114, 'ناس': 114, 'الناس': 114,
};

function stripArabicDiacritics(input: string): string {
  return input
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ہ')
    .replace(/ى/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/ي/g, 'ی')
    .trim();
}

export function normalizeVoiceQuery(raw: string): string {
  const cleaned = stripArabicDiacritics(raw)
    .toLowerCase()
    .replace(/[.,!?؟،'"`()\[\]{}\-_/\\]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Strip leading Surah prefixes in English / Roman Urdu / Urdu / Arabic
  return cleaned
    .replace(/^(surah|sura|soorah|soora|sorah|sora|chapter|سورۃ|سورة|سوره|سورہ|سورت)\s+/i, '')
    .replace(/^(al|ul|el|ar|as|at|ad|an|ash|az|ال)\s+/i, '')
    .replace(/^(al|ul|el)-/i, '')
    .replace(/\s+(sharif|shareef|pak|paak|mubarak)$/i, '')
    .trim();
}

function normalizeAsciiLoose(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function findMatchingSurahByVoice(
  rawTranscript: string,
  surahs: SurahMeta[]
): SurahMeta | null {
  const trimmed = rawTranscript.trim();
  if (!trimmed) return null;

  // 1. Direct numeric match (e.g., "36", "surah 36", "number 18", Arabic/Urdu digits)
  const asciiDigits = trimmed
    .replace(/[٠-٩۰-۹]/g, (d) => {
      const code = d.charCodeAt(0);
      if (code >= 0x0660 && code <= 0x0669) return String(code - 0x0660);
      return String(code - 0x06f0);
    });
  const numMatch = asciiDigits.match(/\b(\d{1,3})\b/);
  if (numMatch) {
    const num = Number(numMatch[1]);
    if (num >= 1 && num <= 114) {
      return surahs.find((s) => s.number === num) ?? null;
    }
  }

  const normalized = normalizeVoiceQuery(trimmed);
  if (!normalized) return null;

  // 2. Alias map lookup (exact & without "al" prefix & diacritic-stripped)
  const aliasKeys = [
    normalized,
    normalized.replace(/^al\s+/, '').replace(/^ال/, ''),
    normalized.replace(/\s+/g, ''),
  ];
  for (const key of aliasKeys) {
    if (SURAH_VOICE_ALIASES[key]) {
      return surahs.find((s) => s.number === SURAH_VOICE_ALIASES[key]) ?? null;
    }
  }
  for (const [alias, num] of Object.entries(SURAH_VOICE_ALIASES)) {
    const normAlias = stripArabicDiacritics(alias).toLowerCase();
    if (
      normalized === normAlias ||
      (normAlias.length >= 3 && normalized.includes(normAlias)) ||
      (normalized.length >= 4 && normAlias.includes(normalized))
    ) {
      return surahs.find((s) => s.number === num) ?? null;
    }
  }

  // 3. Direct match across all 114 Surah metadata entries (English, Urdu, Arabic)
  const looseQuery = normalizeAsciiLoose(normalized);
  for (const s of surahs) {
    const engNorm = normalizeVoiceQuery(s.englishName);
    const engLoose = normalizeAsciiLoose(engNorm);
    const trLoose = normalizeAsciiLoose(s.englishNameTranslation);
    const arabicClean = stripArabicDiacritics(s.name).replace(/^سورہ\s+|^سورت\s+|^سورۃ\s+|^سورة\s+/, '');
    const urduClean = stripArabicDiacritics(SURAH_URDU_NAMES[s.number] || '');

    if (
      (looseQuery && (engLoose === looseQuery || trLoose === looseQuery)) ||
      (looseQuery.length >= 3 && engLoose.includes(looseQuery)) ||
      (engLoose.length >= 4 && looseQuery.includes(engLoose)) ||
      (arabicClean && (arabicClean.includes(normalized) || normalized.includes(arabicClean.replace(/^ال/, '')))) ||
      (urduClean && (urduClean.includes(normalized) || normalized.includes(urduClean.replace(/^ال/, ''))))
    ) {
      return s;
    }
  }

  return null;
}
