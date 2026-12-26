import { getAzanLines } from '../data/azanTexts';
import { getMoazanById } from '../data/moazans';
import type { AzanTradition, MoazanId, PrayerKey } from '../types';

export const AZAN_CACHE_NAME = 'azan-audio-v2';
export const AZAN_LOADING_TEXT = 'Azan load ho rahi hai...';
export const AZAN_OFFLINE_ERROR = 'Pehle net on karke Azan download karo';
export const AZAN_SAVED_TEXT = 'Save ho gayi, ab net off par bhi bajegi';

export type AzanVariant = 'sunni-regular' | 'sunni-fajr' | 'shia';

export interface AzanCallbacks {
  loop?: boolean;
  onLineChange?: (lineIndex: number) => void;
  onProgress?: (currentTime: number, duration: number) => void;
  onLoadingChange?: (loading: boolean) => void;
  onStatus?: (message: string | null) => void;
  onCachedChange?: (variant: AzanVariant, cached: boolean) => void;
  onComplete?: () => void;
  onError?: (msg: string) => void;
}

const AZAN_SOURCES: Record<AzanVariant, { muazzin: string; urls: string[] }> = {
  'sunni-regular': {
    muazzin: 'Asli Muazzin (Sunni Azan)',
    urls: [
      'https://www.islamcan.com/audio/adhan/azan1.mp3',
      'https://www.islamcan.com/audio/adhan/azan2.mp3',
      'https://archive.org/download/adhan.notifications/Nasser_al_Qatami_Adhan.mp3',
    ],
  },
  'sunni-fajr': {
    muazzin: 'Sheikh Mishary Rashid Alafasy (Fajr Azan)',
    urls: [
      'https://archive.org/download/adhan.notifications/Mishary_Rashid_al_Afasy_Fajr_Adhan.mp3',
    ],
  },
  shia: {
    muazzin: 'Rahim Moazenzadeh Ardebili (Ahl-e-Tashayyu)',
    urls: [
      'https://archive.org/download/azan_shia/Azan/azan_moazenzadeh.mp3',
      'https://praytimes.org/audio/adhan/Shia/Kazem-Zadeh.mp3',
    ],
  },
};

export function resolveAzanVariant(tradition: AzanTradition, prayer?: PrayerKey): AzanVariant {
  if (tradition === 'shia') return 'shia';
  if (prayer === 'fajr') return 'sunni-fajr';
  return 'sunni-regular';
}

function getCacheKey(variant: AzanVariant): string {
  return `https://azan-cache.local/v2/${variant}.mp3`;
}

export function getAzanAudioMeta(
  tradition: AzanTradition,
  prayer?: PrayerKey
): { variant: AzanVariant; urls: string[]; muazzin: string } {
  const variant = resolveAzanVariant(tradition, prayer);
  return { variant, ...AZAN_SOURCES[variant] };
}

export async function isAzanVariantCached(variant: AzanVariant): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  try {
    const cache = await caches.open(AZAN_CACHE_NAME);
    const match = await cache.match(getCacheKey(variant));
    return Boolean(match);
  } catch {
    return false;
  }
}

export async function getAllAzanCacheStatus(): Promise<Record<AzanVariant, boolean>> {
  const [sunniRegular, sunniFajr, shia] = await Promise.all([
    isAzanVariantCached('sunni-regular'),
    isAzanVariantCached('sunni-fajr'),
    isAzanVariantCached('shia'),
  ]);
  return {
    'sunni-regular': sunniRegular,
    'sunni-fajr': sunniFajr,
    shia,
  };
}

