// Live AlQuran Cloud loader for IndoPak Arabic ("quran-indoPak") and
// Fateh Muhammad Jalandhry Urdu tarjuma ("ur.jalandhry"), cached locally
// so Surahs remain readable offline after first load.

const INDOPAK_CACHE_PREFIX = 'aqk_indopak_v1_';
const ROMAN_TRANSLIT_PREFIX = 'aqk_en_translit_v1_';
const URDU_JALANDHRY_PREFIX = 'aqk_ur_jalandhry_v1_';

// Exact Bismillah prefix prepended by AlQuran Cloud "quran-indoPak" to ayah 1 of Surahs 2–114 (except 9)
const INDOPAK_BISMILLAH_CORE = 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَـٰنِ ٱلرَّحِیمِ';

export interface MushafRemoteData {
  arabicByAyah: Record<number, string>;
  romanByAyah: Record<number, string>;
  urduByAyah: Record<number, string>;
}

const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

export function toArabicIndicDigits(num: number): string {
  return String(num)
    .split('')
    .map((ch) => {
      const code = ch.charCodeAt(0) - 48;
      return code >= 0 && code <= 9 ? ARABIC_INDIC_DIGITS[code] : ch;
    })
    .join('');
}

export function stripLeadingBismillah(rawText: string, surahNumber: number, ayahNumber: number): string {
  const cleaned = rawText.replace(/\r?\n/g, ' ').trim();
  if (surahNumber === 1 || surahNumber === 9 || ayahNumber !== 1) {
    return cleaned;
  }
  if (cleaned.startsWith(INDOPAK_BISMILLAH_CORE)) {
    const rest = cleaned.slice(INDOPAK_BISMILLAH_CORE.length).trim();
    if (rest.length > 0) return rest;
  }
  // Safe generic fallback if unicode diacritics differ slightly
  const normalizedPrefix = cleaned.split(/\s+/).slice(0, 4).join(' ');
  const bare = normalizedPrefix.replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u08D3-\u08FF]/g, '');
  if (bare.includes('بسم') && bare.includes('الرح') && cleaned.split(/\s+/).length > 4) {
    return cleaned.split(/\s+/).slice(4).join(' ').trim();
  }
  return cleaned;
}

const memoryArabicCache = new Map<number, Record<number, string>>();
const memoryRomanCache = new Map<number, Record<number, string>>();
const memoryUrduCache = new Map<number, Record<number, string>>();

function readCache(key: string): Record<number, string> | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as Record<number, string>;
  } catch {
    // ignore storage read errors
  }
  return null;
}

function writeCache(key: string, data: Record<number, string>): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

export function getCachedMushafData(surahNumber: number): Partial<MushafRemoteData> {
  const arabicByAyah =
    memoryArabicCache.get(surahNumber) ?? readCache(`${INDOPAK_CACHE_PREFIX}${surahNumber}`);
  const romanByAyah =
    memoryRomanCache.get(surahNumber) ?? readCache(`${ROMAN_TRANSLIT_PREFIX}${surahNumber}`);
  const urduByAyah =
    memoryUrduCache.get(surahNumber) ?? readCache(`${URDU_JALANDHRY_PREFIX}${surahNumber}`);
  if (arabicByAyah) memoryArabicCache.set(surahNumber, arabicByAyah);
  if (romanByAyah) memoryRomanCache.set(surahNumber, romanByAyah);
  if (urduByAyah) memoryUrduCache.set(surahNumber, urduByAyah);
  return {
    ...(arabicByAyah ? { arabicByAyah } : {}),
    ...(romanByAyah ? { romanByAyah } : {}),
    ...(urduByAyah ? { urduByAyah } : {}),
  };
}

interface AlQuranCloudSurahResponse {
  code?: number;
  data?: {
    ayahs?: { numberInSurah: number; text: string }[];
  };
}

async function fetchEdition(surahNumber: number, edition: string): Promise<{ numberInSurah: number; text: string }[] | null> {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 12000);
    const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/${edition}`, {
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    if (!res.ok) return null;
    const json = (await res.json()) as AlQuranCloudSurahResponse;
    if (json.code !== 200 || !Array.isArray(json.data?.ayahs)) return null;
    return json.data.ayahs;
  } catch {
    return null;
  }
}

export async function fetchMushafSurah(surahNumber: number): Promise<Partial<MushafRemoteData>> {
  const cached = getCachedMushafData(surahNumber);
  if (cached.arabicByAyah && cached.romanByAyah && cached.urduByAyah) {
    return cached;
  }

  const [indoPakAyahs, romanAyahs, urduAyahs] = await Promise.all([
    cached.arabicByAyah ? Promise.resolve(null) : fetchEdition(surahNumber, 'quran-indoPak'),
    cached.romanByAyah ? Promise.resolve(null) : fetchEdition(surahNumber, 'en.transliteration'),
    cached.urduByAyah ? Promise.resolve(null) : fetchEdition(surahNumber, 'ur.jalandhry'),
  ]);

  const result: Partial<MushafRemoteData> = { ...cached };

  if (indoPakAyahs) {
    const map: Record<number, string> = {};
    for (const a of indoPakAyahs) {
      map[a.numberInSurah] = stripLeadingBismillah(a.text, surahNumber, a.numberInSurah);
    }
    memoryArabicCache.set(surahNumber, map);
    writeCache(`${INDOPAK_CACHE_PREFIX}${surahNumber}`, map);
    result.arabicByAyah = map;
  }

  if (romanAyahs) {
    const map: Record<number, string> = {};
    for (const a of romanAyahs) {
      map[a.numberInSurah] = a.text.replace(/\r?\n/g, ' ').trim();
    }
    memoryRomanCache.set(surahNumber, map);
    writeCache(`${ROMAN_TRANSLIT_PREFIX}${surahNumber}`, map);
    result.romanByAyah = map;
  }

  if (urduAyahs) {
    const map: Record<number, string> = {};
    for (const a of urduAyahs) {
      map[a.numberInSurah] = a.text.replace(/\r?\n/g, ' ').trim();
    }
    memoryUrduCache.set(surahNumber, map);
    writeCache(`${URDU_JALANDHRY_PREFIX}${surahNumber}`, map);
    result.urduByAyah = map;
  }

  return result;
}

/** Display helper for common classical Surah spellings (e.g. Al-Baqarah, Yaa-Seen) */
export function formatSurahDisplayName(surahNumber: number, rawEnglishName: string): string {
  const overrides: Record<number, string> = {
    1: 'Al-Fatihah',
    2: 'Al-Baqarah',
    3: 'Aal-e-Imran',
    9: 'At-Taubah',
    18: 'Al-Kahf',
    36: 'Yaa-Seen',
    55: 'Ar-Rahman',
    67: 'Al-Mulk',
    112: 'Al-Ikhlas',
    113: 'Al-Falaq',
    114: 'An-Naas',
  };
  return overrides[surahNumber] ?? rawEnglishName;
}

/** Display helper for well-known Surah meanings shown in the Mushaf header subtitle */
export function formatSurahMeaning(surahNumber: number, rawMeaning: string): string {
  const overrides: Record<number, string> = {
    36: 'The Heart of the Quran',
  };
  return overrides[surahNumber] ?? rawMeaning;
}
