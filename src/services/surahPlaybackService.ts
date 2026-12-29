// Al Quran Cloud exact audio-URL loader and offline cache manager for Surah Reader.
// Always uses each ayah's returned `audio` URL field directly — never guesses URLs.

import {
  cacheAudioUrl,
  isAudioCached,
  QURAN_AUDIO_CACHE,
} from './audioEngine';

export type SurahAudioEdition = 'ar.alafasy' | 'ur.khan' | 'en.walk';
export type SurahAudioMode = 'arabic' | 'urdu' | 'arabic-urdu' | 'teeno';
export type PlaybackVoiceGender = 'male' | 'female';
export type ActiveAudioTrack = 'arabic' | 'urdu' | 'english' | null;

const KEY_AUDIO_MODE = 'aqk_surah_audio_mode_v1';
const KEY_VOICE_GENDER = 'aqk_surah_voice_gender_v1';
const KEY_REPEAT_AYAH = 'aqk_surah_repeat_ayah_v1';
const AUDIO_URL_MAP_CACHE_PREFIX = 'aqk_audio_urls_v1_';

interface AlQuranCloudAudioResponse {
  code?: number;
  data?: {
    ayahs?: {
      numberInSurah: number;
      audio?: string;
    }[];
  };
}

const memoryEditionUrls = new Map<string, Record<number, string>>();

function makeCacheKey(surahNumber: number, edition: SurahAudioEdition): string {
  return `${edition}:${surahNumber}`;
}

function readLocalMap(storageKey: string): Record<number, string> | null {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Record<number, string>;
    if (parsed && typeof parsed === 'object') return parsed;
  } catch {
    // ignore storage errors
  }
  return null;
}

function writeLocalMap(storageKey: string, map: Record<number, string>): void {
  try {
    localStorage.setItem(storageKey, JSON.stringify(map));
  } catch {
    // ignore quota errors
  }
}

export function loadSavedAudioMode(): SurahAudioMode {
  try {
    const raw = localStorage.getItem(KEY_AUDIO_MODE);
    if (raw === 'arabic' || raw === 'urdu' || raw === 'arabic-urdu' || raw === 'teeno') {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 'arabic-urdu';
}

export function saveAudioMode(mode: SurahAudioMode): void {
  try {
    localStorage.setItem(KEY_AUDIO_MODE, mode);
  } catch {
    // ignore storage errors
  }
}

export function loadSavedVoiceGender(): PlaybackVoiceGender {
  try {
    const raw = localStorage.getItem(KEY_VOICE_GENDER);
    if (raw === 'male' || raw === 'female') {
      return raw;
    }
  } catch {
    // ignore storage errors
  }
  return 'male';
}

export function saveVoiceGender(gender: PlaybackVoiceGender): void {
  try {
    localStorage.setItem(KEY_VOICE_GENDER, gender);
  } catch {
    // ignore storage errors
  }
}

export function loadSavedRepeatAyah(): boolean {
  try {
    return localStorage.getItem(KEY_REPEAT_AYAH) === '1';
  } catch {
    // ignore storage errors
  }
  return false;
}

export function saveRepeatAyah(enabled: boolean): void {
  try {
    localStorage.setItem(KEY_REPEAT_AYAH, enabled ? '1' : '0');
  } catch {
    // ignore storage errors
  }
}

export function getCachedEditionAudioUrls(
  surahNumber: number,
  edition: SurahAudioEdition
): Record<number, string> | null {
  const memKey = makeCacheKey(surahNumber, edition);
  const fromMem = memoryEditionUrls.get(memKey);
  if (fromMem) return fromMem;

  const storageKey = `${AUDIO_URL_MAP_CACHE_PREFIX}${edition}_${surahNumber}`;
  const fromStorage = readLocalMap(storageKey);
  if (fromStorage) {
    memoryEditionUrls.set(memKey, fromStorage);
    return fromStorage;
  }
  return null;
}

/**
 * Fetches exact ayah audio URLs from Al Quran Cloud API:
 * https://api.alquran.cloud/v1/surah/{surahNumber}/{edition}
 * Always returns each ayah's `audio` field URL directly without guessing.
 */
export async function fetchEditionAudioUrls(
  surahNumber: number,
  edition: SurahAudioEdition
): Promise<Record<number, string> | null> {
  const cached = getCachedEditionAudioUrls(surahNumber, edition);
  if (cached && Object.keys(cached).length > 0) return cached;

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return null;
  }

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 14000);
    const res = await fetch(
      `https://api.alquran.cloud/v1/surah/${surahNumber}/${edition}`,
      { signal: controller.signal }
    );
    window.clearTimeout(timer);
    if (!res.ok) return null;

    const json = (await res.json()) as AlQuranCloudAudioResponse;
    if (json.code !== 200 || !Array.isArray(json.data?.ayahs)) return null;

    const map: Record<number, string> = {};
    for (const a of json.data.ayahs) {
      if (a && typeof a.numberInSurah === 'number' && typeof a.audio === 'string' && a.audio.trim()) {
        map[a.numberInSurah] = a.audio.trim();
      }
    }
    if (Object.keys(map).length === 0) return null;

    memoryEditionUrls.set(makeCacheKey(surahNumber, edition), map);
    writeLocalMap(`${AUDIO_URL_MAP_CACHE_PREFIX}${edition}_${surahNumber}`, map);
    return map;
  } catch {
    return null;
  }
}

