import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  ChevronLeft,
  Download,
  Loader2,
  Pause,
  Play,
  Repeat,
  Settings,
  Share2,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import {
  cacheAudioUrl,
  getCachedAudioObjectUrl,
  QURAN_AUDIO_CACHE,
} from '../services/audioEngine';
import {
  fetchEnglishSurah,
  getCachedEnglishSurah,
} from '../services/englishTarjuma';
import { registerAudioStopHook } from '../services/globalBack';
import {
  formatSurahDisplayName,
  formatSurahMeaning,
  toArabicIndicDigits,
} from '../services/mushafApi';
import {
  type ActiveAudioTrack,
  checkSurahModeCached,
  downloadSurahModeOffline,
  fetchEditionAudioUrls,
  loadSavedAudioMode,
  loadSavedRepeatAyah,
  loadSavedVoiceGender,
  MODE_OPTIONS,
  pickFemaleUrduVoice,
  type PlaybackVoiceGender,
  saveAudioMode,
  saveRepeatAyah,
  saveVoiceGender,
  type SurahAudioMode,
} from '../services/surahPlaybackService';
import type { QariId, SurahDetail, TarjumaMode, WordRepeatCount, WordTeacherId } from '../types';
import { tokenizeAyahWords } from '../utils/arabicRomanUrdu';
import {
  getQuranFontStyle,
  loadQuranReadingSettings,
  type QuranReadingSettings,
  saveQuranReadingSettings,
  URDU_JAMEEL_FONT_FAMILY,
} from '../utils/quranReadingSettings';
import { QuranReadingSettingsScreen } from './QuranReadingSettingsScreen';

interface SurahReaderViewProps {
  surah: SurahDetail;
  indoPakArabicMap: Record<number, string> | null;
  romanTranslitMap: Record<number, string> | null;
  jalandhryUrduMap: Record<number, string> | null;
  englishMap: Record<number, string> | null;
  loadingEnglish: boolean;
  tarjumaMode: TarjumaMode;
  qariId: QariId;
  textScale: number;
  onChangeTextScale?: (scale: number) => void;
  playingAyah: number | null;
  isAudioPaused: boolean;
  isPlayingFullSurah: boolean;
  audioCurrentTime: number;
  audioDuration: number;
  repeatMode: 'off' | 'ayah' | 'surah';
  reciterGender: 'male' | 'female';
  audioStatusNote: string | null;
  cachedAyahs: Record<number, boolean>;
  savingSurahProgress: { done: number; total: number } | null;
  selectedWordKey: string | null;
  selectedWordInfo: {
    ayahNumber: number;
    arabic: string;
    roman: string;
  } | null;
  wordTeacherId: WordTeacherId;
  onChangeWordTeacher: (id: WordTeacherId) => void;
  wordRepeatCount: WordRepeatCount;
  onChangeWordRepeat: (count: WordRepeatCount) => void;
  onReplaySelectedWord: () => void;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onBack: () => void;
  onPlayAyah: (ayahNumber: number, continueChain: boolean) => void;
  onTogglePause: () => void;
  onStopTilawat: () => void;
  onSeekAudio: (seconds: number) => void;
  onPrevAyah: (fromAyah: number) => void;
  onNextAyah: (fromAyah: number) => void;
  onCycleRepeat: () => void;
  onSelectReciterGender: (gender: 'male' | 'female') => void;
  onSaveOffline: () => void;
  onWordClick: (
    surahNumber: number,
    ayahNumber: number,
    rawIndex1: number,
    wordOrdinal1: number,
    arabicRaw: string,
    roman: string
  ) => void;
  onClearSelectedWord: () => void;
  initialVerseNumber?: number;
}

/** Authentic stepped double-line L-corner ornament matching printed Pakistani Mushaf borders */
function MushafCornerOrnament({
  position,
  size = 18,
  offsetClass,
  bgColor = '#FFFDF6',
  strokeColor = '#2C2418',
}: {
  position: 'tl' | 'tr' | 'bl' | 'br';
  size?: number;
  offsetClass?: string;
  bgColor?: string;
  strokeColor?: string;
}) {
  const posClass =
    offsetClass ??
    (position === 'tl'
      ? 'top-[2px] left-[2px]'
      : position === 'tr'
        ? 'top-[2px] right-[2px]'
        : position === 'bl'
          ? 'bottom-[2px] left-[2px]'
          : 'bottom-[2px] right-[2px]');

  const rot =
    position === 'tl'
      ? 0
      : position === 'tr'
        ? 90
        : position === 'br'
          ? 180
          : 270;

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={`pointer-events-none absolute ${posClass}`}
      style={{ transform: `rotate(${rot}deg)` }}
    >
      <rect x="0" y="0" width="9" height="9" fill={bgColor} />
      <path
        d="M1 23V6C1 3.24 3.24 1 6 1H23"
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.2"
      />
      <path
        d="M4.5 23V9.5C4.5 6.74 6.74 4.5 9.5 4.5H23"
        fill="none"
        stroke={strokeColor}
        strokeWidth="1"
      />
      <path
        d="M8.5 19V8.5H19"
        fill="none"
        stroke={strokeColor}
        strokeWidth="0.9"
      />
      <rect x="1" y="1" width="5.5" height="5.5" fill="none" stroke={strokeColor} strokeWidth="1" />
    </svg>
  );
}

/** Graceful thin horizontal divider with central curled flourish under (مدنی سورہ)/(مکی سورہ) */
function MushafDividerFlourish({ strokeColor = '#2C2418' }: { strokeColor?: string }) {
  return (
    <div
      className="mx-auto my-2 flex w-full max-w-[230px] items-center justify-center"
      aria-hidden="true"
    >
      <svg viewBox="0 0 240 16" className="h-4 w-full" fill="none">
        <line x1="2" y1="8" x2="100" y2="8" stroke={strokeColor} strokeWidth="0.9" />
        <path
          d="M100 8C105 8 106 3 111 3C115 3 117 11 120 11C123 11 125 3 129 3C134 3 135 8 140 8"
          stroke={strokeColor}
          strokeWidth="1"
          strokeLinecap="round"
        />
        <circle cx="120" cy="6.5" r="1.2" fill={strokeColor} />
        <line x1="140" y1="8" x2="238" y2="8" stroke={strokeColor} strokeWidth="0.9" />
      </svg>
    </div>
  );
}

