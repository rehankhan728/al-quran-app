// Real human audio engine — ZERO AI/robotic SpeechSynthesis voice anywhere.
// Uses Qari Mishary Rashid Alafasy recordings, real word-by-word timestamp slicing,
// and real human reciter Dua recordings with automatic Cache API offline saving.

import { getEveryAyahAudioUrl } from '../data/qaris';
import { getWordTeacherById } from '../data/wordTeachers';
import type { QariId, SurahSegments, WordRepeatCount, WordTeacherId } from '../types';
import { stripDiacritics } from '../utils/arabicRomanUrdu';

export const QURAN_AUDIO_CACHE = 'quran-audio-v1';
export const QURAN_WBW_CACHE = 'quran-wbw-audio-v1';
export const DUA_AUDIO_CACHE = 'dua-audio-v2';
const LEGACY_DUA_AUDIO_CACHE = 'dua-audio-v1';
const MIN_VALID_AUDIO_BYTES = 4096;

export function getAyahAudioUrl(
  globalAyahNumber: number,
  qariId: QariId = 'alafasy',
  surahNumber?: number,
  ayahNumber?: number
): string {
  if (qariId !== 'alafasy' && surahNumber && ayahNumber) {
    return getEveryAyahAudioUrl(qariId, surahNumber, ayahNumber);
  }
  return `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${globalAyahNumber}.mp3`;
}

// Verified Qari Mishary Alafasy word-by-word recordings for common Arabic words appearing in Duas
const COMMON_DUA_WORD_QARI_URLS: Record<string, string> = {
  'بسم': 'https://audio.qurancdn.com/wbw/001_001_001.mp3',
  'الله': 'https://audio.qurancdn.com/wbw/001_001_002.mp3',
  'الرحمن': 'https://audio.qurancdn.com/wbw/001_001_003.mp3',
  'الرحيم': 'https://audio.qurancdn.com/wbw/001_001_004.mp3',
  'الحمد': 'https://audio.qurancdn.com/wbw/001_002_001.mp3',
  'لله': 'https://audio.qurancdn.com/wbw/001_002_002.mp3',
  'رب': 'https://audio.qurancdn.com/wbw/001_002_003.mp3',
  'العالمين': 'https://audio.qurancdn.com/wbw/001_002_004.mp3',
  'اللهم': 'https://audio.qurancdn.com/wbw/003_026_002.mp3',
  'على': 'https://audio.qurancdn.com/wbw/002_005_002.mp3',
  'وعلى': 'https://audio.qurancdn.com/wbw/002_007_004.mp3',
  'في': 'https://audio.qurancdn.com/wbw/002_002_006.mp3',
  'فيه': 'https://audio.qurancdn.com/wbw/002_002_006.mp3',
  'فيها': 'https://audio.qurancdn.com/wbw/002_025_014.mp3',
  'وفي': 'https://audio.qurancdn.com/wbw/002_164_009.mp3',
  'كل': 'https://audio.qurancdn.com/wbw/002_020_018.mp3',
  'لا': 'https://audio.qurancdn.com/wbw/002_002_003.mp3',
  'ولا': 'https://audio.qurancdn.com/wbw/001_007_006.mp3',
  'الا': 'https://audio.qurancdn.com/wbw/002_009_006.mp3',
  'من': 'https://audio.qurancdn.com/wbw/002_004_005.mp3',
  'ما': 'https://audio.qurancdn.com/wbw/002_004_004.mp3',
  'وما': 'https://audio.qurancdn.com/wbw/002_004_007.mp3',
  'الذي': 'https://audio.qurancdn.com/wbw/002_017_003.mp3',
  'سبحان': 'https://audio.qurancdn.com/wbw/017_001_001.mp3',
  'سبحانك': 'https://audio.qurancdn.com/wbw/002_032_002.mp3',
  'اني': 'https://audio.qurancdn.com/wbw/002_030_010.mp3',
  'انا': 'https://audio.qurancdn.com/wbw/002_012_003.mp3',
  'ان': 'https://audio.qurancdn.com/wbw/002_006_001.mp3',
  'حتى': 'https://audio.qurancdn.com/wbw/002_055_006.mp3',
  'عليه': 'https://audio.qurancdn.com/wbw/002_037_006.mp3',
  'عليهم': 'https://audio.qurancdn.com/wbw/001_007_003.mp3',
  'الى': 'https://audio.qurancdn.com/wbw/002_014_008.mp3',
  'لنا': 'https://audio.qurancdn.com/wbw/002_032_004.mp3',
  'له': 'https://audio.qurancdn.com/wbw/002_025_011.mp3',
  'يا': 'https://audio.qurancdn.com/wbw/002_021_001.mp3',
  'هذا': 'https://audio.qurancdn.com/wbw/002_025_019.mp3',
  'هذه': 'https://audio.qurancdn.com/wbw/002_035_009.mp3',
  'بعد': 'https://audio.qurancdn.com/wbw/002_027_005.mp3',
  'ربنا': 'https://audio.qurancdn.com/wbw/002_127_007.mp3',
  'رحمتك': 'https://audio.qurancdn.com/wbw/003_008_009.mp3',
  'علما': 'https://audio.qurancdn.com/wbw/020_114_009.mp3',
  'والارض': 'https://audio.qurancdn.com/wbw/002_022_005.mp3',
  'السموات': 'https://audio.qurancdn.com/wbw/002_029_011.mp3',
  'يوم': 'https://audio.qurancdn.com/wbw/001_004_002.mp3',
  'القيامة': 'https://audio.qurancdn.com/wbw/002_085_018.mp3',
  'ساعة': 'https://audio.qurancdn.com/wbw/007_034_009.mp3',
  'كن': 'https://audio.qurancdn.com/wbw/002_117_010.mp3',
  'قل': 'https://audio.qurancdn.com/wbw/112_001_001.mp3',
  'هو': 'https://audio.qurancdn.com/wbw/112_001_002.mp3',
  'برحمتك': 'https://audio.qurancdn.com/wbw/007_151_007.mp3',
  'اغفر': 'https://audio.qurancdn.com/wbw/002_286_025.mp3',
  'لي': 'https://audio.qurancdn.com/wbw/002_152_004.mp3',
  'بالله': 'https://audio.qurancdn.com/wbw/002_008_006.mp3',
  'خير': 'https://audio.qurancdn.com/wbw/002_054_017.mp3',
  'صراط': 'https://audio.qurancdn.com/wbw/001_007_001.mp3',
  'سورة': 'https://audio.qurancdn.com/wbw/024_001_001.mp3',
  'القدر': 'https://audio.qurancdn.com/wbw/097_001_005.mp3',
  'ليلة': 'https://audio.qurancdn.com/wbw/097_001_004.mp3',
  'محمد': 'https://audio.qurancdn.com/wbw/003_144_002.mp3',
  'صلي': 'https://audio.qurancdn.com/wbw/033_056_008.mp3',
  'وسلم': 'https://audio.qurancdn.com/wbw/033_056_010.mp3',
  'ابراهيم': 'https://audio.qurancdn.com/wbw/002_124_003.mp3',
  'علي': 'https://audio.qurancdn.com/wbw/002_005_002.mp3',
  'الحسن': 'https://audio.qurancdn.com/wbw/002_083_012.mp3',
  'كثير': 'https://audio.qurancdn.com/wbw/002_109_004.mp3',
  'طويلا': 'https://audio.qurancdn.com/wbw/004_092_015.mp3',
  'نصيرا': 'https://audio.qurancdn.com/wbw/004_045_011.mp3',
  'وليا': 'https://audio.qurancdn.com/wbw/004_045_007.mp3',
  'دليلا': 'https://audio.qurancdn.com/wbw/025_045_014.mp3',
  'ارحمهما': 'https://audio.qurancdn.com/wbw/017_024_008.mp3',
  'كما': 'https://audio.qurancdn.com/wbw/017_024_009.mp3',
  'صغيرا': 'https://audio.qurancdn.com/wbw/017_024_011.mp3',
  'سخر': 'https://audio.qurancdn.com/wbw/043_013_009.mp3',
  'مسلمين': 'https://audio.qurancdn.com/wbw/002_132_017.mp3',
  'توكلت': 'https://audio.qurancdn.com/wbw/010_071_016.mp3',
  'قوة': 'https://audio.qurancdn.com/wbw/018_039_013.mp3',
  'حول': 'https://audio.qurancdn.com/wbw/002_017_009.mp3',
  'زدني': 'https://audio.qurancdn.com/wbw/020_114_008.mp3',
  'العظيم': 'https://audio.qurancdn.com/wbw/002_255_050.mp3',
  'الحكيم': 'https://audio.qurancdn.com/wbw/002_032_009.mp3',
  'الغفور': 'https://audio.qurancdn.com/wbw/002_173_018.mp3',
};

