import { type MutableRefObject, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Heart,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Search,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { DUA_SECTIONS, DUAS_LIST } from '../data/duas';
import { getEveryAyahAudioUrl, getQariById } from '../data/qaris';
import {
  cleanupLegacyDuaCache,
  downloadAudioWithProgress,
  DUA_AUDIO_CACHE,
  getCachedAudioObjectUrl,
  isAudioCached,
  isWordAudioPlaying,
  playRealDuaWord,
  removeCachedAudio,
  stopWordAudio,
} from '../services/audioEngine';
import { registerAudioStopHook } from '../services/globalBack';
import type { DuaItem, DuaSection, QariId } from '../types';
import { RamzanDuaOfTheDay } from './RamzanDuaOfTheDay';

interface DuasViewProps {
  qariId?: QariId;
  favoriteDuas?: string[];
  onToggleFavoriteDua?: (duaId: string) => void;
  backHandlerRef?: MutableRefObject<(() => boolean) | null>;
}

interface CardErrorState {
  message: string;
  action: 'play' | 'download';
}

interface DownloadState {
  percent: number;
  loadedBytes: number;
  totalBytes: number;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function formatBytesMb(bytes: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function DuasView({
  qariId = 'alafasy',
  favoriteDuas = [],
  onToggleFavoriteDua,
  backHandlerRef,
}: DuasViewProps) {
  const [search, setSearch] = useState('');
  const [activeSection, setActiveSection] = useState<'All' | DuaSection>('All');
  const selectedQari = useMemo(() => getQariById(qariId), [qariId]);

  const resolvedDuas = useMemo(
    () =>
      DUAS_LIST.map((d) =>
        d.quranAyah
          ? {
              ...d,
              audioUrl: getEveryAyahAudioUrl(qariId, d.quranAyah.surah, d.quranAyah.ayah),
              reciter: `Qari ${selectedQari.name}`,
            }
          : d
      ),
    [qariId, selectedQari.name]
  );

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objUrlRef = useRef<string | null>(null);
  const playSessionRef = useRef(0);
  const downloadControllersRef = useRef<Record<string, AbortController>>({});

  const [playingDuaId, setPlayingDuaId] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);
  const [seekPreviewTime, setSeekPreviewTime] = useState(0);

  const [audioNote, setAudioNote] = useState<string | null>(null);
  const [cardErrors, setCardErrors] = useState<Record<string, CardErrorState | undefined>>({});
  const [cachedDuas, setCachedDuas] = useState<Record<string, boolean>>({});
  const [downloadingMap, setDownloadingMap] = useState<Record<string, DownloadState | undefined>>(
    {}
  );

  const [selectedWord, setSelectedWord] = useState<{
    duaId: string;
    index: number;
    arabic: string;
    roman: string;
  } | null>(null);

  const clearCardError = useCallback((duaId: string) => {
    setCardErrors((prev) => {
      if (!prev[duaId]) return prev;
      const next = { ...prev };
      delete next[duaId];
      return next;
    });
  }, []);

  const stopDuaAudio = useCallback(() => {
    playSessionRef.current += 1;
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.ontimeupdate = null;
      audioRef.current.onloadedmetadata = null;
      audioRef.current.ondurationchange = null;
      audioRef.current.oncanplay = null;
      audioRef.current.onwaiting = null;
      audioRef.current.onplaying = null;
      audioRef.current.pause();
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
      audioRef.current = null;
    }
    if (objUrlRef.current) {
      URL.revokeObjectURL(objUrlRef.current);
      objUrlRef.current = null;
    }
    stopWordAudio();
    setPlayingDuaId(null);
    setIsPaused(false);
    setIsBuffering(false);
    setCurrentTime(0);
    setDuration(0);
    setIsSeeking(false);
    setSeekPreviewTime(0);
  }, []);

  useEffect(() => {
    const unregister = registerAudioStopHook(() => {
      const playing =
        Boolean(audioRef.current && !audioRef.current.paused) ||
        isWordAudioPlaying();
      if (playing) {
        stopDuaAudio();
        return true;
      }
      return false;
    });
    return () => {
      unregister();
      stopDuaAudio();
      // Abort any active downloads when leaving the view
      for (const ctrl of Object.values(downloadControllersRef.current)) {
        ctrl.abort();
      }
      downloadControllersRef.current = {};
    };
  }, [stopDuaAudio]);

  useEffect(() => {
    if (!backHandlerRef) return;
    backHandlerRef.current = () => {
      if (selectedWord) {
        stopWordAudio();
        setSelectedWord(null);
        return true;
      }
      if (activeSection !== 'All') {
        setActiveSection('All');
        return true;
      }
      return false;
    };
    return () => {
      backHandlerRef.current = null;
    };
  }, [activeSection, backHandlerRef, selectedWord]);

  // Clean up legacy opaque cache once, then verify genuinely saved MP3 files
  useEffect(() => {
    let active = true;
    const urls = Array.from(
      new Set(resolvedDuas.map((d) => d.audioUrl).filter(Boolean))
    ) as string[];

    void (async () => {
      await cleanupLegacyDuaCache();
      const pairs = await Promise.all(
        urls.map(async (u) => {
          const ok = await isAudioCached(u, DUA_AUDIO_CACHE);
          return [u, ok] as const;
        })
      );
      if (!active) return;
      const map: Record<string, boolean> = {};
      for (const [u, ok] of pairs) {
        if (ok) map[u] = true;
      }
      setCachedDuas(map);
    })();

    return () => {
      active = false;
    };
  }, [resolvedDuas]);

  const filteredDuas = useMemo(() => {
    const q = search.trim().toLowerCase();
    return resolvedDuas.filter((d) => {
      const secMatch = activeSection === 'All' || d.section === activeSection;
      if (!secMatch) return false;
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.titleUrdu.includes(search.trim()) ||
        d.roman.toLowerCase().includes(q) ||
        d.urdu.includes(search.trim()) ||
        d.arabic.includes(search.trim()) ||
        d.section.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
      );
    });
  }, [activeSection, resolvedDuas, search]);

  const handlePlay = async (dua: DuaItem, forceNetworkFallback = false) => {
    // Resume the same paused Dua from exact position
    if (
      !forceNetworkFallback &&
      playingDuaId === dua.id &&
      isPaused &&
      audioRef.current
    ) {
      clearCardError(dua.id);
      setAudioNote(null);
      try {
        await audioRef.current.play();
        setIsPaused(false);
      } catch {
        setCardErrors((prev) => ({
          ...prev,
          [dua.id]: {
            message: 'Recording nahi chali, internet check karein',
            action: 'play',
          },
        }));
      }
      return;
    }

    // Stop any other playing Dua immediately so two voices never play together
    stopDuaAudio();
    clearCardError(dua.id);
    setAudioNote(null);

    if (!dua.audioUrl) {
      setCardErrors((prev) => ({
        ...prev,
        [dua.id]: {
          message: 'Real human audio abhi available nahi — text padhein',
          action: 'play',
        },
      }));
      return;
    }

    const sessionId = playSessionRef.current;
    const url = dua.audioUrl;

    // Create audio element synchronously inside user gesture for reliable mobile playback
    const audio = new Audio();
    audio.preload = 'auto';
    audioRef.current = audio;

    setPlayingDuaId(dua.id);
    setIsPaused(false);
    setIsBuffering(true);
    setCurrentTime(0);
    setDuration(0);

    let usedCachedBlob = false;

    const handleFailure = () => {
      if (playSessionRef.current !== sessionId) return;
      // If a cached blob failed to play, remove corrupt entry and retry streaming once
      if (usedCachedBlob && !forceNetworkFallback) {
        void removeCachedAudio(url, DUA_AUDIO_CACHE).then(() => {
          setCachedDuas((prev) => {
            const next = { ...prev };
            delete next[url];
            return next;
          });
        });
        void handlePlay(dua, true);
        return;
      }
      stopDuaAudio();
      setCardErrors((prev) => ({
        ...prev,
        [dua.id]: {
          message: 'Recording nahi chali, internet check karein',
          action: 'play',
        },
      }));
    };

    const syncDuration = () => {
      if (playSessionRef.current !== sessionId) return;
      if (audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };

    audio.onloadedmetadata = syncDuration;
    audio.ondurationchange = syncDuration;
    audio.oncanplay = () => {
      if (playSessionRef.current !== sessionId) return;
      syncDuration();
      setIsBuffering(false);
    };
    audio.onwaiting = () => {
      if (playSessionRef.current !== sessionId) return;
      setIsBuffering(true);
    };
    audio.onplaying = () => {
      if (playSessionRef.current !== sessionId) return;
      setIsBuffering(false);
      setIsPaused(false);
    };
    audio.ontimeupdate = () => {
      if (playSessionRef.current !== sessionId) return;
      setCurrentTime(audio.currentTime || 0);
      syncDuration();
    };
    audio.onended = () => {
      if (playSessionRef.current !== sessionId) return;
      stopDuaAudio();
    };
    audio.onerror = handleFailure;

    try {
      let src = url;
      if (!forceNetworkFallback) {
        const cachedUrl = await getCachedAudioObjectUrl(url, DUA_AUDIO_CACHE);
        if (playSessionRef.current !== sessionId) {
          if (cachedUrl) URL.revokeObjectURL(cachedUrl);
          return;
        }
        if (cachedUrl) {
          src = cachedUrl;
          objUrlRef.current = cachedUrl;
          usedCachedBlob = true;
        }
      }

      if (playSessionRef.current !== sessionId) return;
      audio.src = src;
      audio.load();
      await audio.play();
      if (playSessionRef.current !== sessionId) return;
      setIsBuffering(false);
    } catch {
      handleFailure();
    }
  };

  const handlePause = () => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      setIsPaused(true);
      setIsBuffering(false);
    }
  };

  const handleStop = () => {
    stopDuaAudio();
    setAudioNote(null);
  };

  const handleSeekStart = (val: number) => {
    setIsSeeking(true);
    setSeekPreviewTime(val);
  };

  const handleSeekChange = (val: number) => {
    setSeekPreviewTime(val);
  };

  const handleSeekCommit = (val: number) => {
    const audio = audioRef.current;
    if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
      const clamped = Math.max(0, Math.min(audio.duration, val));
      audio.currentTime = clamped;
      setCurrentTime(clamped);
    }
    setIsSeeking(false);
  };

  const handleDownload = async (dua: DuaItem) => {
    const url = dua.audioUrl;
    if (!url) {
      setCardErrors((prev) => ({
        ...prev,
        [dua.id]: {
          message: 'Recording nahi chali, internet check karein',
          action: 'download',
        },
      }));
      return;
    }

    // Cancel if already downloading this URL
    const existingCtrl = downloadControllersRef.current[url];
    if (existingCtrl) {
      existingCtrl.abort();
      delete downloadControllersRef.current[url];
      setDownloadingMap((prev) => {
        const next = { ...prev };
        delete next[url];
        return next;
      });
      return;
    }

    clearCardError(dua.id);
    const controller = new AbortController();
    downloadControllersRef.current[url] = controller;
    setDownloadingMap((prev) => ({
      ...prev,
      [url]: { percent: 0, loadedBytes: 0, totalBytes: 0 },
    }));

    try {
      await downloadAudioWithProgress({
        url,
        cacheName: DUA_AUDIO_CACHE,
        signal: controller.signal,
        onProgress: (percent, loadedBytes, totalBytes) => {
          setDownloadingMap((prev) => ({
            ...prev,
            [url]: { percent, loadedBytes, totalBytes },
          }));
        },
      });

      // Double-check the saved file is genuinely present & valid before showing "Saved offline"
      const verified = await isAudioCached(url, DUA_AUDIO_CACHE);
      if (verified) {
        setCachedDuas((prev) => ({ ...prev, [url]: true }));
      } else {
        throw new Error('Verification failed');
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') {
        return;
      }
      setCachedDuas((prev) => {
        const next = { ...prev };
        delete next[url];
        return next;
      });
      setCardErrors((prev) => ({
        ...prev,
        [dua.id]: {
          message: 'Recording nahi chali, internet check karein',
          action: 'download',
        },
      }));
    } finally {
      delete downloadControllersRef.current[url];
      setDownloadingMap((prev) => {
        const next = { ...prev };
        delete next[url];
        return next;
      });
    }
  };

  const handleWordClick = (dua: DuaItem, index: number, ar: string, roman: string) => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      setIsPaused(true);
    }
    setSelectedWord({ duaId: dua.id, index, arabic: ar, roman });
    void playRealDuaWord({
      arabicWord: ar,
      duaAudioUrl: dua.audioUrl,
      wordIndex: index,
      totalWords: dua.words.length,
      onStatus: (msg) => setAudioNote(msg),
    });
  };

  return (
    <div className="space-y-5 pb-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0f2419] dark:text-[#eaf3ee]">
            Duas &amp; Aamaal
          </h1>
          <p className="mt-0.5 text-sm text-[#4b6657] dark:text-emerald-200/75">
            Roz ki Duayein, Dua-e-Faraj, Kumayl, Tawassul, Ramzan &amp; Shab-e-Qadr
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5b7768] dark:text-emerald-300/70"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search (Faraj, Kumayl, Tawassul, Ramzan...)"
            aria-label="Search Duas"
            className="h-11 w-full rounded-xl border border-emerald-900/15 bg-white pl-10 pr-4 text-sm text-[#0f2419] placeholder:text-[#6b8677] focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 dark:border-emerald-400/20 dark:bg-[#0d2219] dark:text-[#eaf3ee] dark:placeholder:text-emerald-200/45"
          />
        </div>
      </div>

      {/* Section Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {DUA_SECTIONS.map((sec) => {
          const active = activeSection === sec;
          return (
            <button
              key={sec}
              type="button"
              onClick={() => setActiveSection(sec)}
              className={`min-h-[40px] shrink-0 rounded-xl px-4 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-emerald-800 text-white dark:bg-emerald-700'
                  : 'border border-emerald-900/10 bg-white text-[#354d40] hover:bg-emerald-50 dark:border-emerald-400/15 dark:bg-[#0d2219] dark:text-emerald-100 dark:hover:bg-emerald-900/40'
              }`}
            >
              {sec}
            </button>
          );
        })}
      </div>

      {audioNote && (
        <div className="rounded-xl border border-emerald-800/20 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-950 dark:border-emerald-400/25 dark:bg-emerald-950/70 dark:text-emerald-100">
          {audioNote}
        </div>
      )}

      {/* New Daily Dua of the Day card directly above Sehri Dua / Iftari Dua in Ramzan section */}
      {activeSection === 'Ramzan' && <RamzanDuaOfTheDay />}

      {filteredDuas.length === 0 && (
        <div className="rounded-2xl border border-emerald-900/10 bg-white p-8 text-center text-sm text-[#4b6657] dark:border-emerald-400/15 dark:bg-[#0d2219] dark:text-emerald-200/75">
          Koi dua nahi mili. Doosra lafz search karein.
        </div>
      )}

      {/* Natural full-page scrolling — long duas like Dua-e-Kumayl NEVER clip or get stuck */}
      <div className="space-y-4">
        {filteredDuas.map((dua) => {
          const isThisPlaying = playingDuaId === dua.id;
          const url = dua.audioUrl || '';
          const isCached = Boolean(url && cachedDuas[url]);
          const dlState = url ? downloadingMap[url] : undefined;
          const isDownloading = Boolean(dlState);
          const cardErr = cardErrors[dua.id];
          const wordHere = selectedWord?.duaId === dua.id ? selectedWord : null;

          const displayTime = isSeeking ? seekPreviewTime : currentTime;
          const remaining = duration > 0 ? Math.max(0, duration - displayTime) : 0;
          const progressPct = duration > 0 ? Math.min(100, (displayTime / duration) * 100) : 0;

          return (
            <article
              key={dua.id}
              className={`rounded-2xl border p-5 sm:p-6 transition-colors ${
                isThisPlaying
                  ? 'border-emerald-700 bg-emerald-50/50 dark:border-emerald-400 dark:bg-emerald-900/25'
                  : 'border-emerald-900/10 bg-white dark:border-emerald-400/15 dark:bg-[#0d2219]'
              }`}
            >
              {/* Header + Play / Pause / Stop / Download */}
              <div className="flex flex-col gap-3 border-b border-emerald-900/8 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-emerald-400/15">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <h2 className="text-lg font-bold text-[#0f2419] dark:text-[#eaf3ee]">
                      {dua.title}
                    </h2>
                    {dua.nightLabel && (
                      <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                        · {dua.nightLabel}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[#4b6657] dark:text-emerald-200/75">
                    <span className="font-urdu text-sm text-emerald-800 dark:text-emerald-300">
                      {dua.titleUrdu}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{dua.section}</span>
                    <span aria-hidden="true">·</span>
                    <span>{dua.reference}</span>
                    {isCached && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Saved offline
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {dua.audioUrl ? (
                    <>
                      <button
                        type="button"
                        onClick={() => void handlePlay(dua)}
                        className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          isThisPlaying && !isPaused
                            ? 'bg-emerald-900 text-white'
                            : 'bg-emerald-800 text-white hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600'
                        }`}
                      >
                        {isThisPlaying && isBuffering && !isPaused ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Play className="h-3.5 w-3.5 fill-white" aria-hidden="true" />
                        )}
                        {isThisPlaying && isPaused ? 'Resume' : 'Play'}
                      </button>
                      <button
                        type="button"
                        onClick={handlePause}
                        disabled={!isThisPlaying || isPaused}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-emerald-900/15 bg-white px-3 text-xs font-semibold text-[#0f2419] hover:bg-emerald-50 disabled:opacity-45 dark:border-emerald-400/20 dark:bg-[#0a1b14] dark:text-emerald-100 cursor-pointer whitespace-nowrap"
                      >
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        Pause
                      </button>
                      <button
                        type="button"
                        onClick={handleStop}
                        disabled={!isThisPlaying}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-emerald-900/15 bg-white px-3 text-xs font-semibold text-[#0f2419] hover:bg-emerald-50 disabled:opacity-45 dark:border-emerald-400/20 dark:bg-[#0a1b14] dark:text-emerald-100 cursor-pointer whitespace-nowrap"
                      >
                        <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        Stop
                      </button>
                    </>
                  ) : (
                    <span className="text-[11px] font-medium text-[#4b6657] dark:text-emerald-200/75">
                      Real human audio available nahi — abhi text padhein
                    </span>
                  )}

                  {!isCached && dua.audioUrl && (
                    <button
                      type="button"
                      onClick={() => void handleDownload(dua)}
                      aria-label={
                        isDownloading
                          ? `Downloading ${dlState?.percent ?? 0}% — tap to cancel`
                          : 'Download audio offline'
                      }
                      className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        isDownloading
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-900 dark:border-emerald-400 dark:bg-emerald-950/70 dark:text-emerald-200'
                          : 'border-emerald-900/15 bg-white text-emerald-800 hover:bg-emerald-50 dark:border-emerald-400/20 dark:bg-[#0a1b14] dark:text-emerald-300 dark:hover:bg-emerald-900/40'
                      }`}
                    >
                      {isDownloading ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          <span>{dlState?.percent ?? 0}%</span>
                        </>
                      ) : (
                        <>
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Download</span>
                        </>
                      )}
                    </button>
                  )}

                  {onToggleFavoriteDua && (
                    <button
                      type="button"
                      onClick={() => onToggleFavoriteDua(dua.id)}
                      aria-label={
                        favoriteDuas.includes(dua.id)
                          ? 'Remove from Meri Pasand'
                          : 'Save to Meri Pasand'
                      }
                      aria-pressed={favoriteDuas.includes(dua.id)}
                      className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                        favoriteDuas.includes(dua.id)
                          ? 'border-amber-500/40 bg-amber-50 text-amber-600 dark:border-amber-400/40 dark:bg-amber-950/40 dark:text-amber-300'
                          : 'border-emerald-900/15 bg-white text-[#4b6657] hover:bg-emerald-50 dark:border-emerald-400/20 dark:bg-[#0a1b14] dark:text-emerald-200/75'
                      }`}
                    >
                      <Heart
                        className={`h-4 w-4 ${favoriteDuas.includes(dua.id) ? 'fill-current' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>
              </div>

              {/* Offline Download Percentage Progress Bar */}
              {isDownloading && dlState && (
                <div className="mt-3 space-y-1.5 rounded-xl border border-emerald-700/20 bg-emerald-50/70 px-3.5 py-2.5 dark:border-emerald-400/25 dark:bg-emerald-950/50">
                  <div className="flex items-center justify-between text-xs font-semibold text-emerald-900 dark:text-emerald-200">
                    <span>
                      Offline download ho rahi hai... {dlState.percent}%
                      {dlState.totalBytes > 0
                        ? ` (${formatBytesMb(dlState.loadedBytes)} / ${formatBytesMb(dlState.totalBytes)})`
                        : dlState.loadedBytes > 0
                          ? ` (${formatBytesMb(dlState.loadedBytes)})`
                          : ''}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleDownload(dua)}
                      className="text-[11px] font-semibold text-emerald-800 underline hover:text-emerald-950 dark:text-emerald-300 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-900/15 dark:bg-emerald-400/20">
                    <div
                      className="h-full rounded-full bg-emerald-700 transition-all duration-150 dark:bg-emerald-400"
                      style={{ width: `${dlState.percent}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Seekable Audio Playback Progress Bar with Elapsed / Remaining / Total Time */}
              {isThisPlaying && (
                <div className="mt-3 space-y-1.5">
                  <div className="relative flex h-5 w-full items-center">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-900/15 dark:bg-emerald-400/20">
                      <div
                        className="h-full rounded-full bg-emerald-700 transition-[width] duration-75 dark:bg-emerald-400"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    {duration > 0 && (
                      <div
                        className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-emerald-700 shadow-sm dark:border-[#0d2219] dark:bg-emerald-400"
                        style={{ left: `${progressPct}%` }}
                        aria-hidden="true"
                      />
                    )}
                    <input
                      type="range"
                      min={0}
                      max={duration > 0 ? duration : 0}
                      step={0.1}
                      value={duration > 0 ? Math.min(displayTime, duration) : 0}
                      disabled={duration <= 0}
                      aria-label={`Seek ${dua.title}`}
                      onPointerDown={() => handleSeekStart(displayTime)}
                      onChange={(e) => handleSeekChange(Number(e.target.value))}
                      onPointerUp={(e) =>
                        handleSeekCommit(Number((e.target as HTMLInputElement).value))
                      }
                      onPointerCancel={() => setIsSeeking(false)}
                      onKeyUp={(e) =>
                        handleSeekCommit(Number((e.target as HTMLInputElement).value))
                      }
                      onBlur={() => setIsSeeking(false)}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-default"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-medium tabular-nums text-[#4b6657] dark:text-emerald-200/80">
                    <span>
                      {isBuffering && duration === 0
                        ? 'Recording load ho rahi hai...'
                        : `${formatTime(displayTime)} / ${duration > 0 ? formatTime(duration) : '--:--'}`}
                    </span>
                    <span>
                      {duration > 0
                        ? `Baqi: -${formatTime(remaining)}`
                        : isCached
                          ? 'Offline file'
                          : 'Online stream'}
                    </span>
                  </div>
                </div>
              )}

              {/* Clear Inline Error + Retry Button */}
              {cardErr && (
                <div
                  role="alert"
                  className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-800 dark:border-red-500/35 dark:bg-red-950/60 dark:text-red-200"
                >
                  <div className="flex items-center gap-2 font-semibold">
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{cardErr.message}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      cardErr.action === 'download'
                        ? void handleDownload(dua)
                        : void handlePlay(dua)
                    }
                    className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg bg-red-700 px-3 text-xs font-semibold text-white hover:bg-red-800 cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Dobara Try
                  </button>
                </div>
              )}

              {/* Clickable Arabic Words (scrolls naturally for long duas!) */}
              <div
                dir="rtl"
                className="font-arabic scalable-arabic mt-5 flex flex-wrap items-center gap-x-1.5 gap-y-2 text-[#0f2419] dark:text-[#eaf3ee]"
              >
                {dua.words.map((w, idx) => {
                  const isWordActive = wordHere?.index === idx;
                  return (
                    <button
                      key={`${dua.id}-${idx}`}
                      type="button"
                      onClick={() => handleWordClick(dua, idx, w.ar, w.roman)}
                      className={`rounded-xl px-1.5 py-0.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${
                        isWordActive
                          ? 'bg-emerald-800 text-white shadow-sm dark:bg-emerald-500 dark:text-emerald-950'
                          : 'hover:bg-emerald-100/80 dark:hover:bg-emerald-900/50'
                      }`}
                    >
                      {w.ar}
                    </button>
                  );
                })}
              </div>

              {wordHere && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-800/8 px-4 py-3 dark:bg-emerald-950/70">
                  <div className="flex flex-wrap items-center gap-3">
                    <Volume2
                      className="h-4 w-4 text-emerald-800 shrink-0 dark:text-emerald-300"
                      aria-hidden="true"
                    />
                    <span className="font-arabic text-2xl text-emerald-950 dark:text-emerald-50">
                      {wordHere.arabic}
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-emerald-700/40 dark:text-emerald-300/40"
                    >
                      →
                    </span>
                    <span className="text-base font-bold text-emerald-900 dark:text-emerald-200">
                      {wordHere.roman}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedWord(null)}
                    aria-label="Clear selected word"
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-emerald-900 hover:bg-emerald-200/60 dark:text-emerald-200 dark:hover:bg-emerald-800/60 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Roman Urdu (whitespace-pre-line preserves line breaks in long duas!) */}
              <p className="scalable-roman mt-5 whitespace-pre-line font-medium text-emerald-900 dark:text-emerald-300">
                {dua.roman}
              </p>

              {/* Urdu Tarjuma */}
              <p className="font-urdu scalable-urdu mt-4 whitespace-pre-line text-[#233b2e] dark:text-emerald-50/95">
                {dua.urdu}
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