export async function downloadAzanVariant(
  variant: AzanVariant,
  onProgress?: (percent: number) => void,
  signal?: AbortSignal
): Promise<{ ok: boolean; message: string }> {
  if (typeof caches === 'undefined') {
    return { ok: false, message: 'Is browser me offline save available nahi hai.' };
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return { ok: false, message: AZAN_OFFLINE_ERROR };
  }

  // Ask browser to keep downloaded recordings persistent
  try {
    await navigator.storage?.persist?.();
  } catch {
    // ignore permission errors
  }

  const urls = AZAN_SOURCES[variant].urls;
  onProgress?.(2);

  for (const url of urls) {
    if (signal?.aborted) {
      return { ok: false, message: 'Download rok diya gaya.' };
    }
    try {
      const res = await fetch(url, { mode: 'cors', signal });
      if (!res.ok || res.status === 202) continue;
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      if (ct.includes('text/html') || ct.includes('application/json')) continue;
      if (!ct.includes('audio') && !ct.includes('octet-stream') && ct !== '') continue;

      const totalHeader = Number(res.headers.get('content-length') || 0);
      let blob: Blob;

      if (res.body && typeof res.body.getReader === 'function') {
        const reader = res.body.getReader();
        const chunks: Uint8Array[] = [];
        let received = 0;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            received += value.byteLength;
            if (totalHeader > 0) {
              const pct = Math.min(99, Math.max(5, Math.round((received / totalHeader) * 100)));
              onProgress?.(pct);
            } else {
              // Smooth estimate when server omits Content-Length
              const pct = Math.min(95, Math.round(5 + (received / 1_600_000) * 90));
              onProgress?.(pct);
            }
          }
        }
        const bufferParts: BlobPart[] = chunks.map((chunk) => {
          const copy = new Uint8Array(chunk.byteLength);
          copy.set(chunk);
          return copy.buffer;
        });
        blob = new Blob(bufferParts, { type: ct || 'audio/mpeg' });
      } else {
        onProgress?.(50);
        blob = await res.blob();
      }

      if (blob.size <= 30_000) continue;

      const cache = await caches.open(AZAN_CACHE_NAME);
      const headers = new Headers({
        'Content-Type': blob.type || 'audio/mpeg',
        'Content-Length': String(blob.size),
      });
      await cache.put(getCacheKey(variant), new Response(blob, { status: 200, headers }));
      const verified = await cache.match(getCacheKey(variant));
      if (!verified) {
        return { ok: false, message: 'Download save nahi ho saka. Storage check karein.' };
      }
      onProgress?.(100);
      return { ok: true, message: AZAN_SAVED_TEXT };
    } catch {
      if (signal?.aborted) {
        return { ok: false, message: 'Download rok diya gaya.' };
      }
      // try next real Muazzin URL
    }
  }

  const msg =
    typeof navigator !== 'undefined' && !navigator.onLine
      ? AZAN_OFFLINE_ERROR
      : 'Azan download nahi ho saki. Internet check karke dobara koshish karein.';
  return { ok: false, message: msg };
}

export async function deleteSavedAzanCache(): Promise<void> {
  if (typeof caches === 'undefined') return;
  try {
    await caches.delete(AZAN_CACHE_NAME);
  } catch {
    // ignore delete errors
  }
}

class RealAzanPlayer {
  private audio: HTMLAudioElement | null = null;
  private objectUrl: string | null = null;
  private currentVariant: AzanVariant | null = null;
  private currentKey: string | null = null;
  private abortController: AbortController | null = null;
  private requestId = 0;
  private callbacks: AzanCallbacks = {};

  private revokeObjectUrl(): void {
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
  }

  private async readCachedBlob(variant: AzanVariant): Promise<Blob | null> {
    if (typeof caches === 'undefined') return null;
    try {
      const cache = await caches.open(AZAN_CACHE_NAME);
      const res = await cache.match(getCacheKey(variant));
      if (!res) return null;
      const blob = await res.blob();
      if (blob.size > 30_000) return blob;
      await cache.delete(getCacheKey(variant));
    } catch {
      // ignore cache read errors
    }
    return null;
  }

  private async saveToCache(variant: AzanVariant, blob: Blob): Promise<void> {
    if (typeof caches === 'undefined') return;
    try {
      const cache = await caches.open(AZAN_CACHE_NAME);
      const headers = new Headers({
        'Content-Type': blob.type || 'audio/mpeg',
        'Content-Length': String(blob.size),
      });
      await cache.put(getCacheKey(variant), new Response(blob, { status: 200, headers }));
      this.callbacks.onCachedChange?.(variant, true);
    } catch {
      // ignore cache quota/storage errors
    }
  }

  private async fetchRealMp3(
    urls: string[],
    signal: AbortSignal
  ): Promise<Blob | null> {
    for (const url of urls) {
      if (signal.aborted) return null;
      try {
        const res = await fetch(url, { mode: 'cors', signal });
        // Reject HTTP 202 HTML bot challenges and error pages
        if (!res.ok || res.status === 202) continue;
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (ct.includes('text/html') || ct.includes('application/json')) continue;
        if (!ct.includes('audio') && !ct.includes('octet-stream') && ct !== '') continue;

        const blob = await res.blob();
        if (blob.size <= 30_000) continue;
        return blob;
      } catch {
        if (signal.aborted) return null;
        // try next real Muazzin MP3 URL
      }
    }
    return null;
  }