export function getRealDuaWordQariUrl(arabicWord: string): string | null {
  const bare = stripDiacritics(arabicWord);
  if (COMMON_DUA_WORD_QARI_URLS[bare]) return COMMON_DUA_WORD_QARI_URLS[bare];
  // Check without leading waw/fa if common
  if ((bare.startsWith('و') || bare.startsWith('ف')) && bare.length > 2) {
    const sub = bare.slice(1);
    if (COMMON_DUA_WORD_QARI_URLS[sub]) return COMMON_DUA_WORD_QARI_URLS[sub];
  }
  return null;
}

function isValidMp3Header(bytes: Uint8Array): boolean {
  if (bytes.length < 3) return false;
  // ID3v2 tag ("ID3")
  if (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) return true;
  // MPEG audio frame sync (11 set bits: 0xFF followed by 0xE0..0xFF)
  if (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0) return true;
  // Allow rare leading zero padding followed by MPEG sync within first 16 bytes
  for (let i = 0; i + 1 < Math.min(bytes.length, 16); i++) {
    if (bytes[i] === 0xff && (bytes[i + 1] & 0xe0) === 0xe0) return true;
  }
  return false;
}

function isNonAudioContentType(ct: string): boolean {
  const lower = ct.toLowerCase();
  return (
    lower.includes('text/html') ||
    lower.includes('application/json') ||
    lower.includes('text/plain') ||
    lower.includes('application/xml')
  );
}

/**
 * Deletes the legacy Workbox-shared 'dua-audio-v1' cache which could contain
 * unplayable status-0 opaque responses that falsely showed "Saved offline".
 */
export async function cleanupLegacyDuaCache(): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    await caches.delete(LEGACY_DUA_AUDIO_CACHE);
  } catch {
    // ignore
  }
}

export async function removeCachedAudio(
  url: string,
  cacheName: string = DUA_AUDIO_CACHE
): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    const cache = await caches.open(cacheName);
    await cache.delete(url);
  } catch {
    // ignore
  }
}

/**
 * Fast header-based verification that a cached audio response is genuine,
 * non-opaque, HTTP 200, and non-empty. Deletes corrupt/opaque entries.
 */
export async function isAudioCached(
  url: string,
  cacheName: string = QURAN_AUDIO_CACHE
): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  try {
    const cache = await caches.open(cacheName);
    const match = await cache.match(url);
    if (!match) return false;

    if (match.type === 'opaque' || match.type === 'error' || match.status !== 200) {
      await cache.delete(url);
      return false;
    }

    const ct = match.headers.get('content-type') || '';
    if (ct && isNonAudioContentType(ct)) {
      await cache.delete(url);
      return false;
    }

    if (cacheName === DUA_AUDIO_CACHE) {
      const verifiedFlag = match.headers.get('x-verified-audio') === '1';
      const contentLen = Number(match.headers.get('content-length') || '0');
      if (!verifiedFlag && (!ct.toLowerCase().includes('audio') || contentLen < MIN_VALID_AUDIO_BYTES)) {
        await cache.delete(url);
        return false;
      }
      if (contentLen > 0 && contentLen < MIN_VALID_AUDIO_BYTES) {
        await cache.delete(url);
        return false;
      }
    }

    return true;
  } catch {
    return false;
  }
}

export async function cacheAudioUrl(
  url: string,
  cacheName: string = QURAN_AUDIO_CACHE
): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  try {
    const cache = await caches.open(cacheName);
    const existing = await isAudioCached(url, cacheName);
    if (existing) return true;
    const response = await fetch(url, { mode: 'cors' });
    if (!response.ok || response.status !== 200 || response.type === 'opaque') {
      return false;
    }
    const ct = response.headers.get('content-type') || '';
    if (ct && isNonAudioContentType(ct)) {
      return false;
    }
    await cache.put(url, response.clone());
    return true;
  } catch {
    return false;
  }
}

