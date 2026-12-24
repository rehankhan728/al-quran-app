// Real English Quran translation (Sahih International) fetched on demand and cached in localStorage for offline use.

const KEY_PREFIX = 'aqk_en_surah_v1_';

export function getCachedEnglishSurah(surahNumber: number): Record<number, string> | null {
  try {
    const raw = localStorage.getItem(`${KEY_PREFIX}${surahNumber}`);
    if (raw) return JSON.parse(raw) as Record<number, string>;
  } catch {
    // ignore storage errors
  }
  return null;
}

export async function fetchEnglishSurah(surahNumber: number): Promise<Record<number, string> | null> {
  const cached = getCachedEnglishSurah(surahNumber);
  if (cached) return cached;

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return null;
  }

  try {
    const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}/en.sahih`);
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: { ayahs?: { numberInSurah: number; text: string }[] };
    };
    const ayahs = json.data?.ayahs;
    if (!ayahs || !Array.isArray(ayahs)) return null;
    const map: Record<number, string> = {};
    for (const a of ayahs) {
      map[a.numberInSurah] = a.text;
    }
    try {
      localStorage.setItem(`${KEY_PREFIX}${surahNumber}`, JSON.stringify(map));
    } catch {
      // ignore quota errors
    }
    return map;
  } catch {
    return null;
  }
}