  private attachAudioListeners(
    audio: HTMLAudioElement,
    tradition: AzanTradition,
    prayer: PrayerKey | undefined,
    myRequestId: number
  ): void {
    const lines = getAzanLines(tradition, prayer);
    const totalRepeats = lines.reduce((sum, l) => sum + l.count, 0);

    audio.ontimeupdate = () => {
      if (this.requestId !== myRequestId || !this.audio) return;
      const cur = this.audio.currentTime;
      const dur = this.audio.duration || 0;
      this.callbacks.onProgress?.(cur, dur);
      if (dur > 0 && totalRepeats > 0) {
        const progress = Math.min(0.999, Math.max(0, cur / dur));
        let targetRepeat = progress * totalRepeats;
        let idx = 0;
        for (let i = 0; i < lines.length; i++) {
          if (targetRepeat <= lines[i].count) {
            idx = i;
            break;
          }
          targetRepeat -= lines[i].count;
          idx = i;
        }
        this.callbacks.onLineChange?.(idx);
      }
    };

    audio.onplaying = () => {
      if (this.requestId !== myRequestId) return;
      this.callbacks.onLoadingChange?.(false);
      this.callbacks.onStatus?.(null);
    };

    audio.oncanplay = () => {
      if (this.requestId !== myRequestId) return;
      this.callbacks.onLoadingChange?.(false);
      this.callbacks.onStatus?.(null);
    };

    audio.onended = () => {
      if (this.requestId !== myRequestId) return;
      const doneCb = this.callbacks.onComplete;
      this.stop();
      doneCb?.();
    };

    audio.onerror = () => {
      if (this.requestId !== myRequestId) return;
      const errCb = this.callbacks.onError;
      const statusCb = this.callbacks.onStatus;
      const loadCb = this.callbacks.onLoadingChange;
      this.stop();
      loadCb?.(false);
      const msg = !navigator.onLine
        ? AZAN_OFFLINE_ERROR
        : 'Asli Azan load nahi ho saki. Internet check karein ya dobara Play dabayein.';
      statusCb?.(msg);
      errCb?.(msg);
    };
  }

  private resolveLocalBundledPath(
    tradition: AzanTradition,
    prayer: PrayerKey | undefined,
    moazanId?: MoazanId
  ): string {
    if (moazanId) {
      return getMoazanById(moazanId).audioPath;
    }
    if (tradition === 'shia') return '/audio/azan-shia.mp3';
    if (prayer === 'fajr') return '/audio/azan-sunni-fajr.mp3';
    return '/audio/azan-sunni.mp3';
  }

  private async tryPlayLocalBundled(
    localPath: string,
    effectiveTradition: AzanTradition,
    prayer: PrayerKey | undefined,
    myRequestId: number,
    loop: boolean
  ): Promise<'playing' | 'blocked' | 'missing'> {
    const audio = new Audio(localPath);
    audio.preload = 'auto';
    audio.loop = loop;

    const loadOk = await new Promise<boolean>((resolve) => {
      let settled = false;
      const done = (ok: boolean) => {
        if (settled) return;
        settled = true;
        audio.oncanplay = null;
        audio.onerror = null;
        clearTimeout(timer);
        resolve(ok);
      };
      const timer = window.setTimeout(() => done(false), 3000);
      audio.oncanplay = () => done(true);
      audio.onerror = () => done(false);
      audio.load();
    });

    if (this.requestId !== myRequestId) {
      audio.pause();
      return 'blocked';
    }
    if (!loadOk) {
      return 'missing';
    }

    this.audio = audio;
    this.attachAudioListeners(audio, effectiveTradition, prayer, myRequestId);

    try {
      await audio.play();
      if (this.requestId !== myRequestId) return 'blocked';
      this.callbacks.onLoadingChange?.(false);
      this.callbacks.onStatus?.(null);
      return 'playing';
    } catch {
      if (this.requestId !== myRequestId) return 'blocked';
      this.callbacks.onLoadingChange?.(false);
      const msg = 'Browser ne audio roka hai — Play button dobara dabayein.';
      this.callbacks.onStatus?.(msg);
      this.callbacks.onError?.(msg);
      return 'blocked';
    }
  }

  public async playMoazan(moazanId: MoazanId, callbacks: AzanCallbacks): Promise<void> {
    const moazan = getMoazanById(moazanId);
    await this.play(moazan.tradition, undefined, callbacks, moazanId);
  }