/**
 * Downloads a real MP3 file with streaming byte-level progress (0..100%),
 * verifies it is complete and has valid MP3 header bytes, and saves it to Cache API.
 * Only resolves true once the entire verified file is persisted offline.
 */
export async function downloadAudioWithProgress(params: {
  url: string;
  cacheName?: string;
  onProgress?: (percent: number, loadedBytes: number, totalBytes: number) => void;
  signal?: AbortSignal;
}): Promise<{ ok: boolean; sizeBytes: number }> {
  const { url, cacheName = DUA_AUDIO_CACHE, onProgress, signal } = params;
  if (typeof caches === 'undefined') {
    throw new Error('Offline storage is browser mein available nahi hai.');
  }

  onProgress?.(0, 0, 0);

  const response = await fetch(url, {
    mode: 'cors',
    cache: 'no-store',
    signal,
  });

  if (!response.ok || response.status !== 200 || response.type === 'opaque') {
    throw new Error(`HTTP ${response.status}`);
  }

  const ct = response.headers.get('content-type') || '';
  if (ct && isNonAudioContentType(ct)) {
    throw new Error('Server ne audio file nahi bheji.');
  }

  const totalBytes = Number(response.headers.get('content-length') || '0');
  const reader = response.body?.getReader();

  let finalBlob: Blob;
  if (reader) {
    const chunks: Uint8Array[] = [];
    let receivedBytes = 0;
    let lastReportedPct = -1;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value && value.byteLength > 0) {
        chunks.push(value);
        receivedBytes += value.byteLength;
        if (totalBytes > 0) {
          const pct = Math.min(99, Math.round((receivedBytes / totalBytes) * 100));
          if (pct !== lastReportedPct) {
            lastReportedPct = pct;
            onProgress?.(pct, receivedBytes, totalBytes);
          }
        } else if (receivedBytes > 0) {
          // Unknown length — report smooth advancing estimate up to 95%
          const pct = Math.min(95, Math.round((receivedBytes / (receivedBytes + 512_000)) * 100));
          if (pct !== lastReportedPct) {
            lastReportedPct = pct;
            onProgress?.(pct, receivedBytes, 0);
          }
        }
      }
    }

    if (receivedBytes < MIN_VALID_AUDIO_BYTES) {
      throw new Error('Downloaded file khali ya adhoori hai.');
    }
    if (totalBytes > 0 && receivedBytes !== totalBytes) {
      throw new Error('Download adhoora reh gaya — dobara try karein.');
    }

    // Verify first bytes are a real MP3 file
    if (!isValidMp3Header(chunks[0])) {
      throw new Error('Valid MP3 recording nahi mili.');
    }

    const blobParts: BlobPart[] = chunks.map(
      (c) => new Uint8Array(c.buffer.slice(c.byteOffset, c.byteOffset + c.byteLength)) as BlobPart
    );
    finalBlob = new Blob(blobParts, { type: 'audio/mpeg' });
  } else {
    const ab = await response.arrayBuffer();
    if (ab.byteLength < MIN_VALID_AUDIO_BYTES) {
      throw new Error('Downloaded file khali ya adhoori hai.');
    }
    if (totalBytes > 0 && ab.byteLength !== totalBytes) {
      throw new Error('Download adhoora reh gaya — dobara try karein.');
    }
    if (!isValidMp3Header(new Uint8Array(ab.slice(0, 16)))) {
      throw new Error('Valid MP3 recording nahi mili.');
    }
    finalBlob = new Blob([ab], { type: 'audio/mpeg' });
  }

  const cache = await caches.open(cacheName);
  const storedResponse = new Response(finalBlob, {
    status: 200,
    statusText: 'OK',
    headers: {
      'Content-Type': 'audio/mpeg',
      'Content-Length': String(finalBlob.size),
      'X-Verified-Audio': '1',
    },
  });
  await cache.put(url, storedResponse);
  onProgress?.(100, finalBlob.size, finalBlob.size);

  return { ok: true, sizeBytes: finalBlob.size };
}

export async function getCachedAudioObjectUrl(
  url: string,
  cacheName: string
): Promise<string | null> {
  if (typeof caches === 'undefined') return null;
  try {
    const cache = await caches.open(cacheName);
    const match = await cache.match(url);
    if (!match) return null;

    if (match.type === 'opaque' || match.type === 'error' || match.status !== 200) {
      await cache.delete(url);
      return null;
    }

    const ct = match.headers.get('content-type') || '';
    if (ct && isNonAudioContentType(ct)) {
      await cache.delete(url);
      return null;
    }

    const blob = await match.blob();
    if (blob.size < MIN_VALID_AUDIO_BYTES) {
      await cache.delete(url);
      return null;
    }

    if (cacheName === DUA_AUDIO_CACHE) {
      const head = new Uint8Array(await blob.slice(0, 16).arrayBuffer());
      if (!isValidMp3Header(head)) {
        await cache.delete(url);
        return null;
      }
    }

    const typedBlob =
      blob.type && blob.type.startsWith('audio/')
        ? blob
        : new Blob([blob], { type: 'audio/mpeg' });
    return URL.createObjectURL(typedBlob);
  } catch {
    return null;
  }
}

// Persistent singleton audio elements for zero-latency chapter timestamp slicing
let segmentAudioEl: HTMLAudioElement | null = null;
let segmentAudioSrc = '';
let segmentStopTimer: number | null = null;
let activeWordAudio: HTMLAudioElement | null = null;
let activeWordObjUrl: string | null = null;
let wordSessionSeq = 0;
let wordRepeatTimer: number | null = null;

// In-memory cache of exact per-word QDC millisecond segments keyed by `${qdcRecitationId}:${surahNumber}`
const teacherSegmentsCache = new Map<string, SurahSegments>();

export function stopWordAudio(): void {
  wordSessionSeq += 1;
  if (wordRepeatTimer !== null) {
    window.clearTimeout(wordRepeatTimer);
    wordRepeatTimer = null;
  }
  if (segmentStopTimer !== null) {
    window.clearInterval(segmentStopTimer);
    segmentStopTimer = null;
  }
  if (segmentAudioEl) {
    segmentAudioEl.pause();
  }
  if (activeWordAudio) {
    activeWordAudio.pause();
    activeWordAudio.currentTime = 0;
    activeWordAudio = null;
  }
  if (activeWordObjUrl) {
    URL.revokeObjectURL(activeWordObjUrl);
    activeWordObjUrl = null;
  }
}