/** Double-circle Arabic-Indic ayah end number ornament (١ ٢ ٣ ٤) */
function AyahEndCircle({
  number,
  active,
  strokeColor = '#3A3224',
  textColor = '#1E1A14',
  onClick,
}: {
  number: number;
  active: boolean;
  strokeColor?: string;
  textColor?: string;
  onClick: () => void;
}) {
  const arabicDigits = toArabicIndicDigits(number);
  const isThreeDigit = number >= 100;

  return (
    <button
      type="button"
      dir="ltr"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      aria-label={`Play Ayah ${number}`}
      className={`mx-1.5 inline-flex items-center justify-center align-middle rounded-full transition-colors cursor-pointer select-none ${
        active ? 'bg-[#D5F2DA] text-[#074D32]' : 'bg-transparent hover:bg-[#19A95B]/12'
      }`}
      style={{
        width: isThreeDigit ? '2.2rem' : '1.95rem',
        height: isThreeDigit ? '2.2rem' : '1.95rem',
        border: active ? '1.35px solid #19A95B' : `1.25px solid ${strokeColor}`,
        color: active ? '#074D32' : textColor,
        padding: '2px',
        fontFamily: 'var(--font-sans)',
      }}
    >
      <span
        className="flex h-full w-full items-center justify-center rounded-full font-semibold leading-none"
        style={{
          border: active ? '0.85px solid #19A95B' : `0.8px solid ${strokeColor}`,
          fontSize: isThreeDigit ? '0.68rem' : '0.82rem',
        }}
      >
        {arabicDigits}
      </span>
    </button>
  );
}

function getTracksForMode(mode: SurahAudioMode): Exclude<ActiveAudioTrack, null>[] {
  switch (mode) {
    case 'arabic':
      return ['arabic'];
    case 'urdu':
      return ['urdu'];
    case 'arabic-urdu':
      return ['arabic', 'urdu'];
    case 'teeno':
      return ['arabic', 'urdu', 'english'];
  }
}