  public async play(
    tradition: AzanTradition,
    prayer: PrayerKey | undefined,
    callbacks: AzanCallbacks,
    moazanId?: MoazanId
  ): Promise<void> {
    this.callbacks = callbacks;
    const effectiveTradition = moazanId ? getMoazanById(moazanId).tradition : tradition;
    const { variant, urls } = getAzanAudioMeta(effectiveTradition, prayer);
    const localPath = this.resolveLocalBundledPath(effectiveTradition, prayer, moazanId);
    const playbackKey = moazanId ? `moazan:${moazanId}` : `local:${localPath}`;

    // Resume if paused on exact same Azan/Moazan
    if (
      this.audio &&
      this.audio.paused &&
      this.audio.currentTime > 0 &&
      !this.audio.ended &&
      this.currentKey === playbackKey
    ) {
      try {
        await this.audio.play();
        this.callbacks.onLoadingChange?.(false);
        this.callbacks.onStatus?.(null);
        return;
      } catch {
        // recreate below
      }
    }

    this.stop();
    const myRequestId = this.requestId;
    this.currentVariant = variant;
    this.currentKey = playbackKey;

    this.callbacks.onLoadingChange?.(true);
    this.callbacks.onStatus?.(AZAN_LOADING_TEXT);

    // 0. Play bundled offline MP3 inside /audio/ FIRST (instant & 100% offline)
    const localResult = await this.tryPlayLocalBundled(
      localPath,
      effectiveTradition,
      prayer,
      myRequestId,
      Boolean(callbacks.loop)
    );
    if (localResult === 'playing' || localResult === 'blocked' || this.requestId !== myRequestId) {
      return;
    }

    // 1. Check Cache API fallback for previously saved remote MP3
    const cachedBlob = await this.readCachedBlob(variant);
    if (this.requestId !== myRequestId) return;

    let blobToPlay = cachedBlob;

    if (!blobToPlay) {
      // 2. If offline and NOT cached, show honest message — NEVER play AI voice
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        this.currentVariant = null;
        this.currentKey = null;
        this.callbacks.onLoadingChange?.(false);
        this.callbacks.onStatus?.(AZAN_OFFLINE_ERROR);
        this.callbacks.onError?.(AZAN_OFFLINE_ERROR);
        return;
      }

      // 3. Online fallback: fetch real Muazzin MP3
      const controller = new AbortController();
      this.abortController = controller;
      blobToPlay = await this.fetchRealMp3(urls, controller.signal);
      if (this.requestId !== myRequestId) return;

      if (blobToPlay) {
        void this.saveToCache(variant, blobToPlay);
      }
    }

    if (!blobToPlay) {
      this.currentVariant = null;
      this.currentKey = null;
      this.callbacks.onLoadingChange?.(false);
      const msg = !navigator.onLine
        ? AZAN_OFFLINE_ERROR
        : 'Asli Azan load nahi ho saki. Internet check karein ya dobara Play dabayein.';
      this.callbacks.onStatus?.(msg);
      this.callbacks.onError?.(msg);
      return;
    }

    // Play genuine MP3 via HTMLAudioElement only
    const url = URL.createObjectURL(blobToPlay);
    this.objectUrl = url;

    const audio = new Audio(url);
    audio.preload = 'auto';
    audio.loop = Boolean(callbacks.loop);
    this.audio = audio;
    this.attachAudioListeners(audio, effectiveTradition, prayer, myRequestId);

    try {
      await audio.play();
      if (this.requestId !== myRequestId) return;
      this.callbacks.onLoadingChange?.(false);
      this.callbacks.onStatus?.(null);
    } catch {
      if (this.requestId !== myRequestId) return;
      this.callbacks.onLoadingChange?.(false);
      const msg = 'Browser ne audio roka hai — Play button dobara dabayein.';
      this.callbacks.onStatus?.(msg);
      this.callbacks.onError?.(msg);
    }
  }

  public pause(): void {
    if (this.audio && !this.audio.paused) {
      this.audio.pause();
    }
  }

  public resume(): void {
    if (this.audio && this.audio.paused) {
      void this.audio.play().catch(() => {
        this.callbacks.onError?.('Audio resume karne ke liye Play button dabayein.');
      });
    }
  }

  public stop(): void {
    this.requestId += 1;
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    if (this.audio) {
      this.audio.ontimeupdate = null;
      this.audio.onplaying = null;
      this.audio.oncanplay = null;
      this.audio.onended = null;
      this.audio.onerror = null;
      this.audio.pause();
      this.audio.currentTime = 0;
      this.audio = null;
    }
    this.revokeObjectUrl();
    this.currentVariant = null;
    this.currentKey = null;
  }
}

export const azanPlayer = new RealAzanPlayer();