export function isWordAudioPlaying(): boolean {
  return Boolean(
    wordRepeatTimer !== null ||
    (activeWordAudio && !activeWordAudio.paused) ||
    (segmentAudioEl && !segmentAudioEl.paused)
  );
}

/**
 * Slices Qari Mishary Rashid Alafasy's REAL Surah recording using exact word-by-word
 * millisecond timestamps [startMs, endMs] from public/data/segments/{surah}.json.
 * Falls back ONLY to the real Qari word-by-word MP3 (audio.qurancdn.com/wbw/...) — NEVER AI voice.
 */
export async function playQariWordByTimestamp(params: {
  surahSegments: SurahSegments | null;
  ayahNumber: number;
  wordOrdinal1: number; // 1-based index among clickable words (matches QDC segments)
  fallbackWbwUrl: string;
  onStatus?: (msg: string | null) => void;
  onDone?: () => void;
}): Promise<void> {
  const { surahSegments, ayahNumber, wordOrdinal1, fallbackWbwUrl, onStatus, onDone } = params;
  stopWordAudio();
  onStatus?.(null);

  const playRealWbwFallback = async () => {
    try {
      const cached = await getCachedAudioObjectUrl(fallbackWbwUrl, QURAN_WBW_CACHE);
      const src = cached || fallbackWbwUrl;
      if (cached) activeWordObjUrl = cached;
      const audio = new Audio(src);
      activeWordAudio = audio;
      audio.onended = () => onDone?.();
      audio.onerror = () => {
        onStatus?.('Is lafz ki Qari recording save nahi hai — ek dafa internet se tap karein.');
        onDone?.();
      };
      await audio.play();
      if (!cached) {
        void cacheAudioUrl(fallbackWbwUrl, QURAN_WBW_CACHE);
      }
    } catch {
      onStatus?.('Is lafz ki Qari recording save nahi hai — ek dafa internet se tap karein.');
      onDone?.();
    }
  };

  // Look up exact Qari Mishary Alafasy timestamp segment for this word
  const verseTiming = surahSegments?.verses?.[String(ayahNumber)];
  const segment = verseTiming?.[2]?.find((seg) => seg[0] === wordOrdinal1);

  if (surahSegments?.audioUrl && segment && segment.length >= 3) {
    const startSec = Math.max(0, segment[1] / 1000 - 0.03);
    const endSec = segment[2] / 1000 + 0.04;

    if (endSec > startSec) {
      try {
        const targetUrl = surahSegments.audioUrl;
        if (!segmentAudioEl || segmentAudioSrc !== targetUrl) {
          const cachedChapter = await getCachedAudioObjectUrl(targetUrl, QURAN_AUDIO_CACHE);
          segmentAudioEl = new Audio();
          segmentAudioEl.preload = 'auto';
          segmentAudioEl.crossOrigin = 'anonymous';
          segmentAudioEl.src = cachedChapter || targetUrl;
          segmentAudioSrc = targetUrl;
        }

        const audio = segmentAudioEl;

        await new Promise<void>((resolve, reject) => {
          const onReady = () => {
            audio.removeEventListener('canplay', onReady);
            audio.removeEventListener('seeked', onReady);
            audio.removeEventListener('error', onErr);
            resolve();
          };
          const onErr = () => {
            audio.removeEventListener('canplay', onReady);
            audio.removeEventListener('seeked', onReady);
            audio.removeEventListener('error', onErr);
            reject(new Error('seek error'));
          };

          if (audio.readyState >= 1) {
            audio.addEventListener('seeked', onReady, { once: true });
            audio.addEventListener('error', onErr, { once: true });
            audio.currentTime = startSec;
            // Safety resolve in case seeked already completed
            setTimeout(() => {
              audio.removeEventListener('seeked', onReady);
              resolve();
            }, 350);
          } else {
            audio.addEventListener('canplay', () => {
              try {
                audio.currentTime = startSec;
                resolve();
              } catch (err) {
                reject(err);
              }
            }, { once: true });
            audio.addEventListener('error', onErr, { once: true });
            audio.load();
          }
        });

        await audio.play();

        segmentStopTimer = window.setInterval(() => {
          if (!segmentAudioEl || segmentAudioEl.paused) {
            if (segmentStopTimer !== null) {
              window.clearInterval(segmentStopTimer);
              segmentStopTimer = null;
            }
            return;
          }
          if (segmentAudioEl.currentTime >= endSec) {
            segmentAudioEl.pause();
            if (segmentStopTimer !== null) {
              window.clearInterval(segmentStopTimer);
              segmentStopTimer = null;
            }
            onDone?.();
          }
        }, 18);
        return;
      } catch {
        // If chapter Range stream is unavailable offline, fall through to cached real Qari word MP3
        await playRealWbwFallback();
        return;
      }
    }
  }

  // Real Qari word-by-word MP3 (NO AI voice)
  await playRealWbwFallback();
}

/**
 * Plays a real human recording for a Dua word (mapped to real Qari WBW recording when available,
 * or seeks gently inside the real human Dua recording when provided — NEVER AI voice).
 */
