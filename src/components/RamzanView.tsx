import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Bell,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Loader2,
  MapPin,
  Moon,
  MoonStar,
  Pause,
  Play,
  RotateCcw,
  Square,
  Sun,
} from 'lucide-react';
import { getOrdinalSuffix, RAMZAN_DAILY_DUAS } from '../data/ramzanDailyDuas';
import {
  downloadAudioWithProgress,
  DUA_AUDIO_CACHE,
  getCachedAudioObjectUrl,
  isAudioCached,
} from '../services/audioEngine';
import { registerAudioStopHook } from '../services/globalBack';
import type { AzanTradition, CityLocation, RamzanAlarmSettings } from '../types';
import { formatEnglishDate, formatHijriDate } from '../utils/hijri';
import { type ComputedPrayerSchedule, formatPrayerTime } from '../utils/prayerTimes';
import {
  buildRamadanTimetable,
  computeRamadanCountdown,
  toTimeInputValue,
} from '../utils/ramzan';

interface RamzanViewProps {
  now: Date;
  location: CityLocation;
  namazMethod: AzanTradition;
  schedule: ComputedPrayerSchedule;
  ramzanAlarms: RamzanAlarmSettings;
  onChangeRamzanAlarms: (next: RamzanAlarmSettings) => void;
  notifPermission: 'default' | 'granted' | 'denied' | 'unsupported';
  exactAlarmAllowed: boolean;
  onRequestPermission: () => Promise<void>;
  onOpenSettings: () => void;
  onOpenLocationPicker: () => void;
}

type AudioSlot = 'daily' | 'sehri' | 'iftari';

const IFTARI_DUA_AUDIO = '/audio/ramzan/iftar-ki-dua.mp3';

const SEHRI_DUA = {
  arabic: 'وَبِصَوْمِ غَدٍ نَّوَيْتُ مِنْ شَهْرِ رَمَضَانَ',
  urdu: 'اور میں نے ماہِ رمضان کے کل کے روزے کی نیت کی۔',
  english: 'I intend to keep tomorrow’s fast in the month of Ramadan.',
};

const IFTARI_DUA = {
  arabic: 'اللَّهُمَّ لَكَ صُمْتُ وَعَلَى رِزْقِكَ أَفْطَرْتُ وَعَلَيْكَ تَوَكَّلْتُ',
  urdu: 'اے اللہ! میں نے تیرے لیے روزہ رکھا، تیرے ہی رزق سے افطار کیا اور تجھ ہی پر بھروسہ کیا۔',
  english: 'O Allah! I fasted for You, I broke my fast with Your sustenance, and in You I put my trust.',
  audioUrl: IFTARI_DUA_AUDIO,
};