export function SurahReaderView({
  surah,
  indoPakArabicMap,
  romanTranslitMap,
  jalandhryUrduMap,
  englishMap,
  loadingEnglish,
  textScale,
  onChangeTextScale,
  selectedWordKey,
  selectedWordInfo,
  onReplaySelectedWord,
  isBookmarked,
  onToggleBookmark,
  onBack,
  onStopTilawat,
  onWordClick,
  onClearSelectedWord,
  initialVerseNumber = 1,
}: SurahReaderViewProps) {
  const [activeVerse, setActiveVerse] = useState<number>(initialVerseNumber);
  const [playerOpen, setPlayerOpen] = useState(false);
  const [fontDrawerOpen, setFontDrawerOpen] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);
  const [readingSettings, setReadingSettings] = useState<QuranReadingSettings>(
    loadQuranReadingSettings
  );

  // Local en.sahih map fallback so English translation is ALWAYS shown below Urdu
  const [localEnglishMap, setLocalEnglishMap] = useState<Record<number, string> | null>(() =>
    englishMap ?? getCachedEnglishSurah(surah.number)
  );
  const [localLoadingEnglish, setLocalLoadingEnglish] = useState(false);

  // New sequential player state
  const [audioMode, setAudioMode] = useState<SurahAudioMode>(loadSavedAudioMode);
  const [voiceGender, setVoiceGender] = useState<PlaybackVoiceGender>(loadSavedVoiceGender);
  const [repeatAyah, setRepeatAyah] = useState<boolean>(loadSavedRepeatAyah);

  const [currentAyahPlaying, setCurrentAyahPlaying] = useState<number | null>(null);
  const [activeTrack, setActiveTrack] = useState<ActiveAudioTrack>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  // Offline download state for current surah + mode
  const [isOfflineReady, setIsOfflineReady] = useState(false);
  const [offlineProgress, setOfflineProgress] = useState<{ done: number; total: number } | null>(null);
  const offlineAbortRef = useRef<AbortController | null>(null);

  // Single-audio refs & monotonic run token
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const objUrlRef = useRef<string | null>(null);
  const runIdRef = useRef(0);
  const activeModeRef = useRef<SurahAudioMode>(audioMode);
  const activeVoiceRef = useRef<PlaybackVoiceGender>(voiceGender);
  const repeatAyahRef = useRef<boolean>(repeatAyah);
  const pausedWithTtsRef = useRef(false);
  const currentAyahRef = useRef<number | null>(null);
  const isPausedRef = useRef(false);

  useEffect(() => {
    saveQuranReadingSettings(readingSettings);
  }, [readingSettings]);

  useEffect(() => {
    activeModeRef.current = audioMode;
    saveAudioMode(audioMode);
  }, [audioMode]);

  useEffect(() => {
    activeVoiceRef.current = voiceGender;
    saveVoiceGender(voiceGender);
  }, [voiceGender]);

  useEffect(() => {
    repeatAyahRef.current = repeatAyah;
    saveRepeatAyah(repeatAyah);
  }, [repeatAyah]);

  useEffect(() => {
    currentAyahRef.current = currentAyahPlaying;
  }, [currentAyahPlaying]);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  // Sync English translation (en.sahih) from prop or fetch/cache directly
  useEffect(() => {
    if (englishMap) {
      setLocalEnglishMap(englishMap);
      setLocalLoadingEnglish(false);
      return;
    }
    const cached = getCachedEnglishSurah(surah.number);
    if (cached) {
      setLocalEnglishMap(cached);
      setLocalLoadingEnglish(false);
      return;
    }
    let alive = true;
    setLocalLoadingEnglish(true);
    void fetchEnglishSurah(surah.number).then((map) => {
      if (!alive) return;
      if (map) setLocalEnglishMap(map);
      setLocalLoadingEnglish(false);
    });
    return () => {
      alive = false;
    };
  }, [surah.number, englishMap]);

  // Warm up speechSynthesis voices on browsers that populate them asynchronously
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.getVoices();
    const handler = () => {
      window.speechSynthesis.getVoices();
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', handler);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', handler);
    };
  }, []);

  // Check whether current surah's audio for selected mode is already saved offline
  useEffect(() => {
    let alive = true;
    void checkSurahModeCached(surah.number, surah.numberOfAyahs, audioMode, voiceGender).then(
      (ok) => {
        if (alive) setIsOfflineReady(ok);
      }
    );
    return () => {
      alive = false;
    };
  }, [surah.number, surah.numberOfAyahs, audioMode, voiceGender]);

  const activeFont = useMemo(
    () => getQuranFontStyle(readingSettings.fontStyle),
    [readingSettings.fontStyle]
  );

  const showArabicOnly = readingSettings.readingMode === 'arabic-only';
  const showUrduLine = !showArabicOnly && readingSettings.showUrdu;
  const showTranslitLine = !showArabicOnly && readingSettings.showTransliteration;

  const displaySurahName = useMemo(
    () => formatSurahDisplayName(surah.number, surah.englishName),
    [surah.number, surah.englishName]
  );
  const displaySurahMeaning = useMemo(
    () => formatSurahMeaning(surah.number, surah.englishNameTranslation),
    [surah.number, surah.englishNameTranslation]
  );

  const currentVerseDisplay = currentAyahPlaying ?? activeVerse;
  const revelationUrdu =
    surah.revelationType.toLowerCase() === 'medinan' ? '(مدنی سورہ)' : '(مکی سورہ)';
  const showBismillahBanner = surah.number !== 1 && surah.number !== 9;

  const getAyahArabic = useCallback(
    (ayahNumber: number, fallbackAr: string) => indoPakArabicMap?.[ayahNumber] || fallbackAr,
    [indoPakArabicMap]
  );

  const getAyahRoman = useCallback(
    (ayahNumber: number, fallbackTr: string) => romanTranslitMap?.[ayahNumber] || fallbackTr,
    [romanTranslitMap]
  );

  const getAyahUrdu = useCallback(
    (ayahNumber: number, fallbackUr: string) => jalandhryUrduMap?.[ayahNumber] || fallbackUr,
    [jalandhryUrduMap]
  );

  const effectiveEnglishMap = englishMap ?? localEnglishMap;
  const isEnglishLoading = loadingEnglish || localLoadingEnglish;

  /** Immediately stops all active <audio> elements and SpeechSynthesis utterances. */
  const stopMediaOnly = useCallback(() => {
    if (audioElRef.current) {
      audioElRef.current.onended = null;
      audioElRef.current.onerror = null;
      audioElRef.current.onwaiting = null;
      audioElRef.current.onplaying = null;
      audioElRef.current.oncanplay = null;
      audioElRef.current.pause();
      audioElRef.current.src = '';
      audioElRef.current = null;
    }
    if (objUrlRef.current) {
      URL.revokeObjectURL(objUrlRef.current);
      objUrlRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore speechSynthesis errors
      }
    }
    pausedWithTtsRef.current = false;
  }, []);

  const stopPlayback = useCallback(() => {
    runIdRef.current += 1;
    stopMediaOnly();
    onStopTilawat();
    setCurrentAyahPlaying(null);
    setActiveTrack(null);
    setIsPaused(false);
    setIsLoadingAudio(false);
    setAudioError(null);
  }, [onStopTilawat, stopMediaOnly]);

  // Register with global back/audio-stop hook so switching tabs/Azan stops this player immediately
  useEffect(() => {
    const unregister = registerAudioStopHook(() => {
      if (currentAyahRef.current !== null || audioElRef.current) {
        stopPlayback();
        return true;
      }
      return false;
    });
    return () => {
      unregister();
      runIdRef.current += 1;
      stopMediaOnly();
      offlineAbortRef.current?.abort();
    };
  }, [stopMediaOnly, stopPlayback]);

  // Auto-scroll smoothly to currently playing ayah card
  useEffect(() => {
    if (currentAyahPlaying === null) return;
    setActiveVerse(currentAyahPlaying);
    const el = document.getElementById(`ayah-${surah.number}-${currentAyahPlaying}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [currentAyahPlaying, surah.number]);

  /** Plays a single recorded track URL and resolves 'ended' | 'aborted' | 'error'. */
  const playRecordedTrack = useCallback(
    async (
      url: string,
      myRunId: number
    ): Promise<'ended' | 'aborted' | 'error'> => {
      if (runIdRef.current !== myRunId) return 'aborted';

      const cachedUrl = await getCachedAudioObjectUrl(url, QURAN_AUDIO_CACHE);
      if (runIdRef.current !== myRunId) {
        if (cachedUrl) URL.revokeObjectURL(cachedUrl);
        return 'aborted';
      }

      const src = cachedUrl || url;
      if (cachedUrl) objUrlRef.current = cachedUrl;

      return new Promise<'ended' | 'aborted' | 'error'>((resolve) => {
        let settled = false;
        const finish = (outcome: 'ended' | 'aborted' | 'error') => {
          if (settled) return;
          settled = true;
          resolve(outcome);
        };

        const audio = new Audio(src);
        audio.preload = 'auto';
        audioElRef.current = audio;
        pausedWithTtsRef.current = false;

        audio.onwaiting = () => {
          if (runIdRef.current === myRunId && !isPausedRef.current) {
            setIsLoadingAudio(true);
          }
        };
        audio.oncanplay = () => {
          if (runIdRef.current === myRunId) {
            setIsLoadingAudio(false);
          }
        };
        audio.onplaying = () => {
          if (runIdRef.current === myRunId) {
            setIsLoadingAudio(false);
            setIsPaused(false);
          }
        };
        audio.onended = () => {
          if (runIdRef.current !== myRunId) {
            finish('aborted');
            return;
          }
          finish('ended');
        };
        audio.onerror = () => {
          if (runIdRef.current !== myRunId) {
            finish('aborted');
            return;
          }
          finish('error');
        };

        setIsLoadingAudio(true);
        audio
          .play()
          .then(() => {
            if (runIdRef.current !== myRunId) {
              audio.pause();
              finish('aborted');
              return;
            }
            setIsLoadingAudio(false);
            if (!cachedUrl) {
              void cacheAudioUrl(url, QURAN_AUDIO_CACHE);
            }
          })
          .catch(() => {
            if (runIdRef.current !== myRunId) {
              finish('aborted');
              return;
            }
            finish('error');
          });
      });
    },
    []
  );

  /** Speaks Urdu translation text using device TTS with a female Urdu voice if available. */
  const playFemaleUrduTts = useCallback(
    async (text: string, myRunId: number): Promise<'ended' | 'aborted' | 'error'> => {
      if (runIdRef.current !== myRunId) return 'aborted';
      if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) {
        return 'error';
      }

      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore cancel errors
      }

      return new Promise<'ended' | 'aborted' | 'error'>((resolve) => {
        let settled = false;
        const finish = (outcome: 'ended' | 'aborted' | 'error') => {
          if (settled) return;
          settled = true;
          pausedWithTtsRef.current = false;
          resolve(outcome);
        };

        const utter = new SpeechSynthesisUtterance(text);
        const selectedVoice = pickFemaleUrduVoice();
        if (selectedVoice) {
          utter.voice = selectedVoice;
          utter.lang = selectedVoice.lang;
        } else {
          utter.lang = 'ur-PK';
        }
        utter.rate = 0.92;
        utter.pitch = 1.08;

        pausedWithTtsRef.current = true;
        setIsLoadingAudio(false);
        setIsPaused(false);

        utter.onend = () => {
          if (runIdRef.current !== myRunId) {
            finish('aborted');
            return;
          }
          finish('ended');
        };
        utter.onerror = () => {
          if (runIdRef.current !== myRunId) {
            finish('aborted');
            return;
          }
          finish('error');
        };

        try {
          window.speechSynthesis.speak(utter);
        } catch {
          finish('error');
        }
      });
    },
    []
  );

  /**
   * Starts strict sequential playback from `startAyah` in the requested mode & voice.
   * Guarantees only one audio plays at a time.
   */
  const startPlaybackFrom = useCallback(
    async (
      startAyah: number,
      modeOverride?: SurahAudioMode,
      voiceOverride?: PlaybackVoiceGender
    ) => {
      const modeToUse = modeOverride ?? activeModeRef.current;
      const voiceToUse = voiceOverride ?? activeVoiceRef.current;

      // Cancel anything playing before starting new run
      runIdRef.current += 1;
      const myRunId = runIdRef.current;
      stopMediaOnly();
      onStopTilawat();

      const clampedStart = Math.max(1, Math.min(surah.numberOfAyahs, startAyah));
      setActiveVerse(clampedStart);
      setCurrentAyahPlaying(clampedStart);
      setIsPaused(false);
      setIsLoadingAudio(true);
      setAudioError(null);

      let ayahNum = clampedStart;
      const tracks = getTracksForMode(modeToUse);

      while (ayahNum <= surah.numberOfAyahs) {
        if (runIdRef.current !== myRunId) return;

        const ayahObj = surah.ayahs.find((a) => a.n === ayahNum);
        if (!ayahObj) break;

        setCurrentAyahPlaying(ayahNum);
        setActiveVerse(ayahNum);

        for (const track of tracks) {
          if (runIdRef.current !== myRunId) return;

          setActiveTrack(track);
          setIsLoadingAudio(true);

          if (track === 'urdu' && voiceToUse === 'female') {
            const urduText = getAyahUrdu(ayahObj.n, ayahObj.ur);
            const outcome = await playFemaleUrduTts(urduText, myRunId);
            if (runIdRef.current !== myRunId || outcome === 'aborted') return;
            if (outcome === 'error') {
              setIsLoadingAudio(false);
              setActiveTrack(null);
              setIsPaused(true);
              setAudioError('Internet chahiye audio ke liye');
              return;
            }
          } else {
            const edition =
              track === 'arabic'
                ? 'ar.alafasy'
                : track === 'urdu'
                  ? 'ur.khan'
                  : 'en.walk';

            const urlMap = await fetchEditionAudioUrls(surah.number, edition);
            if (runIdRef.current !== myRunId) return;

            const audioUrl = urlMap?.[ayahObj.n];
            if (!audioUrl) {
              setIsLoadingAudio(false);
              setActiveTrack(null);
              setIsPaused(true);
              setAudioError('Internet chahiye audio ke liye');
              return;
            }

            const outcome = await playRecordedTrack(audioUrl, myRunId);
            if (runIdRef.current !== myRunId || outcome === 'aborted') return;
            stopMediaOnly();

            if (outcome === 'error') {
              setIsLoadingAudio(false);
              setActiveTrack(null);
              setIsPaused(true);
              setAudioError('Internet chahiye audio ke liye');
              return;
            }
          }
        }

        if (runIdRef.current !== myRunId) return;

        if (repeatAyahRef.current) {
          // Repeat the exact same ayah in the selected mode
          continue;
        }
        ayahNum += 1;
      }

      if (runIdRef.current === myRunId) {
        stopMediaOnly();
        setCurrentAyahPlaying(null);
        setActiveTrack(null);
        setIsPaused(false);
        setIsLoadingAudio(false);
      }
    },
    [
      getAyahUrdu,
      onStopTilawat,
      playFemaleUrduTts,
      playRecordedTrack,
      stopMediaOnly,
      surah.ayahs,
      surah.number,
      surah.numberOfAyahs,
    ]
  );

  const handleTogglePlayPause = () => {
    if (currentAyahPlaying === null || audioError) {
      void startPlaybackFrom(currentVerseDisplay);
      return;
    }

    if (pausedWithTtsRef.current && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      if (isPaused) {
        try {
          window.speechSynthesis.resume();
          setIsPaused(false);
        } catch {
          void startPlaybackFrom(currentAyahPlaying);
        }
      } else {
        try {
          window.speechSynthesis.pause();
          setIsPaused(true);
        } catch {
          stopPlayback();
        }
      }
      return;
    }

    const audio = audioElRef.current;
    if (!audio) {
      void startPlaybackFrom(currentAyahPlaying);
      return;
    }

    if (isPaused) {
      audio
        .play()
        .then(() => {
          setIsPaused(false);
        })
        .catch(() => {
          setAudioError('Internet chahiye audio ke liye');
        });
    } else {
      audio.pause();
      setIsPaused(true);
      setIsLoadingAudio(false);
    }
  };

  const handlePrevAyah = () => {
    const prev = Math.max(1, currentVerseDisplay - 1);
    setActiveVerse(prev);
    void startPlaybackFrom(prev);
  };

  const handleNextAyah = () => {
    const next = Math.min(surah.numberOfAyahs, currentVerseDisplay + 1);
    setActiveVerse(next);
    void startPlaybackFrom(next);
  };

  const handleSelectMode = (nextMode: SurahAudioMode) => {
    setAudioMode(nextMode);
    activeModeRef.current = nextMode;
    saveAudioMode(nextMode);
    setAudioError(null);
    if (currentAyahPlaying !== null || playerOpen) {
      void startPlaybackFrom(currentVerseDisplay, nextMode, voiceGender);
    }
  };

  const handleSelectVoice = (nextVoice: PlaybackVoiceGender) => {
    if (nextVoice === voiceGender) return;
    setVoiceGender(nextVoice);
    activeVoiceRef.current = nextVoice;
    saveVoiceGender(nextVoice);
    setAudioError(null);
    if (currentAyahPlaying !== null && !isPaused) {
      void startPlaybackFrom(currentVerseDisplay, audioMode, nextVoice);
    }
  };

  const handleToggleRepeat = () => {
    setRepeatAyah((prev) => {
      const next = !prev;
      repeatAyahRef.current = next;
      saveRepeatAyah(next);
      return next;
    });
  };

  const handleClosePlayer = () => {
    stopPlayback();
    setPlayerOpen(false);
  };

  const handleListenButton = () => {
    setFontDrawerOpen(false);
    if (!playerOpen) {
      setPlayerOpen(true);
      void startPlaybackFrom(currentVerseDisplay);
    } else if (currentAyahPlaying === null) {
      void startPlaybackFrom(currentVerseDisplay);
    } else {
      handleClosePlayer();
    }
  };

  const handleOfflineDownload = async () => {
    if (offlineProgress) return;
    setAudioError(null);
    const controller = new AbortController();
    offlineAbortRef.current = controller;
    setOfflineProgress({ done: 0, total: surah.numberOfAyahs });

    const res = await downloadSurahModeOffline(
      surah.number,
      surah.numberOfAyahs,
      audioMode,
      voiceGender,
      (done, total) => {
        setOfflineProgress({ done, total });
      },
      controller.signal
    );

    offlineAbortRef.current = null;
    setOfflineProgress(null);

    if (res.success) {
      setIsOfflineReady(true);
    } else if (!controller.signal.aborted) {
      setAudioError('Internet chahiye audio ke liye');
    }
  };

  const handleShareAyah = async () => {
    const ayahObj =
      surah.ayahs.find((a) => a.n === currentVerseDisplay) ?? surah.ayahs[0];
    if (!ayahObj) return;
    const ar = getAyahArabic(ayahObj.n, ayahObj.ar);
    const tr = getAyahRoman(ayahObj.n, ayahObj.tr);
    const ur = getAyahUrdu(ayahObj.n, ayahObj.ur);
    const en = effectiveEnglishMap?.[ayahObj.n] ?? '';
    const shareText = `${displaySurahName} (${surah.number}:${ayahObj.n})\n\n${ar}\n\n${tr}\n\n${ur}${en ? `\n\n${en}` : ''}\n\n— Al-Quran Kareem`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${displaySurahName} — Ayah ${ayahObj.n}`,
          text: shareText,
        });
        return;
      } catch {
        // user cancelled or unavailable — fall back to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setShareToast(`Ayah ${ayahObj.n} copy ho gayi!`);
    } catch {
      setShareToast('Share unavailable on this device.');
    }
    window.setTimeout(() => setShareToast(null), 2400);
  };

  const handleChangeReadingSettings = (next: QuranReadingSettings) => {
    setReadingSettings(next);
    if (onChangeTextScale && next.arabicSize !== readingSettings.arabicSize) {
      onChangeTextScale(textScale);
    }
  };

  const computedArabicFontSize = `${(1.62 * textScale * readingSettings.arabicSize * activeFont.opticalScale).toFixed(2)}rem`;
  const computedUrduFontSize = `${(1.06 * textScale * readingSettings.urduSize).toFixed(2)}rem`;

  const isActivelyPlaying = currentAyahPlaying !== null && !isPaused;
  const offlinePct =
    offlineProgress && offlineProgress.total > 0
      ? Math.round((offlineProgress.done / offlineProgress.total) * 100)
      : 0;

  return (
    <div
      className="fixed inset-0 z-[45] overflow-y-auto bg-[#F7E8C5] text-[#1D1912]"
    >
      {/* TOP BAR: Warm cream header matching attached image */}
      <header className="sticky top-0 z-30 border-b border-[#E5D5B2] bg-[#FBF1DA]/98 backdrop-blur-md">
        <div className="mx-auto flex h-[62px] max-w-3xl items-center justify-between gap-2 px-3">
          <button
            type="button"
            onClick={() => {
              stopPlayback();
              onBack();
            }}
            aria-label="Back to Surah list"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#1B1812] transition-colors hover:bg-black/5 cursor-pointer"
          >
            <ChevronLeft className="h-7 w-7 stroke-[2.3]" aria-hidden="true" />
          </button>

          <div className="min-w-0 text-center">
            <h1 className="dt-serif truncate text-[23px] font-bold leading-tight tracking-tight text-[#1A1610]">
              {displaySurahName}
            </h1>
            <p className="mt-0.5 truncate text-[12px] font-medium text-[#6B614D] tabular-nums">
              {displaySurahMeaning} • Verse {currentVerseDisplay} of {surah.numberOfAyahs}
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleBookmark}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark Surah'}
            aria-pressed={isBookmarked}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#1B1812] transition-colors hover:bg-black/5 cursor-pointer"
          >
            <Bookmark
              className="h-[22px] w-[22px] stroke-[2]"
              style={isBookmarked ? { fill: '#1B1812' } : undefined}
              aria-hidden="true"
            />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div
        className={`mx-auto max-w-3xl px-3 pt-3 sm:px-4 ${
          playerOpen ? 'pb-[275px]' : 'pb-[110px]'
        }`}
      >
        {/* Surah Name Header Box (authentic decorated double border) */}
        <section
          aria-label="Surah heading"
          className="relative bg-[#FFFDF6] p-[4px]"
          style={{ border: '1.35px solid #2D2619' }}
        >
          <MushafCornerOrnament position="tl" size={20} offsetClass="top-[2px] left-[2px]" bgColor="#FFFDF6" strokeColor="#2D2619" />
          <MushafCornerOrnament position="tr" size={20} offsetClass="top-[2px] right-[2px]" bgColor="#FFFDF6" strokeColor="#2D2619" />
          <MushafCornerOrnament position="bl" size={20} offsetClass="bottom-[2px] left-[2px]" bgColor="#FFFDF6" strokeColor="#2D2619" />
          <MushafCornerOrnament position="br" size={20} offsetClass="bottom-[2px] right-[2px]" bgColor="#FFFDF6" strokeColor="#2D2619" />

          <div
            className="px-4 py-4 text-center sm:px-7 sm:py-5"
            style={{ border: '0.95px solid #2D2619' }}
          >
            <div
              className="relative mx-auto w-full bg-[#FFFDF6] p-[3.5px]"
              style={{ border: '1.3px solid #2D2619' }}
            >
              <MushafCornerOrnament position="tl" size={16} offsetClass="top-[2px] left-[2px]" bgColor="#FFFDF6" strokeColor="#2D2619" />
              <MushafCornerOrnament position="tr" size={16} offsetClass="top-[2px] right-[2px]" bgColor="#FFFDF6" strokeColor="#2D2619" />
              <MushafCornerOrnament position="bl" size={16} offsetClass="bottom-[2px] left-[2px]" bgColor="#FFFDF6" strokeColor="#2D2619" />
              <MushafCornerOrnament position="br" size={16} offsetClass="bottom-[2px] right-[2px]" bgColor="#FFFDF6" strokeColor="#2D2619" />

              <div
                className="flex min-h-[62px] items-center justify-center px-5 py-2.5 text-center"
                style={{ border: '0.9px solid #2D2619' }}
              >
                <div
                  className="text-[2rem] font-bold leading-snug text-[#1C160E] sm:text-[2.4rem]"
                  style={{ fontFamily: activeFont.fontFamily }}
                >
                  {surah.name}
                </div>
              </div>
            </div>

            <p
              className="mt-2.5 text-center text-[13px] font-medium leading-relaxed text-[#2C2418]"
              style={{ fontFamily: URDU_JAMEEL_FONT_FAMILY }}
            >
              {revelationUrdu}
            </p>
            <MushafDividerFlourish strokeColor="#2D2619" />

            {showBismillahBanner && (
              <p
                className={`mt-2 text-center text-[1.95rem] leading-[1.9] text-[#1C160E] sm:text-[2.3rem] ${
                  readingSettings.boldArabic ? 'font-bold' : 'font-normal'
                }`}
                style={{ fontFamily: activeFont.fontFamily }}
              >
                بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِیْمِ
              </p>
            )}
          </div>
        </section>

        {/* READING MODE: Mushaf Page continuous RTL layout */}
        {readingSettings.readingMode === 'mushaf' ? (
          <section
            aria-label="Mushaf Page"
            className="mt-4 rounded-[18px] border border-[#E4D7B9] bg-[#FFFDF6] px-4 py-5 shadow-[0_2px_10px_rgba(45,35,15,0.06)] sm:px-6 sm:py-6"
          >
            <div
              dir="rtl"
              className={`text-justify text-[#1A150E] ${readingSettings.boldArabic ? 'font-bold' : 'font-normal'}`}
              style={{
                fontFamily: activeFont.fontFamily,
                fontSize: computedArabicFontSize,
                lineHeight: readingSettings.lineSpacing,
              }}
            >
              {surah.ayahs.map((ayah) => {
                const isPlayingThis = currentAyahPlaying === ayah.n;
                const arabicText = getAyahArabic(ayah.n, ayah.ar);
                const tokens = tokenizeAyahWords(arabicText);
                return (
                  <span
                    key={ayah.g}
                    id={`ayah-${surah.number}-${ayah.n}`}
                    className={`rounded-md transition-colors ${
                      isPlayingThis ? 'bg-[#D5F2DA] text-[#074D32]' : ''
                    }`}
                  >
                    {tokens.map((tok) => {
                      const wordKey = `${surah.number}:${ayah.n}:${tok.rawIndex1}`;
                      const isSelectedWord = selectedWordKey === wordKey;
                      if (!tok.isClickable) {
                        return (
                          <span key={wordKey} className="mx-0.5 select-none" aria-hidden="true">
                            {tok.raw}{' '}
                          </span>
                        );
                      }
                      return (
                        <button
                          key={wordKey}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveVerse(ayah.n);
                            stopPlayback();
                            onWordClick(
                              surah.number,
                              ayah.n,
                              tok.rawIndex1,
                              tok.wordOrdinal1,
                              tok.raw,
                              tok.roman
                            );
                          }}
                          className={`inline rounded-md px-0.5 transition-colors cursor-pointer ${
                            isSelectedWord
                              ? 'bg-[#18A85A] text-white'
                              : 'hover:bg-[#18A85A]/15'
                          }`}
                        >
                          {tok.raw}
                        </button>
                      );
                    })}{' '}
                    <AyahEndCircle
                      number={ayah.n}
                      active={isPlayingThis}
                      strokeColor="#3A3224"
                      textColor="#1C160E"
                      onClick={() => {
                        setActiveVerse(ayah.n);
                        setPlayerOpen(true);
                        void startPlaybackFrom(ayah.n);
                      }}
                    />{' '}
                  </span>
                );
              })}
            </div>
          </section>
        ) : (
          /* AYAH BY AYAH & ONLY ARABIC cards matching attached screenshot */
          <section className="mt-4 space-y-3.5" aria-label="Ayah cards">
            {surah.ayahs.map((ayah) => {
              const isPlayingThis = currentAyahPlaying === ayah.n;
              const isUrduHighlighted = isPlayingThis && activeTrack === 'urdu';
              const isEnglishHighlighted = isPlayingThis && activeTrack === 'english';
              const arabicText = getAyahArabic(ayah.n, ayah.ar);
              const romanText = getAyahRoman(ayah.n, ayah.tr);
              const urduText = getAyahUrdu(ayah.n, ayah.ur);
              const englishText = effectiveEnglishMap?.[ayah.n] ?? '';
              const tokens = tokenizeAyahWords(arabicText);
              const showWordReadout =
                selectedWordInfo && selectedWordInfo.ayahNumber === ayah.n;

              return (
                <article
                  key={ayah.g}
                  id={`ayah-${surah.number}-${ayah.n}`}
                  onClick={() => setActiveVerse(ayah.n)}
                  className={`rounded-[20px] px-4 py-4 transition-all duration-200 sm:px-5 sm:py-5 cursor-pointer bg-[#FFFDF6] ${
                    isPlayingThis
                      ? 'border-[2px] border-[#19A95B] shadow-[0_6px_18px_rgba(25,169,91,0.16)]'
                      : 'border border-[#E7DCC1] shadow-[0_2px_10px_rgba(52,38,14,0.06)]'
                  }`}
                >
                  {/* 1. Arabic Ayah */}
                  <div
                    dir="rtl"
                    className={`text-right text-[#1C160C] ${
                      readingSettings.boldArabic ? 'font-bold' : 'font-normal'
                    }`}
                    style={{
                      fontFamily: activeFont.fontFamily,
                      fontSize: computedArabicFontSize,
                      lineHeight: readingSettings.lineSpacing,
                    }}
                  >
                    {tokens.map((tok) => {
                      const wordKey = `${surah.number}:${ayah.n}:${tok.rawIndex1}`;
                      const isSelectedWord = selectedWordKey === wordKey;

                      if (!tok.isClickable) {
                        return (
                          <span
                            key={wordKey}
                            className="mx-0.5 select-none"
                            aria-hidden="true"
                          >
                            {tok.raw}
                          </span>
                        );
                      }

                      return (
                        <button
                          key={wordKey}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveVerse(ayah.n);
                            stopPlayback();
                            onWordClick(
                              surah.number,
                              ayah.n,
                              tok.rawIndex1,
                              tok.wordOrdinal1,
                              tok.raw,
                              tok.roman
                            );
                          }}
                          className={`inline rounded-md px-0.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#19A95B] ${
                            isSelectedWord
                              ? 'bg-[#19A95B] text-white'
                              : 'hover:bg-[#19A95B]/15'
                          }`}
                        >
                          {tok.raw}
                        </button>
                      );
                    })}
                    <AyahEndCircle
                      number={ayah.n}
                      active={isPlayingThis}
                      strokeColor="#3A3224"
                      textColor="#1C160C"
                      onClick={() => {
                        setActiveVerse(ayah.n);
                        setPlayerOpen(true);
                        void startPlaybackFrom(ayah.n);
                      }}
                    />
                  </div>

                  {/* Inline word pronunciation chip when a word in this ayah is tapped */}
                  {showWordReadout && (
                    <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-[#19A95B]/35 bg-[#E9F8EC] px-3 py-1.5 text-[#0E3F24]">
                      <div className="flex flex-wrap items-center gap-2 min-w-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onReplaySelectedWord();
                          }}
                          aria-label={`Play ${selectedWordInfo.arabic} again`}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#19A95B] text-white shadow-sm hover:opacity-90 cursor-pointer"
                        >
                          <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span
                          className="text-xl text-[#1A150E]"
                          style={{ fontFamily: activeFont.fontFamily }}
                        >
                          {selectedWordInfo.arabic}
                        </span>
                        <span className="text-[#5A7564]" aria-hidden="true">→</span>
                        <span className="text-xs font-bold text-[#0F693A]">
                          {selectedWordInfo.roman}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onClearSelectedWord();
                        }}
                        aria-label="Clear selected word"
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#2B4E38] hover:bg-black/5 cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  {/* 2. Green circle number badge + bold transliteration */}
                  {showTranslitLine && (
                    <div className="mt-3 flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-[28px] w-[28px] shrink-0 items-center justify-center rounded-full bg-[#1DB462] text-[13px] font-bold text-white tabular-nums shadow-xs">
                        {ayah.n}
                      </span>
                      <p className="scalable-roman min-w-0 flex-1 font-bold leading-snug text-[#1B1A15]">
                        {romanText}
                      </p>
                    </div>
                  )}

                  {/* 3. Urdu translation (Jameel Noori Nastaleeq), light green highlight when Urdu is playing */}
                  {showUrduLine && (
                    <div className="mt-2.5 text-right" dir="rtl">
                      <span
                        className={`inline transition-colors duration-200 ${
                          isUrduHighlighted
                            ? 'rounded-[10px] bg-[#D4F1D9] px-2 py-0.5 [box-decoration-break:clone] [-webkit-box-decoration-break:clone]'
                            : ''
                        }`}
                        style={{
                          fontFamily: URDU_JAMEEL_FONT_FAMILY,
                          fontSize: computedUrduFontSize,
                          lineHeight: Math.max(2.05, readingSettings.lineSpacing * 1.02),
                          color: '#1A241E',
                        }}
                      >
                        {urduText}
                      </span>
                    </div>
                  )}

                  {/* 4. English translation (en.sahih) always shown below Urdu in smaller grey text */}
                  {!showArabicOnly && (
                    <div className="mt-2.5">
                      <p
                        className={`inline text-[12.5px] leading-relaxed transition-colors duration-200 sm:text-[13px] ${
                          isEnglishHighlighted
                            ? 'rounded-[8px] bg-[#D4F1D9] px-1.5 py-0.5 text-[#143B24] [box-decoration-break:clone] [-webkit-box-decoration-break:clone]'
                            : 'text-[#5E6660]'
                        }`}
                      >
                        {englishText
                          ? englishText
                          : isEnglishLoading
                            ? 'Loading English translation...'
                            : 'English translation unavailable offline.'}
                      </p>
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}
      </div>

      {/* Share toast */}
      {shareToast && (
        <div
          role="status"
          className="fixed bottom-[108px] left-1/2 z-[60] -translate-x-1/2 rounded-full bg-[#0A6341] px-4 py-2 text-xs font-semibold text-white shadow-lg"
        >
          {shareToast}
        </div>
      )}

      {/* Full-Screen Quran Reading Settings Screen */}
      {fontDrawerOpen && (
        <QuranReadingSettingsScreen
          settings={readingSettings}
          onChange={handleChangeReadingSettings}
          onBack={() => setFontDrawerOpen(false)}
          onGoQuran={() => {
            setFontDrawerOpen(false);
            stopPlayback();
            onBack();
          }}
          onShare={() => void handleShareAyah()}
          onOpenListen={() => {
            setFontDrawerOpen(false);
            if (!playerOpen) {
              setPlayerOpen(true);
              void startPlaybackFrom(currentVerseDisplay);
            }
          }}
        />
      )}

      {/* STACKED FIXED BOTTOM DOCK: Dark emerald player panel flush above white 4-button bar */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex flex-col items-center">
        {playerOpen && (
          <div
            role="region"
            aria-label={`${displaySurahName} audio player`}
            className="pointer-events-auto w-full max-w-md rounded-t-[26px] px-4 pb-3 pt-3.5 text-white shadow-[0_-10px_28px_rgba(0,0,0,0.28)]"
            style={{
              background: 'linear-gradient(180deg, #096944 0%, #075336 58%, #043B26 100%)',
            }}
          >
          {/* TOP ROW: Surah info left | Prev / Cream Play-Pause / Next center | X close far right */}
          <div className="relative flex items-center justify-between gap-2">
            {/* Left info */}
            <div className="min-w-0 max-w-[34%]">
              <h3 className="dt-serif truncate text-[19px] font-bold leading-tight text-white">
                {displaySurahName}
              </h3>
              <p className="mt-0.5 truncate text-[10px] font-medium uppercase tracking-[0.14em] text-[#B7DFCD]">
                BY MISHARY
              </p>
              <p className="mt-0.5 text-[11px] font-normal text-[#CFEADF] tabular-nums">
                Ayah {currentVerseDisplay} of {surah.numberOfAyahs}
              </p>
            </div>

            {/* Center transport controls */}
            <div className="flex shrink-0 items-center justify-center gap-4">
              <button
                type="button"
                onClick={handlePrevAyah}
                disabled={currentVerseDisplay <= 1}
                aria-label="Previous Ayah"
                className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-transform hover:bg-white/10 active:scale-95 disabled:opacity-40 cursor-pointer"
              >
                <SkipBack className="h-5 w-5 fill-white stroke-white" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleTogglePlayPause}
                aria-label={isActivelyPlaying ? 'Pause' : 'Play'}
                className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#FFF5DA] text-[#064C31] shadow-[0_6px_16px_rgba(0,0,0,0.28)] transition-transform active:scale-95 cursor-pointer"
              >
                {isLoadingAudio && currentAyahPlaying !== null && !isPaused ? (
                  <Loader2 className="h-6 w-6 animate-spin stroke-[2.5]" aria-hidden="true" />
                ) : isActivelyPlaying ? (
                  <Pause className="h-6 w-6 fill-[#064C31] stroke-[#064C31]" aria-hidden="true" />
                ) : (
                  <Play className="ml-0.5 h-6 w-6 fill-[#064C31] stroke-[#064C31]" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={handleNextAyah}
                disabled={currentVerseDisplay >= surah.numberOfAyahs}
                aria-label="Next Ayah"
                className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-transform hover:bg-white/10 active:scale-95 disabled:opacity-40 cursor-pointer"
              >
                <SkipForward className="h-5 w-5 fill-white stroke-white" aria-hidden="true" />
              </button>
            </div>

            {/* Far right X close button */}
            <button
              type="button"
              onClick={handleClosePlayer}
              aria-label="Close player"
              className="flex h-9 w-9 shrink-0 items-center justify-center self-start rounded-full text-white/95 transition-colors hover:bg-white/12 cursor-pointer"
            >
              <X className="h-5 w-5 stroke-[2.2]" aria-hidden="true" />
            </button>
          </div>

          {/* MIDDLE ROW: 4-option pill toggle (ARABIC, URDU, ARABIC + URDU, TEENO) */}
          <div
            role="group"
            aria-label="Audio playback mode"
            className="mt-3 flex h-[36px] w-full items-center rounded-full border border-white/15 bg-black/15 p-0.5"
          >
            {MODE_OPTIONS.map((opt) => {
              const selected = audioMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectMode(opt.id)}
                  aria-pressed={selected}
                  className={`flex h-full flex-1 items-center justify-center whitespace-nowrap rounded-full px-1.5 text-[10px] font-bold uppercase tracking-wide transition-colors cursor-pointer sm:text-[10.5px] ${
                    selected
                      ? 'bg-[#FFF6DF] text-[#064A30] shadow-xs'
                      : 'text-[#CCE8DA] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* BOTTOM ROW: REPEAT left | MALE QARI | FEMALE center | OFFLINE right */}
          <div className="mt-3 flex items-center justify-between gap-2">
            {/* REPEAT */}
            <button
              type="button"
              onClick={handleToggleRepeat}
              aria-pressed={repeatAyah}
              aria-label={`Repeat current ayah ${repeatAyah ? 'ON' : 'OFF'}`}
              className={`flex min-w-[54px] flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                repeatAyah ? 'text-[#F5CE5E]' : 'text-[#E1F3EA] hover:text-white'
              }`}
            >
              <Repeat className="h-4.5 w-4.5 stroke-[2.2]" aria-hidden="true" />
              <span className="text-[9.5px] font-bold uppercase tracking-wider">REPEAT</span>
            </button>

            {/* MALE QARI | FEMALE pill toggle */}
            <div
              role="group"
              aria-label="Voice selector"
              className="flex h-[34px] items-center rounded-full border border-white/15 bg-black/15 p-0.5"
            >
              <button
                type="button"
                onClick={() => handleSelectVoice('male')}
                aria-pressed={voiceGender === 'male'}
                className={`flex h-full items-center whitespace-nowrap rounded-full px-3 text-[10px] font-bold uppercase tracking-wide transition-colors cursor-pointer ${
                  voiceGender === 'male'
                    ? 'bg-[#FFF6DF] text-[#064A30] shadow-xs'
                    : 'text-[#CCE8DA] hover:text-white'
                }`}
              >
                MALE QARI
              </button>
              <span className="h-4 w-px bg-white/20" aria-hidden="true" />
              <button
                type="button"
                onClick={() => handleSelectVoice('female')}
                aria-pressed={voiceGender === 'female'}
                className={`flex h-full items-center whitespace-nowrap rounded-full px-3 text-[10px] font-bold uppercase tracking-wide transition-colors cursor-pointer ${
                  voiceGender === 'female'
                    ? 'bg-[#FFF6DF] text-[#064A30] shadow-xs'
                    : 'text-[#CCE8DA] hover:text-white'
                }`}
              >
                FEMALE
              </button>
            </div>

            {/* OFFLINE */}
            <button
              type="button"
              onClick={() => void handleOfflineDownload()}
              disabled={!!offlineProgress}
              aria-label={isOfflineReady ? 'Surah downloaded offline' : 'Download Surah offline'}
              className={`flex min-w-[54px] flex-col items-center justify-center gap-0.5 transition-colors disabled:opacity-90 cursor-pointer ${
                isOfflineReady ? 'text-[#9DF4C4]' : 'text-[#E1F3EA] hover:text-white'
              }`}
            >
              {offlineProgress ? (
                <>
                  <Loader2 className="h-4.5 w-4.5 animate-spin stroke-[2.2]" aria-hidden="true" />
                  <span className="text-[9.5px] font-bold tabular-nums">{offlinePct}%</span>
                </>
              ) : isOfflineReady ? (
                <>
                  <Check className="h-4.5 w-4.5 stroke-[2.8]" aria-hidden="true" />
                  <span className="text-[9.5px] font-bold uppercase tracking-wider">OFFLINE</span>
                </>
              ) : (
                <>
                  <Download className="h-4.5 w-4.5 stroke-[2.2]" aria-hidden="true" />
                  <span className="text-[9.5px] font-bold uppercase tracking-wider">OFFLINE</span>
                </>
              )}
            </button>
          </div>

          {audioError && (
            <p
              role="alert"
              className="mt-2 rounded-xl bg-black/30 px-3 py-1.5 text-center text-[11px] font-semibold text-[#FFE9A6]"
            >
              {audioError}
            </p>
          )}
        </div>
      )}

        {/* FIXED WHITE BOTTOM BAR: 4 bright green circles (Quran, Share, Settings, Listen) */}
        <nav
          aria-label="Surah reader actions"
          className="pointer-events-auto w-full border-t border-black/[0.06] bg-white pb-safe shadow-[0_-4px_18px_rgba(0,0,0,0.06)]"
        >
          <div className="mx-auto grid max-w-md grid-cols-4 items-center px-3 py-2">
            <button
              type="button"
              onClick={() => {
                stopPlayback();
                onBack();
              }}
              className="flex flex-col items-center gap-1 cursor-pointer"
            >
              <span className="flex h-[50px] w-[50px] items-center justify-center rounded-full bg-[#16B862] text-white shadow-sm transition-transform active:scale-95">
                <BookOpen className="h-[23px] w-[23px] stroke-[2]" aria-hidden="true" />
              </span>
              <span className="text-[11.5px] font-medium text-[#1A1A1A]">Quran</span>
            </button>

            <button
              type="button"
              onClick={() => void handleShareAyah()}
              className="flex flex-col items-center gap-1 cursor-pointer"
            >
              <span className="flex h-[50px] w-[50px] items-center justify-center rounded-full bg-[#16B862] text-white shadow-sm transition-transform active:scale-95">
                <Share2 className="h-[23px] w-[23px] stroke-[2]" aria-hidden="true" />
              </span>
              <span className="text-[11.5px] font-medium text-[#1A1A1A]">Share</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPlayerOpen(false);
                setFontDrawerOpen((prev) => !prev);
              }}
              className="flex flex-col items-center gap-1 cursor-pointer"
            >
              <span
                className={`flex h-[50px] w-[50px] items-center justify-center rounded-full bg-[#16B862] text-white shadow-sm transition-transform active:scale-95 ${
                  fontDrawerOpen ? 'ring-2 ring-[#0E8D49] ring-offset-2 ring-offset-white' : ''
                }`}
              >
                <Settings className="h-[23px] w-[23px] stroke-[2]" aria-hidden="true" />
              </span>
              <span className="text-[11.5px] font-medium text-[#1A1A1A]">Settings</span>
            </button>

            <button
              type="button"
              onClick={handleListenButton}
              className="flex flex-col items-center gap-1 cursor-pointer"
            >
              <span
                className={`flex h-[50px] w-[50px] items-center justify-center rounded-full bg-[#16B862] text-white shadow-sm transition-transform active:scale-95 ${
                  playerOpen ? 'ring-2 ring-[#0E8D49] ring-offset-2 ring-offset-white' : ''
                }`}
              >
                <Volume2 className="h-[23px] w-[23px] stroke-[2]" aria-hidden="true" />
              </span>
              <span className="text-[11.5px] font-medium text-[#1A1A1A]">Listen</span>
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
}