export async function playRealDuaWord(params: {
  arabicWord: string;
  duaAudioUrl?: string;
  wordIndex: number;
  totalWords: number;
  onStatus?: (msg: string | null) => void;
  onDone?: () => void;
}): Promise<void> {
  const { arabicWord, duaAudioUrl, wordIndex, totalWords, onStatus, onDone } = params;
  stopWordAudio();
  onStatus?.(null);

  // 1. Exact real Qari Mishary Alafasy word recording if word is in common Quranic dictionary
  const qariWordUrl = getRealDuaWordQariUrl(arabicWord);
  if (qariWordUrl) {
    try {
      const cached = await getCachedAudioObjectUrl(qariWordUrl, QURAN_WBW_CACHE);
      const src = cached || qariWordUrl;
      if (cached) activeWordObjUrl = cached;
      const audio = new Audio(src);
      activeWordAudio = audio;
      audio.onended = () => onDone?.();
      audio.onerror = () => {
        onStatus?.('Is lafz ki asli recording offline save nahi hai — internet se ek dafa tap karein.');
        onDone?.();
      };
      await audio.play();
      if (!cached) {
        void cacheAudioUrl(qariWordUrl, QURAN_WBW_CACHE);
      }
      return;
    } catch {
      // fall through
    }
  }

  // 2. Real human Dua recording slice (short real-voice preview around word position — NO AI voice)
  if (duaAudioUrl && totalWords > 0) {
    try {
      const cached = await getCachedAudioObjectUrl(duaAudioUrl, DUA_AUDIO_CACHE);
      const src = cached || duaAudioUrl;
      if (cached) activeWordObjUrl = cached;
      const audio = new Audio(src);
      audio.preload = 'metadata';
      activeWordAudio = audio;

      await new Promise<void>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('timeout')), 3500);
        audio.addEventListener('loadedmetadata', () => {
          clearTimeout(timer);
          if (audio.duration && Number.isFinite(audio.duration)) {
            const ratio = Math.min(0.95, Math.max(0, wordIndex / Math.max(1, totalWords)));
            audio.currentTime = ratio * audio.duration;
          }
          resolve();
        }, { once: true });
        audio.addEventListener('error', () => {
          clearTimeout(timer);
          reject(new Error('load err'));
        }, { once: true });
      });

      await audio.play();
      segmentStopTimer = window.setInterval(() => {
        if (!activeWordAudio || activeWordAudio.paused) {
          if (segmentStopTimer !== null) {
            window.clearInterval(segmentStopTimer);
            segmentStopTimer = null;
          }
          return;
        }
        // Stop slice after 1.35 seconds so it stays crisp on the tapped word
        if (activeWordAudio.currentTime >= (Math.min(0.95, Math.max(0, wordIndex / Math.max(1, totalWords))) * activeWordAudio.duration) + 1.35) {
          activeWordAudio.pause();
          if (segmentStopTimer !== null) {
            window.clearInterval(segmentStopTimer);
            segmentStopTimer = null;
          }
          onDone?.();
        }
      }, 40);
      return;
    } catch {
      onStatus?.('Asli recording sunne ke liye upar Play button dabayein (internet se save ho jayegi).');
      onDone?.();
      return;
    }
  }

  onStatus?.('Is lafz ki asli audio offline save nahi hai — upar Dua ka Play button dabayein.');
  onDone?.();
}

export async function getSurahCachedCount(globalStart: number, ayahCount: number): Promise<number> {
  if (typeof caches === 'undefined') return 0;
  try {
    const cache = await caches.open(QURAN_AUDIO_CACHE);
    let count = 0;
    for (let i = 0; i < ayahCount; i++) {
      const match = await cache.match(getAyahAudioUrl(globalStart + i));
      if (match) count++;
    }
    return count;
  } catch {
    return 0;
  }
}

/**
 * Plays a real word slice from whichever of the 4 Qaris is selected:
 * - Alafasy: exact millisecond timestamp slicing from QDC segments + WBW MP3 fallback.
 * - Sudais / Muaiqly / Ghamdi: slices THAT selected Qari's real EveryAyah ayah MP3
 *   using proportional word timing hints from the verse segments (ZERO AI voice!).
 */
export async function playSelectedQariWord(params: {
  qariId: QariId;
  surahNumber: number;
  ayahNumber: number;
  surahSegments: SurahSegments | null;
  wordOrdinal1: number;
  totalWordsInAyah: number;
  fallbackWbwUrl: string;
  onStatus?: (msg: string | null) => void;
  onDone?: () => void;
}): Promise<void> {
  const {
    qariId,
    surahNumber,
    ayahNumber,
    surahSegments,
    wordOrdinal1,
    totalWordsInAyah,
    fallbackWbwUrl,
    onStatus,
    onDone,
  } = params;

  if (qariId === 'alafasy') {
    await playQariWordByTimestamp({
      surahSegments,
      ayahNumber,
      wordOrdinal1,
      fallbackWbwUrl,
      onStatus,
      onDone,
    });
    return;
  }

  stopWordAudio();
  onStatus?.(null);

  const qariUrl = getEveryAyahAudioUrl(qariId, surahNumber, ayahNumber);
  try {
    const cached = await getCachedAudioObjectUrl(qariUrl, QURAN_AUDIO_CACHE);
    const src = cached || qariUrl;
    if (cached) activeWordObjUrl = cached;

    const audio = new Audio(src);
    audio.preload = 'auto';
    activeWordAudio = audio;

    // Derive proportional [startRatio, endRatio] inside the ayah from real QDC timing if available
    let startRatio = Math.max(0, (wordOrdinal1 - 1) / Math.max(1, totalWordsInAyah));
    let endRatio = Math.min(1, wordOrdinal1 / Math.max(1, totalWordsInAyah));
    const verseTiming = surahSegments?.verses?.[String(ayahNumber)];
    if (verseTiming && verseTiming[1] > verseTiming[0]) {
      const vStart = verseTiming[0];
      const vDur = Math.max(1, verseTiming[1] - vStart);
      const seg = verseTiming[2]?.find((s) => s[0] === wordOrdinal1);
      if (seg && seg.length >= 3) {
        startRatio = Math.max(0, (seg[1] - vStart) / vDur);
        endRatio = Math.min(1, (seg[2] - vStart) / vDur);
      }
    }

    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('timeout')), 4500);
      audio.addEventListener(
        'loadedmetadata',
        () => {
          clearTimeout(timer);
          if (audio.duration && Number.isFinite(audio.duration)) {
            const startSec = Math.max(0, startRatio * audio.duration - 0.04);
            audio.currentTime = startSec;
          }
          resolve();
        },
        { once: true }
      );
      audio.addEventListener(
        'error',
        () => {
          clearTimeout(timer);
          reject(new Error('load err'));
        },
        { once: true }
      );
    });

    const dur = audio.duration && Number.isFinite(audio.duration) ? audio.duration : 0;
    const stopAtSec = dur > 0 ? Math.min(dur, Math.max(endRatio * dur + 0.08, audio.currentTime + 0.65)) : 0;

    await audio.play();
    if (!cached) {
      void cacheAudioUrl(qariUrl, QURAN_AUDIO_CACHE);
    }

    if (stopAtSec > 0) {
      segmentStopTimer = window.setInterval(() => {
        if (!activeWordAudio || activeWordAudio.paused) {
          if (segmentStopTimer !== null) {
            window.clearInterval(segmentStopTimer);
            segmentStopTimer = null;
          }
          return;
        }
        if (activeWordAudio.currentTime >= stopAtSec) {
          activeWordAudio.pause();
          if (segmentStopTimer !== null) {
            window.clearInterval(segmentStopTimer);
            segmentStopTimer = null;
          }
          onDone?.();
        }
      }, 25);
    }
  } catch {
    onStatus?.('Is Qari ki recording offline save nahi hai — ek dafa internet se Play ya Save Audio karein.');
    onDone?.();
  }
}