function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function GoldToggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative inline-flex h-7 w-14 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
        checked
          ? 'border-[#f0cf6e] bg-[#d4af37]'
          : 'border-[#d4af37]/35 bg-[#041811]'
      }`}
    >
      <span
        className={`text-[10px] font-bold uppercase tracking-wide transition-opacity ${
          checked ? 'ml-1.5 text-[#062118] opacity-100' : 'opacity-0'
        }`}
      >
        ON
      </span>
      <span
        className={`absolute top-1 h-5 w-5 rounded-full shadow-sm transition-transform ${
          checked ? 'translate-x-8 bg-white' : 'translate-x-1 bg-emerald-200/75'
        }`}
      />
    </button>
  );
}

export function RamzanView({
  now,
  location,
  namazMethod,
  schedule,
  ramzanAlarms,
  onChangeRamzanAlarms,
  notifPermission,
  exactAlarmAllowed,
  onRequestPermission,
  onOpenLocationPicker,
}: RamzanViewProps) {
  const dayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;

  const timetable = useMemo(
    () => buildRamadanTimetable(location, namazMethod, now),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [location.id, location.lat, location.lng, location.name, namazMethod, dayKey]
  );

  const fullLocationLabel = useMemo(() => {
    const parts: string[] = [location.name];
    if (location.parentRegion) parts.push(location.parentRegion);
    if (
      location.province &&
      location.province.toLowerCase() !== location.name.toLowerCase()
    ) {
      parts.push(location.province);
    } else if (!location.province && location.country) {
      parts.push(location.country);
    }
    return parts.join(', ');
  }, [location.name, location.parentRegion, location.province, location.country]);

  const countdown = useMemo(
    () => computeRamadanCountdown(location, namazMethod, now),
    [location, namazMethod, now]
  );

  const defaultDay = timetable.currentRamadanDay;
  const [selectedDay, setSelectedDay] = useState<number>(defaultDay);

  const activeDailyDua = RAMZAN_DAILY_DUAS[selectedDay] ?? RAMZAN_DAILY_DUAS[1];
  const dailyDuaAudioUrl = `/audio/ramzan/ramzan-day-${selectedDay}.mp3`;
  const hijriDateText = useMemo(() => formatHijriDate(now), [now]);
  const englishDateText = useMemo(() => formatEnglishDate(now), [now]);

  // Single shared real MP3 audio player for Aaj Ki Dua, Sehri Dua & Iftari Dua
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objUrlRef = useRef<string | null>(null);
  const playSessionRef = useRef(0);

  const [playingSlot, setPlayingSlot] = useState<AudioSlot | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioError, setAudioError] = useState<{ slot: AudioSlot; message: string } | null>(null);
  const [cachedUrls, setCachedUrls] = useState<Record<string, boolean>>({});
  const [downloadingUrls, setDownloadingUrls] = useState<Record<string, number>>({});
  const [downloadErrors, setDownloadErrors] = useState<Record<string, string>>({});
  const downloadControllersRef = useRef<Record<string, AbortController>>({});

  useEffect(() => {
    let active = true;
    const uniqueUrls = Array.from(new Set([dailyDuaAudioUrl, IFTARI_DUA_AUDIO]));
    void (async () => {
      const results = await Promise.all(
        uniqueUrls.map(async (u) => [u, await isAudioCached(u, DUA_AUDIO_CACHE)] as const)
      );
      if (!active) return;
      setCachedUrls((prev) => {
        const next = { ...prev };
        for (const [u, ok] of results) {
          if (ok) next[u] = true;
        }
        return next;
      });
    })();
    return () => {
      active = false;
    };
  }, [dailyDuaAudioUrl]);

  const stopAudio = useCallback(() => {
    playSessionRef.current += 1;
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.ontimeupdate = null;
      audioRef.current.onloadedmetadata = null;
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
    setPlayingSlot(null);
    setIsPaused(false);
    setIsLoading(false);
    setCurrentTime(0);
    setDuration(0);
  }, []);

  useEffect(() => {
    const unregister = registerAudioStopHook(() => {
      if (audioRef.current && !audioRef.current.paused) {
        stopAudio();
        return true;
      }
      return false;
    });
    return () => {
      unregister();
      stopAudio();
      for (const ctrl of Object.values(downloadControllersRef.current)) {
        ctrl.abort();
      }
      downloadControllersRef.current = {};
    };
  }, [stopAudio]);

  const handleDownloadAudio = useCallback(async (url: string, silent = false) => {
    const existing = downloadControllersRef.current[url];
    if (existing) {
      if (!silent) {
        existing.abort();
        delete downloadControllersRef.current[url];
        setDownloadingUrls((prev) => {
          const next = { ...prev };
          delete next[url];
          return next;
        });
      }
      return;
    }

    if (!silent && typeof navigator !== 'undefined' && !navigator.onLine) {
      setDownloadErrors((prev) => ({
        ...prev,
        [url]: 'Pehle internet ON karke Download karein.',
      }));
      return;
    }

    setDownloadErrors((prev) => {
      if (!prev[url]) return prev;
      const next = { ...prev };
      delete next[url];
      return next;
    });

    try {
      await navigator.storage?.persist?.();
    } catch {
      // ignore storage persist rejection
    }

    const controller = new AbortController();
    downloadControllersRef.current[url] = controller;
    if (!silent) {
      setDownloadingUrls((prev) => ({ ...prev, [url]: 0 }));
    }

    try {
      await downloadAudioWithProgress({
        url,
        cacheName: DUA_AUDIO_CACHE,
        signal: controller.signal,
        onProgress: (percent) => {
          if (!silent) {
            setDownloadingUrls((prev) => ({ ...prev, [url]: percent }));
          }
        },
      });
      const verified = await isAudioCached(url, DUA_AUDIO_CACHE);
      if (verified) {
        setCachedUrls((prev) => ({ ...prev, [url]: true }));
      }
    } catch (err) {
      if (!silent && (err as Error)?.name !== 'AbortError') {
        setDownloadErrors((prev) => ({
          ...prev,
          [url]: 'Download nahi ho saka. Internet check karke dobara try karein.',
        }));
      }
    } finally {
      delete downloadControllersRef.current[url];
      if (!silent) {
        setDownloadingUrls((prev) => {
          const next = { ...prev };
          delete next[url];
          return next;
        });
      }
    }
  }, []);

  const handlePlayAudio = async (slot: AudioSlot, url: string) => {
    if (playingSlot === slot && isPaused && audioRef.current) {
      setAudioError(null);
      try {
        await audioRef.current.play();
        setIsPaused(false);
      } catch {
        setAudioError({
          slot,
          message: 'Recording nahi chali, internet check karein',
        });
      }
      return;
    }

    stopAudio();
    setAudioError(null);

    const sessionId = playSessionRef.current;
    const audio = new Audio();
    audio.preload = 'auto';
    audioRef.current = audio;

    setPlayingSlot(slot);
    setIsPaused(false);
    setIsLoading(true);
    setCurrentTime(0);
    setDuration(0);

    const syncDuration = () => {
      if (playSessionRef.current !== sessionId) return;
      if (audio.duration && Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(audio.duration);
      }
    };

    audio.onloadedmetadata = syncDuration;
    audio.oncanplay = () => {
      if (playSessionRef.current !== sessionId) return;
      syncDuration();
      setIsLoading(false);
    };
    audio.onwaiting = () => {
      if (playSessionRef.current !== sessionId) return;
      setIsLoading(true);
    };
    audio.onplaying = () => {
      if (playSessionRef.current !== sessionId) return;
      setIsLoading(false);
      setIsPaused(false);
    };
    audio.ontimeupdate = () => {
      if (playSessionRef.current !== sessionId) return;
      setCurrentTime(audio.currentTime || 0);
      syncDuration();
    };
    audio.onended = () => {
      if (playSessionRef.current !== sessionId) return;
      stopAudio();
    };
    audio.onerror = () => {
      if (playSessionRef.current !== sessionId) return;
      stopAudio();
      setAudioError({
        slot,
        message: 'Recording nahi chali, internet check karein',
      });
    };

    try {
      const cachedUrl = await getCachedAudioObjectUrl(url, DUA_AUDIO_CACHE);
      if (playSessionRef.current !== sessionId) {
        if (cachedUrl) URL.revokeObjectURL(cachedUrl);
        return;
      }
      if (cachedUrl) {
        objUrlRef.current = cachedUrl;
        audio.src = cachedUrl;
      } else {
        audio.src = url;
      }
      audio.load();
      await audio.play();
      if (playSessionRef.current !== sessionId) return;
      setIsLoading(false);
      if (!cachedUrl && typeof navigator !== 'undefined' && navigator.onLine) {
        void handleDownloadAudio(url, true);
      }
    } catch {
      if (playSessionRef.current !== sessionId) return;
      stopAudio();
      setAudioError({
        slot,
        message: 'Recording nahi chali, internet check karein',
      });
    }
  };

  const handlePauseAudio = () => {
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      setIsPaused(true);
      setIsLoading(false);
    }
  };

  const autoSehriValue = toTimeInputValue(schedule.fajr);
  const autoIftariValue = toTimeInputValue(schedule.maghrib);
  const effectiveSehriValue = ramzanAlarms.sehriCustomTime || autoSehriValue;
  const effectiveIftariValue = ramzanAlarms.iftariCustomTime || autoIftariValue;

  const formatHHMM12 = (hhmm: string): string => {
    const match = hhmm.match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return hhmm;
    const h24 = parseInt(match[1], 10);
    const m = match[2];
    const suffix = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 || 12;
    return `${h12}:${m} ${suffix}`;
  };

  const handleSeekAudio = (seconds: number) => {
    if (!audioRef.current || !Number.isFinite(seconds)) return;
    const clamped = Math.max(0, Math.min(duration || 0, seconds));
    audioRef.current.currentTime = clamped;
    setCurrentTime(clamped);
  };

  const toggleSehriAlarm = () => {
    const next = !ramzanAlarms.sehriEnabled;
    if (next && (notifPermission !== 'granted' || !exactAlarmAllowed)) {
      void onRequestPermission();
    }
    onChangeRamzanAlarms({ ...ramzanAlarms, sehriEnabled: next });
  };

  const toggleIftariAlarm = () => {
    const next = !ramzanAlarms.iftariEnabled;
    if (next && (notifPermission !== 'granted' || !exactAlarmAllowed)) {
      void onRequestPermission();
    }
    onChangeRamzanAlarms({ ...ramzanAlarms, iftariEnabled: next });
  };

  const renderAudioControls = (slot: AudioSlot, url: string) => {
    const active = playingSlot === slot;
    const errHere = audioError?.slot === slot ? audioError.message : null;
    const isCached = Boolean(cachedUrls[url]);
    const dlPct = downloadingUrls[url];
    const isDownloading = dlPct !== undefined;
    const dlErrHere = downloadErrors[url];

    return (
      <div className="mt-3 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handlePlayAudio(slot, url)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#d4af37] px-4 text-xs font-bold text-[#062118] transition-colors hover:bg-[#e4c253] cursor-pointer"
          >
            {active && isLoading && !isPaused ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-[#062118]" aria-hidden="true" />
            )}
            {active && isPaused ? 'Resume' : 'Play Audio'}
          </button>

          {isCached ? (
            <span className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-emerald-400/50 bg-emerald-950/60 px-3.5 text-xs font-bold text-emerald-300">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Download ho gayi
            </span>
          ) : (
            <button
              type="button"
              onClick={() => void handleDownloadAudio(url)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[#d4af37]/45 bg-[#0f3d2c] px-3.5 text-xs font-bold text-[#f0cf6e] hover:bg-[#16523c] cursor-pointer"
            >
              {isDownloading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span className="tabular-nums">{dlPct}%</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download
                </>
              )}
            </button>
          )}

          {active && (
            <>
              <button
                type="button"
                onClick={handlePauseAudio}
                disabled={isPaused}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#d4af37]/35 bg-[#0f3d2c] px-3 text-xs font-semibold text-[#f7f4eb] disabled:opacity-45 cursor-pointer"
              >
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                Pause
              </button>
              <button
                type="button"
                onClick={stopAudio}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border border-[#d4af37]/35 bg-[#0f3d2c] px-3 text-xs font-semibold text-[#f7f4eb] cursor-pointer"
              >
                <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                Stop
              </button>
            </>
          )}
        </div>

        {isDownloading && (
          <div className="space-y-1">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#041811]">
              <div
                className="h-full rounded-full bg-[#d4af37] transition-all duration-150"
                style={{ width: `${dlPct}%` }}
              />
            </div>
            <p className="text-[10px] font-semibold tabular-nums text-[#f0cf6e]">
              Download ho rahi hai... {dlPct}%
            </p>
          </div>
        )}

        {dlErrHere && !isDownloading && !isCached && (
          <p className="text-[11px] font-medium text-rose-300">{dlErrHere}</p>
        )}

        {active && (
          <div className="space-y-1">
            <input
              type="range"
              aria-label="Audio progress"
              min={0}
              max={duration > 0 ? duration : 1}
              step={0.1}
              value={Math.min(currentTime, duration > 0 ? duration : 1)}
              onChange={(e) => handleSeekAudio(parseFloat(e.target.value))}
              disabled={duration <= 0}
              className="h-1.5 w-full cursor-pointer accent-[#d4af37] disabled:cursor-default"
            />
            <div className="flex justify-between text-[10px] font-medium tabular-nums text-emerald-100/75">
              <span>{formatAudioTime(currentTime)}</span>
              <span>
                {duration > 0
                  ? `${formatAudioTime(duration)} (baqi ${formatAudioTime(Math.max(0, duration - currentTime))})`
                  : 'Loading...'}
              </span>
            </div>
          </div>
        )}

        {errHere && (
          <div className="flex items-center justify-between gap-2 rounded-lg border border-rose-400/50 bg-rose-950/60 px-3 py-2 text-[11px] text-rose-100">
            <span className="flex items-center gap-1.5 font-medium">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {errHere}
            </span>
            <button
              type="button"
              onClick={() => void handlePlayAudio(slot, url)}
              className="inline-flex shrink-0 items-center gap-1 rounded-md bg-rose-600 px-2.5 py-1 text-[10px] font-bold text-white cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Dobara Try
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5 pb-10">
      {/* HERO: Dark Green & Gold Islamic Ramzan Dashboard */}
      <section className="relative overflow-hidden rounded-2xl border border-[var(--dt-border)] dt-hero-surface p-5 text-[var(--dt-text)] shadow-xl sm:p-6">
        {/* Decorative Islamic Hanging Lanterns & Crescent SVG */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 140"
          className="pointer-events-none absolute -top-2 left-3 h-28 w-20 text-[#d4af37]/30"
          fill="none"
        >
          <line x1="30" y1="0" x2="30" y2="38" stroke="currentColor" strokeWidth="1.5" />
          <path d="M22 44 L38 44 L42 62 L30 74 L18 62 Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.18" />
          <line x1="72" y1="0" x2="72" y2="24" stroke="currentColor" strokeWidth="1.5" />
          <path d="M65 29 L79 29 L82 44 L72 54 L62 44 Z" stroke="currentColor" strokeWidth="1.5" fill="currentColor" fillOpacity="0.14" />
        </svg>

        {/* Subtle Mosque Silhouette at Bottom */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 70"
          preserveAspectRatio="none"
          className="pointer-events-none absolute bottom-0 left-0 right-0 h-14 w-full text-[#d4af37]/10"
          fill="currentColor"
        >
          <path d="M0 70V52h34V34l4-10 4 10v18h28c4-18 20-30 40-30s36 12 40 30h26c6-24 24-40 44-40s38 16 44 40h30V26l5-14 5 14v26h32c3-14 14-24 28-24s25 10 28 24h26v18H0z" />
        </svg>

        <div className="relative z-10 space-y-5">
          {/* Top Header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#d4af37]/50 bg-[#d4af37]/15 text-[#f0cf6e]">
                <Moon className="h-6 w-6 fill-[#d4af37]/30" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[#f0cf6e]">
                  Ramzan Mubarak
                </h1>
                <p className="text-xs font-medium text-emerald-100/80">
                  {timetable.isCurrentlyRamadan
                    ? `Day ${timetable.currentRamadanDay} of Ramadan • ${timetable.ramadanYearAH} AH`
                    : `Upcoming Ramadan ${timetable.ramadanYearAH} AH • ${timetable.daysUntilRamadan} din baqi`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenLocationPicker}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#d4af37]/40 bg-[#0d3829] px-3 py-2 text-xs font-semibold text-[#f0cf6e] hover:bg-[#144d39] cursor-pointer"
            >
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{location.name}</span>
            </button>
          </div>

          {/* Dates */}
          <div className="rounded-xl border border-[#d4af37]/30 bg-[#07261b]/80 px-4 py-3 text-center">
            <p className="text-lg font-bold tracking-wide text-[#f0cf6e] sm:text-xl">
              🌙 {hijriDateText}
            </p>
            <p className="mt-0.5 text-xs text-emerald-100/80">{englishDateText}</p>
          </div>

          {/* Sehri End & Iftari Times */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#d4af37]/30 bg-[#0a2f22]/90 p-3.5 text-center">
              <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#f0cf6e]">
                <MoonStar className="h-3.5 w-3.5" aria-hidden="true" />
                Sehri End
              </div>
              <p className="mt-1 text-xl font-bold tabular-nums text-white sm:text-2xl">
                {formatPrayerTime(schedule.fajr)}
              </p>
            </div>

            <div className="rounded-xl border border-[#d4af37]/30 bg-[#0a2f22]/90 p-3.5 text-center">
              <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#f0cf6e]">
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                Iftari
              </div>
              <p className="mt-1 text-xl font-bold tabular-nums text-white sm:text-2xl">
                {formatPrayerTime(schedule.maghrib)}
              </p>
            </div>
          </div>

          {/* Live Countdown Timer */}
          <div className="rounded-xl bg-gradient-to-r from-[#c79f28] via-[#f0cf6e] to-[#c79f28] p-4 text-center text-[#062118] shadow-md">
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {countdown.label}
            </div>
            <p className="mt-1 text-3xl font-extrabold tracking-widest tabular-nums sm:text-4xl">
              {countdown.formattedHMS}
            </p>
            <p className="mt-1 text-[11px] font-semibold opacity-85">
              {countdown.isFastingNow
                ? `Roza baqi waqt: ${countdown.fastingRemainingHMS}`
                : countdown.sublabel}
            </p>
          </div>
        </div>
      </section>

      {/* AAJ KI DUA (DUA OF THE DAY) */}
      <section
        aria-label="Aaj Ki Dua"
        className="rounded-2xl border border-[var(--dt-border)] bg-[var(--dt-card)] p-5 text-[var(--dt-text)] shadow-lg sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d4af37]/25 pb-3.5">
          <div>
            <h2 className="text-lg font-bold text-[#f0cf6e]">Aaj Ki Dua</h2>
            <p className="text-xs text-emerald-100/80">
              Dua of the Day • {getOrdinalSuffix(selectedDay)} Ramzan
            </p>
          </div>
          {selectedDay !== defaultDay && (
            <button
              type="button"
              onClick={() => {
                if (playingSlot === 'daily') stopAudio();
                setSelectedDay(defaultDay);
              }}
              className="rounded-lg border border-[#d4af37]/40 bg-[#d4af37]/15 px-3 py-1.5 text-[11px] font-semibold text-[#f0cf6e] cursor-pointer"
            >
              Aaj par jayein
            </button>
          )}
        </div>

        <div className="mt-4 rounded-xl border border-[#d4af37]/20 bg-[#07261b]/80 p-4">
          <p
            dir="rtl"
            className="font-arabic text-right text-2xl leading-[2.15] text-[#faf7ee] sm:text-3xl"
          >
            {activeDailyDua.arabic}
          </p>

          <div
            aria-hidden="true"
            className="my-3.5 h-px w-full bg-gradient-to-r from-transparent via-[#d4af37]/40 to-transparent"
          />

          <p
            dir="rtl"
            className="font-urdu text-right text-lg leading-[2.05] text-[#f0cf6e]"
          >
            {activeDailyDua.urdu}
          </p>

          <p className="mt-3 border-t border-[#d4af37]/15 pt-3 text-sm leading-relaxed text-emerald-50/90">
            {activeDailyDua.english}
          </p>

          {renderAudioControls('daily', dailyDuaAudioUrl)}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              if (playingSlot === 'daily') stopAudio();
              setSelectedDay((d) => (d > 1 ? d - 1 : 1));
            }}
            disabled={selectedDay <= 1}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#d4af37]/35 bg-[#0f3d2c] px-3 text-xs font-bold text-[#f7f4eb] hover:bg-[#15513b] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4 text-[#f0cf6e]" aria-hidden="true" />
            Previous Day
          </button>
          <button
            type="button"
            onClick={() => {
              if (playingSlot === 'daily') stopAudio();
              setSelectedDay((d) => (d < 30 ? d + 1 : 30));
            }}
            disabled={selectedDay >= 30}
            className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#d4af37]/35 bg-[#0f3d2c] px-3 text-xs font-bold text-[#f7f4eb] hover:bg-[#15513b] disabled:opacity-40 cursor-pointer"
          >
            Next Day
            <ChevronRight className="h-4 w-4 text-[#f0cf6e]" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* SEHRI DUA & IFTARI DUA CARDS */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <article className="rounded-2xl border border-[#d4af37]/35 bg-[#0a2f22] p-5 text-[#f7f4eb] shadow-md">
          <div className="flex items-center gap-2 text-[#f0cf6e]">
            <MoonStar className="h-5 w-5" aria-hidden="true" />
            <h3 className="text-base font-bold">Sehri Dua</h3>
          </div>
          <p dir="rtl" className="font-arabic mt-3 text-right text-2xl leading-[2.1] text-white">
            {SEHRI_DUA.arabic}
          </p>
          <p dir="rtl" className="font-urdu mt-2.5 text-right text-base leading-loose text-[#f0cf6e]">
            {SEHRI_DUA.urdu}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-emerald-100/85">
            {SEHRI_DUA.english}
          </p>
          <p className="mt-3 border-t border-[#d4af37]/15 pt-2.5 text-[11px] font-medium text-emerald-100/75">
            Real human audio available nahi — abhi text padhein
          </p>
        </article>

        <article className="rounded-2xl border border-[#d4af37]/35 bg-[#0a2f22] p-5 text-[#f7f4eb] shadow-md">
          <div className="flex items-center gap-2 text-[#f0cf6e]">
            <Sun className="h-5 w-5" aria-hidden="true" />
            <h3 className="text-base font-bold">Iftari Dua</h3>
          </div>
          <p dir="rtl" className="font-arabic mt-3 text-right text-2xl leading-[2.1] text-white">
            {IFTARI_DUA.arabic}
          </p>
          <p dir="rtl" className="font-urdu mt-2.5 text-right text-base leading-loose text-[#f0cf6e]">
            {IFTARI_DUA.urdu}
          </p>
          <p className="mt-2 text-xs leading-relaxed text-emerald-100/85">
            {IFTARI_DUA.english}
          </p>
          {renderAudioControls('iftari', IFTARI_DUA.audioUrl)}
        </article>
      </section>

      {/* 30 DAYS RAMADAN TIMETABLE */}
      <section className="overflow-hidden rounded-2xl border border-[#d4af37]/40 bg-[#0a2f22] text-[#f7f4eb] shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d4af37]/25 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <CalendarDays className="h-5 w-5 text-[#f0cf6e]" aria-hidden="true" />
            <div>
              <h3 className="text-base font-bold text-[#f0cf6e]">
                30 Days Ramadan Timetable
              </h3>
              <p className="text-[11px] text-emerald-100/75">
                {fullLocationLabel}, Ramadan {timetable.ramadanYearAH} AH
              </p>
              <p className="mt-0.5 text-[10px] text-[#f0cf6e]/80">
                Chand par munhasir hai
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenLocationPicker}
            className="rounded-lg border border-[#d4af37]/35 bg-[#0f3d2c] px-3 py-1.5 text-[11px] font-semibold text-[#f0cf6e] hover:bg-[#15513b] cursor-pointer"
          >
            City Badlein
          </button>
        </div>

        <div className="max-h-[420px] overflow-x-auto overflow-y-auto">
          <table className="w-full min-w-[320px] text-left text-xs">
            <thead className="sticky top-0 z-10 bg-[#062118] text-[11px] font-bold uppercase tracking-wider text-[#f0cf6e]">
              <tr>
                <th className="px-4 py-3">Day</th>
                <th className="px-3 py-3">Date</th>
                <th className="px-3 py-3 text-right">Sehri End</th>
                <th className="px-4 py-3 text-right">Iftari</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#d4af37]/15">
              {timetable.rows.map((row) => (
                <tr
                  key={row.day}
                  className={
                    row.isToday
                      ? 'bg-[#d4af37]/20 font-bold text-[#f0cf6e]'
                      : 'hover:bg-white/5 text-emerald-50'
                  }
                >
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    {row.day} Ramzan
                    {row.isToday && (
                      <span className="ml-1.5 text-[10px] font-bold text-[#f0cf6e]">• Aaj</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 whitespace-nowrap text-emerald-100/80">
                    {row.dateLabel} ({row.weekdayShort})
                  </td>
                  <td className="px-3 py-2.5 text-right font-semibold tabular-nums whitespace-nowrap">
                    {row.sehriLabel}
                  </td>
                  <td className="px-4 py-2.5 text-right font-semibold tabular-nums whitespace-nowrap">
                    {row.iftariLabel}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* RAMADAN ALARM SETTINGS */}
      <section className="rounded-2xl border border-[#d4af37]/40 bg-[#0a2f22] p-5 text-[#f7f4eb] shadow-lg">
        <div className="mb-4 flex items-center gap-2.5 border-b border-[#d4af37]/20 pb-3">
          <Bell className="h-5 w-5 text-[#f0cf6e]" aria-hidden="true" />
          <h3 className="text-base font-bold text-[#f0cf6e]">Ramzan Alarm Settings</h3>
        </div>

        {(notifPermission !== 'granted' || !exactAlarmAllowed) && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/60 bg-rose-950/65 p-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-rose-200">
                Alarm ke liye permission on karein
              </p>
              <p className="mt-0.5 text-[11px] text-rose-100/80">
                {!exactAlarmAllowed
                  ? 'Alarms & reminders permission allow karein taake Sehri aur Iftari alarm exact waqt par baje.'
                  : 'Notification permission allow karein taake Sehri aur Iftari alert mil sake.'}
              </p>
              <button
                type="button"
                onClick={() => void onRequestPermission()}
                className="mt-2 rounded-lg bg-rose-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-rose-500 cursor-pointer"
              >
                Permission On Karein
              </button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {/* Sehri Alarm */}
          <div className="rounded-xl border border-[#d4af37]/25 bg-[#07261b] p-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Bell className="h-4 w-4 text-[#f0cf6e]" aria-hidden="true" />
                <span className="text-sm font-bold text-[#f7f4eb]">Sehri Alarm</span>
              </div>
              <GoldToggle
                checked={ramzanAlarms.sehriEnabled}
                onChange={toggleSehriAlarm}
                label="Sehri Alarm ON ya OFF"
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#d4af37]/15 pt-2.5">
              <label
                htmlFor="sehri-alarm-time"
                className="text-xs font-medium text-emerald-100/80"
              >
                Alarm Time:
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="sehri-alarm-time"
                  type="time"
                  value={effectiveSehriValue}
                  onChange={(e) =>
                    onChangeRamzanAlarms({
                      ...ramzanAlarms,
                      sehriCustomTime: e.target.value,
                    })
                  }
                  className="rounded-lg border border-[#d4af37]/40 bg-[#0a2f22] px-2.5 py-1.5 text-xs font-semibold tabular-nums text-[#f0cf6e] focus:border-[#f0cf6e] focus:outline-none"
                />
                {ramzanAlarms.sehriCustomTime && (
                  <button
                    type="button"
                    onClick={() =>
                      onChangeRamzanAlarms({ ...ramzanAlarms, sehriCustomTime: '' })
                    }
                    className="rounded-lg border border-[#d4af37]/30 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-100/85 hover:bg-white/10 cursor-pointer"
                  >
                    Auto
                  </button>
                )}
              </div>
            </div>
            {ramzanAlarms.sehriEnabled && (
              <p className="mt-2 text-[11px] font-semibold text-emerald-300">
                Alarm ON • Rozana {formatHHMM12(effectiveSehriValue)} par bajega
                {ramzanAlarms.sehriCustomTime ? ' (Custom time)' : ` (${location.name} auto)`}
              </p>
            )}
          </div>

          {/* Iftari Alarm */}
          <div className="rounded-xl border border-[#d4af37]/25 bg-[#07261b] p-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Bell className="h-4 w-4 text-[#f0cf6e]" aria-hidden="true" />
                <span className="text-sm font-bold text-[#f7f4eb]">Iftari Alarm</span>
              </div>
              <GoldToggle
                checked={ramzanAlarms.iftariEnabled}
                onChange={toggleIftariAlarm}
                label="Iftari Alarm ON ya OFF"
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#d4af37]/15 pt-2.5">
              <label
                htmlFor="iftari-alarm-time"
                className="text-xs font-medium text-emerald-100/80"
              >
                Alarm Time:
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="iftari-alarm-time"
                  type="time"
                  value={effectiveIftariValue}
                  onChange={(e) =>
                    onChangeRamzanAlarms({
                      ...ramzanAlarms,
                      iftariCustomTime: e.target.value,
                    })
                  }
                  className="rounded-lg border border-[#d4af37]/40 bg-[#0a2f22] px-2.5 py-1.5 text-xs font-semibold tabular-nums text-[#f0cf6e] focus:border-[#f0cf6e] focus:outline-none"
                />
                {ramzanAlarms.iftariCustomTime && (
                  <button
                    type="button"
                    onClick={() =>
                      onChangeRamzanAlarms({ ...ramzanAlarms, iftariCustomTime: '' })
                    }
                    className="rounded-lg border border-[#d4af37]/30 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-100/85 hover:bg-white/10 cursor-pointer"
                  >
                    Auto
                  </button>
                )}
              </div>
            </div>
            {ramzanAlarms.iftariEnabled && (
              <p className="mt-2 text-[11px] font-semibold text-emerald-300">
                Alarm ON • Rozana {formatHHMM12(effectiveIftariValue)} par bajega
                {ramzanAlarms.iftariCustomTime ? ' (Custom time)' : ` (${location.name} auto)`}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