export function getEditionsForMode(
  mode: SurahAudioMode,
  voiceGender: PlaybackVoiceGender
): SurahAudioEdition[] {
  const includeUrduAudio = voiceGender === 'male';
  switch (mode) {
    case 'arabic':
      return ['ar.alafasy'];
    case 'urdu':
      return includeUrduAudio ? ['ur.khan'] : [];
    case 'arabic-urdu':
      return includeUrduAudio ? ['ar.alafasy', 'ur.khan'] : ['ar.alafasy'];
    case 'teeno':
      return includeUrduAudio
        ? ['ar.alafasy', 'ur.khan', 'en.walk']
        : ['ar.alafasy', 'en.walk'];
  }
}

export async function checkSurahModeCached(
  surahNumber: number,
  totalAyahs: number,
  mode: SurahAudioMode,
  voiceGender: PlaybackVoiceGender
): Promise<boolean> {
  const editions = getEditionsForMode(mode, voiceGender);
  if (editions.length === 0) return true;

  for (const edition of editions) {
    const urlMap = getCachedEditionAudioUrls(surahNumber, edition);
    if (!urlMap) return false;
    for (let i = 1; i <= totalAyahs; i++) {
      const url = urlMap[i];
      if (!url) return false;
      const ok = await isAudioCached(url, QURAN_AUDIO_CACHE);
      if (!ok) return false;
    }
  }
  return true;
}

export async function downloadSurahModeOffline(
  surahNumber: number,
  totalAyahs: number,
  mode: SurahAudioMode,
  voiceGender: PlaybackVoiceGender,
  onProgress: (done: number, total: number) => void,
  signal?: AbortSignal
): Promise<{ success: boolean; saved: number; total: number }> {
  const editions = getEditionsForMode(mode, voiceGender);
  if (editions.length === 0) {
    onProgress(1, 1);
    return { success: true, saved: 1, total: 1 };
  }

  const maps = await Promise.all(
    editions.map(async (ed) => ({
      ed,
      map: await fetchEditionAudioUrls(surahNumber, ed),
    }))
  );

  const urls: string[] = [];
  for (const entry of maps) {
    if (!entry.map) {
      return { success: false, saved: 0, total: 0 };
    }
    for (let i = 1; i <= totalAyahs; i++) {
      const u = entry.map[i];
      if (u) urls.push(u);
    }
  }

  const total = urls.length;
  if (total === 0) return { success: false, saved: 0, total: 0 };

  let done = 0;
  let saved = 0;
  onProgress(0, total);

  for (const url of urls) {
    if (signal?.aborted) break;
    const already = await isAudioCached(url, QURAN_AUDIO_CACHE);
    if (already) {
      saved++;
    } else {
      const ok = await cacheAudioUrl(url, QURAN_AUDIO_CACHE);
      if (ok) saved++;
    }
    done++;
    onProgress(done, total);
  }

  return { success: saved === total, saved, total };
}

/** Picks the best available female Urdu voice from device Text-to-Speech. */
export function pickFemaleUrduVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices() || [];
  if (voices.length === 0) return null;

  const isFemaleName = (name: string) =>
    /female|woman|girl|uzma|ayesha|fatima|zoya|salma|sara|nazia|hina|swara|heera|kalpana|lekha|veena|samantha|zira|karen|tessa|moira|aria|jenny|ava|emma|google\s*اردو/i.test(
      name
    );

  const urduVoices = voices.filter(
    (v) =>
      v.lang.toLowerCase().startsWith('ur') ||
      /urdu/i.test(v.name)
  );
  if (urduVoices.length > 0) {
    const femaleUrdu = urduVoices.find((v) => isFemaleName(v.name));
    return femaleUrdu ?? urduVoices[0];
  }

  // Soft fallback to Hindi/South-Asian female voice if Urdu isn't installed on device
  const hiFemale = voices.find(
    (v) => v.lang.toLowerCase().startsWith('hi') && isFemaleName(v.name)
  );
  if (hiFemale) return hiFemale;

  return voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ?? null;
}

export const MODE_OPTIONS: { id: SurahAudioMode; label: string }[] = [
  { id: 'arabic', label: 'ARABIC' },
  { id: 'urdu', label: 'URDU' },
  { id: 'arabic-urdu', label: 'ARABIC + URDU' },
  { id: 'teeno', label: 'TEENO' },
];