async function fetchTeacherSurahSegments(
  recitationId: number,
  surahNumber: number,
  localAlafasySegments: SurahSegments | null
): Promise<SurahSegments | null> {
  const key = `${recitationId}:${surahNumber}`;
  const cached = teacherSegmentsCache.get(key);
  if (cached) return cached;

  // Instant local hit for Alafasy (all 114 Surahs bundled in /public/data/segments/)
  if (recitationId === 7 && localAlafasySegments?.audioUrl) {
    teacherSegmentsCache.set(key, localAlafasySegments);
    return localAlafasySegments;
  }

  try {
    const res = await fetch(
      `https://api.quran.com/api/v4/chapter_recitations/${recitationId}/${surahNumber}?segments=true`,
      { mode: 'cors' }
    );
    if (!res.ok) return null;
    const json = (await res.json()) as {
      audio_file?: {
        audio_url?: string;
        timestamps?: {
          verse_key: string;
          timestamp_from: number;
          timestamp_to: number;
          segments?: number[][];
        }[];
      };
    };
    const audioUrl = json.audio_file?.audio_url;
    const timestamps = json.audio_file?.timestamps;
    if (!audioUrl || !Array.isArray(timestamps)) return null;

    const verses: Record<string, [number, number, [number, number, number][]]> = {};
    for (const row of timestamps) {
      const ayahStr = row.verse_key?.split(':')[1];
      if (!ayahStr || !Array.isArray(row.segments)) continue;
      const cleanSegs: [number, number, number][] = [];
      for (const s of row.segments) {
        if (s.length >= 3 && Number.isFinite(s[0]) && Number.isFinite(s[1]) && Number.isFinite(s[2])) {
          cleanSegs.push([s[0], s[1], s[2]]);
        }
      }
      verses[ayahStr] = [row.timestamp_from, row.timestamp_to, cleanSegs];
    }

    const built: SurahSegments = { audioUrl, verses };
    teacherSegmentsCache.set(key, built);
    return built;
  } catch {
    return null;
  }
}

/**
 * Plays a single tapped Quran word using the selected "Lafz Sikhane Wala Qari" (4 distinct human Ustads)
 * with exact per-word millisecond timestamps across ALL 114 Surahs, repeated 1, 2, or 3 times.
 * Completely independent from main Qari Surah listening and Dua/Ramzan voices.
 */
export async function playWordWithTeacher(params: {
  teacherId: WordTeacherId;
  repeatCount: WordRepeatCount;
  surahNumber: number;
  ayahNumber: number;
  surahSegments: SurahSegments | null;
  wordOrdinal1: number;
  totalWordsInAyah: number;
  fallbackWbwUrl: string;
  onStatus?: (msg: string | null) => void;
  onDone?: () => void;
}): Promise<void> {
  const {
    teacherId,
    repeatCount,
    surahNumber,
    ayahNumber,
    surahSegments,
    wordOrdinal1,
    totalWordsInAyah,
    fallbackWbwUrl,
    onStatus,
    onDone,
  } = params;

  stopWordAudio();
  const sessionId = wordSessionSeq;
  onStatus?.(null);

  const teacher = getWordTeacherById(teacherId);
  const teacherSegments = await fetchTeacherSurahSegments(
    teacher.qdcRecitationId,
    surahNumber,
    surahSegments
  );
  if (sessionId !== wordSessionSeq) return;

  const playOneSlice = async (
    audioSrc: string,
    startSec: number,
    endSec: number,
    playbackRate: number
  ): Promise<boolean> => {
    if (sessionId !== wordSessionSeq) return false;
    try {
      const audio = segmentAudioEl && segmentAudioSrc === audioSrc
        ? segmentAudioEl
        : new Audio();
      if (audio !== segmentAudioEl) {
        if (segmentAudioEl) {
          segmentAudioEl.pause();
        }
        audio.preload = 'auto';
        audio.crossOrigin = 'anonymous';
        audio.src = audioSrc;
        segmentAudioEl = audio;
        segmentAudioSrc = audioSrc;
      }

      audio.playbackRate = playbackRate;

      await new Promise<void>((resolve, reject) => {
        const timer = window.setTimeout(() => reject(new Error('timeout')), 6500);
        const finishReady = () => {
          window.clearTimeout(timer);
          if (sessionId !== wordSessionSeq) {
            resolve();
            return;
          }
          try {
            audio.currentTime = Math.max(0, startSec);
          } catch {
            // ignore seek error before metadata
          }
          resolve();
        };
        if (audio.readyState >= 1) {
          finishReady();
        } else {
          audio.addEventListener('loadedmetadata', finishReady, { once: true });
          audio.addEventListener(
            'error',
            () => {
              window.clearTimeout(timer);
              reject(new Error('load err'));
            },
            { once: true }
          );
          audio.load();
        }
      });

      if (sessionId !== wordSessionSeq) return false;
      await audio.play();
      if (sessionId !== wordSessionSeq) {
        audio.pause();
        return false;
      }

      await new Promise<void>((resolve) => {
        const done = () => {
          if (segmentStopTimer !== null) {
            window.clearInterval(segmentStopTimer);
            segmentStopTimer = null;
          }
          audio.pause();
          resolve();
        };
        segmentStopTimer = window.setInterval(() => {
          if (sessionId !== wordSessionSeq || audio.paused) {
            done();
            return;
          }
          if (audio.currentTime >= endSec) {
            done();
          }
        }, 16);
      });

      return true;
    } catch {
      return false;
    }
  };

  // Resolve exact millisecond word range from the selected teacher's QDC timestamps
  const verseRow = teacherSegments?.verses?.[String(ayahNumber)];
  const exactSeg = verseRow?.[2]?.find((s) => s[0] === wordOrdinal1);

  if (teacherSegments?.audioUrl && exactSeg && exactSeg[2] > exactSeg[1]) {
    // Tight word boundary: start 25ms early, stop 35ms late so ONLY that single word plays cleanly
    const startSec = Math.max(0, exactSeg[1] / 1000 - 0.025);
    const endSec = Math.max(startSec + 0.18, exactSeg[2] / 1000 + 0.035);

    for (let rep = 0; rep < repeatCount; rep++) {
      if (sessionId !== wordSessionSeq) return;
      const ok = await playOneSlice(teacherSegments.audioUrl, startSec, endSec, teacher.playbackRate);
      if (!ok) break;
      if (rep < repeatCount - 1 && sessionId === wordSessionSeq) {
        await new Promise<void>((resolve) => {
          wordRepeatTimer = window.setTimeout(() => {
            wordRepeatTimer = null;
            resolve();
          }, 420);
        });
      }
    }
    if (sessionId === wordSessionSeq) onDone?.();
    return;
  }

  // Secondary fallback: that SAME teacher's EveryAyah ayah MP3 sliced proportionally
  const s = String(surahNumber).padStart(3, '0');
  const a = String(ayahNumber).padStart(3, '0');
  const fallbackAyahUrl = `https://everyayah.com/data/${teacher.everyAyahFallbackFolder}/${s}${a}.mp3`;
  try {
    let startRatio = Math.max(0, (wordOrdinal1 - 1) / Math.max(1, totalWordsInAyah));
    let endRatio = Math.min(1, wordOrdinal1 / Math.max(1, totalWordsInAyah));
    const localVerse = surahSegments?.verses?.[String(ayahNumber)];
    if (localVerse && localVerse[1] > localVerse[0]) {
      const vDur = Math.max(1, localVerse[1] - localVerse[0]);
      const localSeg = localVerse[2]?.find((seg) => seg[0] === wordOrdinal1);
      if (localSeg && localSeg.length >= 3) {
        startRatio = Math.max(0, (localSeg[1] - localVerse[0]) / vDur);
        endRatio = Math.min(1, (localSeg[2] - localVerse[0]) / vDur);
      }
    }

    const audio = new Audio(fallbackAyahUrl);
    audio.preload = 'metadata';
    activeWordAudio = audio;
    audio.playbackRate = teacher.playbackRate;

    const dur = await new Promise<number>((resolve, reject) => {
      const timer = window.setTimeout(() => reject(new Error('timeout')), 5000);
      audio.addEventListener(
        'loadedmetadata',
        () => {
          window.clearTimeout(timer);
          resolve(Number.isFinite(audio.duration) ? audio.duration : 0);
        },
        { once: true }
      );
      audio.addEventListener(
        'error',
        () => {
          window.clearTimeout(timer);
          reject(new Error('load err'));
        },
        { once: true }
      );
    });

    if (dur > 0 && sessionId === wordSessionSeq) {
      const startSec = Math.max(0, startRatio * dur - 0.03);
      const endSec = Math.min(dur, Math.max(endRatio * dur + 0.05, startSec + 0.45));
      for (let rep = 0; rep < repeatCount; rep++) {
        if (sessionId !== wordSessionSeq) return;
        const ok = await playOneSlice(fallbackAyahUrl, startSec, endSec, teacher.playbackRate);
        if (!ok) break;
        if (rep < repeatCount - 1 && sessionId === wordSessionSeq) {
          await new Promise<void>((resolve) => {
            wordRepeatTimer = window.setTimeout(() => {
              wordRepeatTimer = null;
              resolve();
            }, 420);
          });
        }
      }
      if (sessionId === wordSessionSeq) onDone?.();
      return;
    }
  } catch {
    // Fall through to WBW single word MP3
  }

  // Final fallback: offline/single-word WBW MP3 repeated repeatCount times
  if (sessionId !== wordSessionSeq) return;
  try {
    const cached = await getCachedAudioObjectUrl(fallbackWbwUrl, QURAN_WBW_CACHE);
    const src = cached || fallbackWbwUrl;
    if (cached) activeWordObjUrl = cached;
    for (let rep = 0; rep < repeatCount; rep++) {
      if (sessionId !== wordSessionSeq) return;
      const audio = new Audio(src);
      activeWordAudio = audio;
      audio.playbackRate = teacher.playbackRate;
      await new Promise<void>((resolve) => {
        audio.onended = () => resolve();
        audio.onerror = () => resolve();
        void audio.play().catch(() => resolve());
      });
      if (rep < repeatCount - 1 && sessionId === wordSessionSeq) {
        await new Promise<void>((resolve) => {
          wordRepeatTimer = window.setTimeout(() => {
            wordRepeatTimer = null;
            resolve();
          }, 420);
        });
      }
    }
    if (!cached) {
      void cacheAudioUrl(fallbackWbwUrl, QURAN_WBW_CACHE);
    }
  } catch {
    onStatus?.('Is lafz ki awaz ke liye internet check karein.');
  }
  if (sessionId === wordSessionSeq) onDone?.();
}

interface QdcApiWordEntry {
  position: number;
  char_type_name?: string;
  audio_url?: string | null;
}

const verseWordsApiCache = new Map<string, QdcApiWordEntry[]>();

async function fetchQuranComVerseWords(
  surahNumber: number,
  ayahNumber: number
): Promise<QdcApiWordEntry[] | null> {
  const key = `${surahNumber}:${ayahNumber}`;
  const cached = verseWordsApiCache.get(key);
  if (cached) return cached;

  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 8000);
    const res = await fetch(
      `https://api.quran.com/api/v4/verses/by_key/${key}?words=true&word_fields=audio_url`,
      { mode: 'cors', signal: controller.signal }
    );
    window.clearTimeout(timer);
    if (!res.ok) return null;
    const json = (await res.json()) as {
      verse?: { words?: QdcApiWordEntry[] };
    };
    const rawWords = json.verse?.words;
    if (!Array.isArray(rawWords)) return null;

    // Strictly skip the ayah-end marker word (char_type_name === 'end') and any non-word tokens
    const spokenWords = rawWords.filter(
      (w) => w && w.char_type_name === 'word' && Number.isFinite(w.position)
    );
    if (spokenWords.length === 0) return null;
    verseWordsApiCache.set(key, spokenWords);
    return spokenWords;
  } catch {
    return null;
  }
}

function buildAbsoluteWbwUrl(rawUrl: string): string {
  if (/^https?:\/\//i.test(rawUrl)) return rawUrl;
  return `https://audio.qurancdn.com/${rawUrl.replace(/^\/+/, '')}`;
}

/**
 * Plays a separate, clear, slow, teacher-like single-word MP3 for the tapped Quran word.
 * Fetches Quran.com API v4 word metadata (`verses/by_key/{surah}:{ayah}?words=true&word_fields=audio_url`),
 * skips the ayah-end marker word, matches the tapped word strictly by its 1-based position,
 * and plays ONLY that single word audio file (never slicing the reciter's full-ayah recitation).
 */
export async function playSeparateQuranWord(params: {
  surahNumber: number;
  ayahNumber: number;
  wordPosition1: number; // 1-based spoken word position (skips standalone waqf marks)
  onStatus?: (msg: string | null) => void;
  onDone?: () => void;
}): Promise<void> {
  const { surahNumber, ayahNumber, wordPosition1, onStatus, onDone } = params;

  stopWordAudio();
  const sessionId = wordSessionSeq;
  onStatus?.(null);

  if (wordPosition1 < 1) {
    onDone?.();
    return;
  }

  const s = String(surahNumber).padStart(3, '0');
  const a = String(ayahNumber).padStart(3, '0');

  const apiWords = await fetchQuranComVerseWords(surahNumber, ayahNumber);
  if (sessionId !== wordSessionSeq) return;

  // Match strictly by 1-based position, falling back to array ordinal if needed
  const matchedWord =
    apiWords?.find((w) => w.position === wordPosition1) ??
    apiWords?.[wordPosition1 - 1] ??
    null;

  const targetPos = matchedWord?.position ?? wordPosition1;
  const p = String(targetPos).padStart(3, '0');

  // Build ordered candidate URLs for this exact word:
  // Quran.com's actual CDN single-word MP3 files on audio.qurancdn.com & verses.quran.com are keyed
  // sequentially by `word.position` (fixing legacy waqf-gap skips inside `audio_url` strings like 2:2:006/008/009).
  const candidates: string[] = [
    `https://audio.qurancdn.com/wbw/${s}_${a}_${p}.mp3`,
    `https://verses.quran.com/wbw/${s}_${a}_${p}.mp3`,
  ];
  if (matchedWord?.audio_url) {
    const apiUrl = buildAbsoluteWbwUrl(matchedWord.audio_url);
    if (!candidates.includes(apiUrl)) {
      candidates.push(apiUrl);
    }
  }

  for (const url of candidates) {
    if (sessionId !== wordSessionSeq) return;

    const cachedObjUrl = await getCachedAudioObjectUrl(url, QURAN_WBW_CACHE);
    if (sessionId !== wordSessionSeq) {
      if (cachedObjUrl) URL.revokeObjectURL(cachedObjUrl);
      return;
    }

    const src = cachedObjUrl || url;
    if (cachedObjUrl) activeWordObjUrl = cachedObjUrl;

    const played = await new Promise<boolean>((resolve) => {
      const audio = new Audio(src);
      audio.preload = 'auto';
      audio.playbackRate = 1.0;
      activeWordAudio = audio;

      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        audio.onended = null;
        audio.onerror = null;
        if (activeWordAudio === audio) {
          activeWordAudio = null;
        }
        resolve(ok);
      };

      audio.onended = () => finish(true);
      audio.onerror = () => finish(false);

      void audio.play().catch(() => finish(false));
    });

    if (sessionId !== wordSessionSeq) return;

    if (played) {
      if (!cachedObjUrl) {
        void cacheAudioUrl(url, QURAN_WBW_CACHE);
      }
      onDone?.();
      return;
    }

    // Release failed cached blob object URL before trying next candidate
    if (cachedObjUrl && activeWordObjUrl === cachedObjUrl) {
      URL.revokeObjectURL(cachedObjUrl);
      activeWordObjUrl = null;
    }
  }

  if (sessionId === wordSessionSeq) {
    onStatus?.('Is lafz ki word-by-word audio available nahi hai — internet check karein.');
    onDone?.();
  }
}

export async function getSavedQuranDuaStats(): Promise<{
  surahCount: number;
  ayahCount: number;
  duaCount: number;
}> {
  if (typeof caches === 'undefined') {
    return { surahCount: 0, ayahCount: 0, duaCount: 0 };
  }
  try {
    const [quranCache, duaCache] = await Promise.all([
      caches.open(QURAN_AUDIO_CACHE),
      caches.open(DUA_AUDIO_CACHE),
    ]);
    const [quranKeys, duaKeys] = await Promise.all([
      quranCache.keys(),
      duaCache.keys(),
    ]);

    const savedGlobals = new Set<number>();
    const savedSurahNums = new Set<number>();
    for (const req of quranKeys) {
      const mGlobal = req.url.match(/\/ar\.alafasy\/(\d+)\.mp3/i);
      if (mGlobal) savedGlobals.add(Number(mGlobal[1]));
      const mEveryAyah = req.url.match(/everyayah\.com\/data\/[^/]+\/(\d{3})(\d{3})\.mp3/i);
      if (mEveryAyah) savedSurahNums.add(Number(mEveryAyah[1]));
    }

    if (savedGlobals.size > 0) {
      try {
        const metaRes = await fetch('/data/surahs-meta.json');
        if (metaRes.ok) {
          const metas = (await metaRes.json()) as {
            number: number;
            globalStart: number;
            numberOfAyahs: number;
          }[];
          for (const s of metas) {
            for (let g = s.globalStart; g < s.globalStart + s.numberOfAyahs; g++) {
              if (savedGlobals.has(g)) {
                savedSurahNums.add(s.number);
                break;
              }
            }
          }
        }
      } catch {
        // ignore meta lookup errors
      }
    }

    return {
      surahCount: savedSurahNums.size,
      ayahCount: savedGlobals.size + quranKeys.filter((k) => k.url.includes('everyayah.com')).length,
      duaCount: duaKeys.length,
    };
  } catch {
    return { surahCount: 0, ayahCount: 0, duaCount: 0 };
  }
}

export async function deleteAllSavedQuranDuaAudio(): Promise<void> {
  stopWordAudio();
  if (segmentAudioEl) {
    segmentAudioEl.pause();
    segmentAudioEl.src = '';
    segmentAudioEl = null;
    segmentAudioSrc = '';
  }
  if (typeof caches === 'undefined') return;
  try {
    await Promise.all([
      caches.delete(QURAN_AUDIO_CACHE),
      caches.delete(QURAN_WBW_CACHE),
      caches.delete(DUA_AUDIO_CACHE),
      caches.delete(LEGACY_DUA_AUDIO_CACHE),
    ]);
  } catch {
    // ignore delete errors
  }
}

