import { type MutableRefObject, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  ChevronRight,
  Compass,
  Heart,
  Layers,
  Mic,
  Moon,
  Play,
  Search,
  Settings,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { getQariById } from '../data/qaris';
import { QURAN_MANZILS, QURAN_PARAS, QURAN_SAJDAS } from '../data/quranIndex';
import { SURAH_URDU_NAMES } from '../data/surahUrduNames';
import {
  cacheAudioUrl,
  getAyahAudioUrl,
  getCachedAudioObjectUrl,
  isAudioCached,
  isWordAudioPlaying,
  playSeparateQuranWord,
  QURAN_AUDIO_CACHE,
  stopWordAudio,
} from '../services/audioEngine';
import { fetchEnglishSurah, getCachedEnglishSurah } from '../services/englishTarjuma';
import { registerAudioStopHook } from '../services/globalBack';
import { fetchMushafSurah, getCachedMushafData } from '../services/mushafApi';
import { SurahReaderView } from './SurahReaderView';
import { findMatchingSurahByVoice } from '../utils/voiceSurahMatch';
import type {
  LastRead,
  QariId,
  SurahDetail,
  SurahMeta,
  SurahSegments,
  TarjumaMode,
  ThemeMode,
  WordRepeatCount,
  WordTeacherId,
} from '../types';

const KEY_WORD_TEACHER = 'aqk_word_teacher_v1';
const KEY_WORD_REPEAT = 'aqk_word_repeat_v1';
const KEY_BOOKMARKS = 'aqk_bookmarked_surahs_v1';

type QuranBrowseTab = 'surah' | 'para' | 'juz' | 'manzil' | 'sajda';

interface QuranViewProps {
  lastRead: LastRead | null;
  onUpdateLastRead: (lr: LastRead) => void;
  initialOpenSurah?: { surahNumber: number; ayahNumber?: number; nonce: number } | null;
  qariId?: QariId;
  tarjumaMode?: TarjumaMode;
  textScale?: number;
  onChangeTextScale?: (scale: number) => void;
  favoriteSurahs?: number[];
  onToggleFavoriteSurah?: (surahNumber: number) => void;
  theme?: ThemeMode;
  onToggleTheme?: () => void;
  onOpenSettings?: () => void;
  backHandlerRef?: MutableRefObject<(() => boolean) | null>;
}

/** Ornate scalloped gold number badge matching the reference Quran Surah list */
function GoldNumberBadge({ number }: { number: number }) {
  return (
    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
      <svg
        viewBox="0 0 48 48"
        className="absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`gn-grad-${number}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d9b44a" />
            <stop offset="50%" stopColor="#f5db87" />
            <stop offset="100%" stopColor="#b88d2c" />
          </linearGradient>
        </defs>
        {/* Outer 8-point rosette */}
        <path
          d="M24 2 L28.5 7.5 L35.5 6 L37 13 L43.5 16.5 L42 23.5 L46 29.5 L40.5 34.5 L40 41.5 L33 41 L28 46 L24 41.5 L19 46 L14 41 L7 41.5 L6.5 34.5 L1 29.5 L5 23.5 L3.5 16.5 L10 13 L11.5 6 L18.5 7.5 Z"
          fill="#fdf8e8"
          stroke={`url(#gn-grad-${number})`}
          strokeWidth="1.6"
        />
        {/* Inner circle ring */}
        <circle
          cx="24"
          cy="24"
          r="15.5"
          fill="#fffdf6"
          stroke="#c9a23f"
          strokeWidth="0.9"
          opacity="0.9"
        />
      </svg>
      <span className="relative z-10 font-serif text-[15px] font-bold tabular-nums text-[#0b4730]">
        {number}
      </span>
    </div>
  );
}

/** Tiny Islamic mosque icon matching Makki/Madani badge in reference image */
function TinyMosqueGlyph() {
  return (
    <svg viewBox="0 0 16 14" className="h-3 w-3.5 shrink-0 text-[#0e6b48]" fill="currentColor" aria-hidden="true">
      <rect x="1" y="5" width="1.6" height="8" rx="0.4" />
      <rect x="13.4" y="5" width="1.6" height="8" rx="0.4" />
      <path d="M4 13 V8.5 C4 5.5 12 5.5 12 8.5 V13 Z" />
      <circle cx="8" cy="4.3" r="1.1" />
      <rect x="7" y="9.8" width="2" height="3.2" fill="#fdf9ec" />
    </svg>
  );
}

export function QuranView({
  lastRead,
  onUpdateLastRead,
  initialOpenSurah,
  qariId = 'alafasy',
  tarjumaMode = 'urdu',
  textScale = 1,
  onChangeTextScale,
  favoriteSurahs = [],
  onToggleFavoriteSurah,
  theme = 'light',
  onToggleTheme,
  onOpenSettings,
  backHandlerRef,
}: QuranViewProps) {
  const [surahs, setSurahs] = useState<SurahMeta[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [browseTab, setBrowseTab] = useState<QuranBrowseTab>('surah');
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState<{
    text: string;
    tone: 'listening' | 'success' | 'error';
  } | null>(null);
  const voiceRecRef = useRef<{ stop: () => void; abort: () => void } | null>(null);
  const voiceGotResultRef = useRef(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      try {
        voiceRecRef.current?.abort();
      } catch {
        // ignore cleanup errors
      }
    };
  }, []);

  const [bookmarkedSurahs, setBookmarkedSurahs] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(KEY_BOOKMARKS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY_BOOKMARKS, JSON.stringify(bookmarkedSurahs));
    } catch {
      // ignore storage errors
    }
  }, [bookmarkedSurahs]);

  const toggleBookmarkSurah = useCallback((surahNumber: number) => {
    setBookmarkedSurahs((prev) =>
      prev.includes(surahNumber)
        ? prev.filter((n) => n !== surahNumber)
        : [...prev, surahNumber]
    );
  }, []);

  const [activeSurah, setActiveSurah] = useState<SurahDetail | null>(null);
  const [surahSegments, setSurahSegments] = useState<SurahSegments | null>(null);
  const [loadingSurah, setLoadingSurah] = useState(false);
  const [surahError, setSurahError] = useState<string | null>(null);

  // Selected word state
  const [selectedWordKey, setSelectedWordKey] = useState<string | null>(null);
  const [selectedWordInfo, setSelectedWordInfo] = useState<{
    ayahNumber: number;
    arabic: string;
    roman: string;
  } | null>(null);
  const lastWordParamsRef = useRef<{
    surahNumber: number;
    ayahNumber: number;
    rawIndex1: number;
    wordOrdinal1: number;
    arabicRaw: string;
    roman: string;
  } | null>(null);

  // "Lafz Sikhane Wala Qari" (word-by-word teacher) — independent from full Surah qariId
  const [wordTeacherId, setWordTeacherId] = useState<WordTeacherId>(() => {
    try {
      const saved = localStorage.getItem(KEY_WORD_TEACHER) as WordTeacherId | null;
      if (
        saved === 'husary-muallim' ||
        saved === 'alafasy-teacher' ||
        saved === 'minshawi-teacher' ||
        saved === 'basit-teacher'
      ) {
        return saved;
      }
    } catch {
      // ignore storage errors
    }
    return 'husary-muallim';
  });
  const [wordRepeatCount, setWordRepeatCount] = useState<WordRepeatCount>(() => {
    try {
      const v = Number(localStorage.getItem(KEY_WORD_REPEAT));
      if (v === 1 || v === 2 || v === 3) return v;
    } catch {
      // ignore storage errors
    }
    return 1;
  });

  useEffect(() => {
    try {
      localStorage.setItem(KEY_WORD_TEACHER, wordTeacherId);
    } catch {
      // ignore storage errors
    }
  }, [wordTeacherId]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY_WORD_REPEAT, String(wordRepeatCount));
    } catch {
      // ignore storage errors
    }
  }, [wordRepeatCount]);

  // Audio playback state (100% real Qari — ZERO AI voice)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objUrlRef = useRef<string | null>(null);
  const playFullSurahRef = useRef(false);
  const [playingAyah, setPlayingAyah] = useState<number | null>(null);
  const [isAudioPaused, setIsAudioPaused] = useState(false);
  const [isPlayingFullSurah, setIsPlayingFullSurah] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [repeatMode, setRepeatMode] = useState<'off' | 'ayah' | 'surah'>(() => {
    try {
      const saved = localStorage.getItem('aqk_audio_repeat_v1');
      if (saved === 'off' || saved === 'ayah' || saved === 'surah') return saved;
    } catch {
      // ignore storage errors
    }
    return 'off';
  });
  const repeatModeRef = useRef<'off' | 'ayah' | 'surah'>(repeatMode);
  const [reciterGender, setReciterGender] = useState<'male' | 'female'>('male');
  const [audioStatusNote, setAudioStatusNote] = useState<string | null>(null);
  const [cachedAyahs, setCachedAyahs] = useState<Record<number, boolean>>({});
  const [savingSurahProgress, setSavingSurahProgress] = useState<{ done: number; total: number } | null>(null);
  const [englishMap, setEnglishMap] = useState<Record<number, string> | null>(null);
  const [loadingEnglish, setLoadingEnglish] = useState(false);
  const [indoPakArabicMap, setIndoPakArabicMap] = useState<Record<number, string> | null>(null);
  const [romanTranslitMap, setRomanTranslitMap] = useState<Record<number, string> | null>(null);
  const [jalandhryUrduMap, setJalandhryUrduMap] = useState<Record<number, string> | null>(null);
  const [initialVerseNum, setInitialVerseNum] = useState<number>(1);

  useEffect(() => {
    repeatModeRef.current = repeatMode;
    try {
      localStorage.setItem('aqk_audio_repeat_v1', repeatMode);
    } catch {
      // ignore storage errors
    }
  }, [repeatMode]);

  const activeQari = useMemo(() => getQariById(qariId), [qariId]);

  const activeSurahRef = useRef<SurahDetail | null>(null);
  useEffect(() => {
    activeSurahRef.current = activeSurah;
  }, [activeSurah]);

  const stopTilawat = useCallback(() => {
    playFullSurahRef.current = false;
    setIsPlayingFullSurah(false);
    setPlayingAyah(null);
    setIsAudioPaused(false);
    setAudioCurrentTime(0);
    setAudioDuration(0);
    setAudioStatusNote(null);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (objUrlRef.current) {
      URL.revokeObjectURL(objUrlRef.current);
      objUrlRef.current = null;
    }
    stopWordAudio();
  }, []);

  useEffect(() => {
    const unregister = registerAudioStopHook(() => {
      const playing =
        Boolean(audioRef.current && !audioRef.current.paused) ||
        isWordAudioPlaying();
      if (playing) {
        stopTilawat();
        return true;
      }
      return false;
    });
    return () => {
      unregister();
      stopTilawat();
    };
  }, [stopTilawat]);

  useEffect(() => {
    if (!backHandlerRef) return;
    backHandlerRef.current = () => {
      if (activeSurah || loadingSurah || surahError) {
        stopTilawat();
        setActiveSurah(null);
        setSurahSegments(null);
        setSurahError(null);
        setLoadingSurah(false);
        setSelectedWordKey(null);
        setSelectedWordInfo(null);
        setIndoPakArabicMap(null);
        setRomanTranslitMap(null);
        setJalandhryUrduMap(null);
        return true;
      }
      if (browseTab !== 'surah') {
        setBrowseTab('surah');
        return true;
      }
      return false;
    };
    return () => {
      backHandlerRef.current = null;
    };
  }, [activeSurah, backHandlerRef, browseTab, loadingSurah, stopTilawat, surahError]);

  useEffect(() => {
    let active = true;
    fetch('/data/surahs-meta.json')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load Surah list');
        return res.json() as Promise<SurahMeta[]>;
      })
      .then((data) => {
        if (active) {
          // Ensure strictly 1 to 114 ascending order
          setSurahs([...data].sort((a, b) => a.number - b.number));
          setLoadingList(false);
        }
      })
      .catch(() => {
        if (active) {
          setListError('Surah list load nahi ho saki. Dobara koshish karein.');
          setLoadingList(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const refreshCachedBadges = useCallback(
    async (surah: SurahDetail) => {
      const map: Record<number, boolean> = {};
      for (const a of surah.ayahs) {
        const ok = await isAudioCached(
          getAyahAudioUrl(a.g, qariId, surah.number, a.n),
          QURAN_AUDIO_CACHE
        );
        if (ok) map[a.g] = true;
      }
      setCachedAyahs(map);
    },
    [qariId]
  );

  useEffect(() => {
    if (activeSurah) {
      void refreshCachedBadges(activeSurah);
    }
  }, [activeSurah, qariId, refreshCachedBadges]);

  useEffect(() => {
    if (!activeSurah) return;
    const cached = getCachedEnglishSurah(activeSurah.number);
    if (cached) {
      setEnglishMap(cached);
      setLoadingEnglish(false);
      return;
    }
    let alive = true;
    setLoadingEnglish(true);
    void fetchEnglishSurah(activeSurah.number).then((res) => {
      if (!alive) return;
      setEnglishMap(res);
      setLoadingEnglish(false);
    });
    return () => {
      alive = false;
    };
  }, [activeSurah]);

  const playAyahAudio = useCallback(
    async (surah: SurahDetail, ayahNumber: number, continueChain: boolean) => {
      const ayah = surah.ayahs.find((a) => a.n === ayahNumber);
      if (!ayah) {
        stopTilawat();
        return;
      }

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (objUrlRef.current) {
        URL.revokeObjectURL(objUrlRef.current);
        objUrlRef.current = null;
      }
      stopWordAudio();

      playFullSurahRef.current = continueChain;
      setIsPlayingFullSurah(continueChain);
      setPlayingAyah(ayahNumber);
      setIsAudioPaused(false);
      setAudioCurrentTime(0);
      setAudioDuration(0);
      setAudioStatusNote(null);

      onUpdateLastRead({
        surahNumber: surah.number,
        surahName: surah.englishName,
        surahArabicName: surah.name,
        ayahNumber: ayah.n,
        updatedAt: Date.now(),
      });

      const el = document.getElementById(`ayah-${surah.number}-${ayah.n}`);
      if (el && continueChain) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      const url = getAyahAudioUrl(ayah.g, qariId, surah.number, ayah.n);
      const cachedUrl = await getCachedAudioObjectUrl(url, QURAN_AUDIO_CACHE);
      const src = cachedUrl || url;
      if (cachedUrl) objUrlRef.current = cachedUrl;

      const handleNextOrEnd = () => {
        if (audioRef.current !== audio) return;
        const currentSurah = activeSurahRef.current;
        if (repeatModeRef.current === 'ayah' && currentSurah) {
          void playAyahAudio(currentSurah, ayahNumber, playFullSurahRef.current);
          return;
        }
        if (playFullSurahRef.current && currentSurah) {
          const nextNum = ayahNumber + 1;
          if (nextNum <= currentSurah.numberOfAyahs) {
            void playAyahAudio(currentSurah, nextNum, true);
            return;
          }
          if (repeatModeRef.current === 'surah') {
            void playAyahAudio(currentSurah, 1, true);
            return;
          }
        }
        stopTilawat();
      };

      const audio = new Audio(src);
      audioRef.current = audio;

      const syncDuration = () => {
        if (audioRef.current !== audio) return;
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          setAudioDuration(audio.duration);
        }
      };

      audio.onloadedmetadata = syncDuration;
      audio.ondurationchange = syncDuration;
      audio.ontimeupdate = () => {
        if (audioRef.current !== audio) return;
        setAudioCurrentTime(audio.currentTime || 0);
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          setAudioDuration(audio.duration);
        }
      };
      audio.onended = handleNextOrEnd;
      audio.onerror = () => {
        if (audioRef.current !== audio) return;
        setPlayingAyah(null);
        setIsPlayingFullSurah(false);
        setAudioStatusNote(
          `${activeQari.name} ki yeh Ayat offline save nahi hai — ek dafa internet se Play ya Offline Save karein.`
        );
      };

      try {
        await audio.play();
        if (audioRef.current !== audio) return;
        if (!cachedUrl) {
          void cacheAudioUrl(url, QURAN_AUDIO_CACHE).then((saved) => {
            if (saved) {
              setCachedAyahs((prev) => ({ ...prev, [ayah.g]: true }));
            }
          });
        }
      } catch {
        if (audioRef.current !== audio) return;
        setPlayingAyah(null);
        setIsPlayingFullSurah(false);
        setAudioStatusNote(
          `${activeQari.name} ki recording chalane ke liye internet check karein ya pehle Offline Save dabayein.`
        );
      }
    },
    [activeQari.name, onUpdateLastRead, qariId, stopTilawat]
  );

  const openSurah = useCallback(
    async (surahNumber: number, scrollToAyah?: number, autoPlay = false) => {
      stopTilawat();
      setSelectedWordKey(null);
      setSelectedWordInfo(null);
      setLoadingSurah(true);
      setSurahError(null);
      try {
        const [surahRes, segRes] = await Promise.all([
          fetch(`/data/surahs/${surahNumber}.json`),
          fetch(`/data/segments/${surahNumber}.json`).catch(() => null),
        ]);
        if (!surahRes.ok) throw new Error('Could not load surah');
        const detail = (await surahRes.json()) as SurahDetail;
        const segments = segRes && segRes.ok ? ((await segRes.json()) as SurahSegments) : null;
        const cachedMushaf = getCachedMushafData(detail.number);
        setIndoPakArabicMap(cachedMushaf.arabicByAyah ?? null);
        setRomanTranslitMap(cachedMushaf.romanByAyah ?? null);
        setJalandhryUrduMap(cachedMushaf.urduByAyah ?? null);
        const targetAyah = scrollToAyah && scrollToAyah >= 1 ? scrollToAyah : 1;
        setInitialVerseNum(targetAyah);
        setActiveSurah(detail);
        setSurahSegments(segments);
        setLoadingSurah(false);

        if (!cachedMushaf.arabicByAyah || !cachedMushaf.romanByAyah || !cachedMushaf.urduByAyah) {
          void fetchMushafSurah(detail.number).then((remote) => {
            if (activeSurahRef.current?.number !== detail.number) return;
            if (remote.arabicByAyah) setIndoPakArabicMap(remote.arabicByAyah);
            if (remote.romanByAyah) setRomanTranslitMap(remote.romanByAyah);
            if (remote.urduByAyah) setJalandhryUrduMap(remote.urduByAyah);
          });
        }

        onUpdateLastRead({
          surahNumber: detail.number,
          surahName: detail.englishName,
          surahArabicName: detail.name,
          ayahNumber: targetAyah,
          updatedAt: Date.now(),
        });

        void refreshCachedBadges(detail);

        if (autoPlay) {
          setTimeout(() => {
            void playAyahAudio(detail, targetAyah, true);
          }, 150);
        } else {
          setTimeout(() => {
            if (scrollToAyah && scrollToAyah > 1) {
              const el = document.getElementById(`ayah-${detail.number}-${scrollToAyah}`);
              el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            } else {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }, 120);
        }
      } catch {
        setSurahError('Yeh Surah load nahi ho saki. Dobara koshish karein.');
        setLoadingSurah(false);
      }
    },
    [onUpdateLastRead, playAyahAudio, refreshCachedBadges, stopTilawat]
  );

  const handledNonceRef = useRef<number | null>(null);
  useEffect(() => {
    if (initialOpenSurah && initialOpenSurah.nonce !== handledNonceRef.current) {
      handledNonceRef.current = initialOpenSurah.nonce;
      void openSurah(initialOpenSurah.surahNumber, initialOpenSurah.ayahNumber);
    }
  }, [initialOpenSurah, openSurah]);

  const togglePauseTilawat = () => {
    if (!audioRef.current) return;
    if (isAudioPaused) {
      void audioRef.current.play();
      setIsAudioPaused(false);
    } else {
      audioRef.current.pause();
      setIsAudioPaused(true);
    }
  };

  const handleSeekAudio = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(seconds)) return;
    const maxTime = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : seconds;
    const clamped = Math.max(0, Math.min(seconds, maxTime));
    audio.currentTime = clamped;
    setAudioCurrentTime(clamped);
  }, []);

  const handlePrevAyah = useCallback(
    (fromAyah: number) => {
      if (!activeSurah) return;
      const target =
        fromAyah > 1
          ? fromAyah - 1
          : repeatModeRef.current === 'surah'
            ? activeSurah.numberOfAyahs
            : 1;
      void playAyahAudio(activeSurah, target, true);
    },
    [activeSurah, playAyahAudio]
  );

  const handleNextAyah = useCallback(
    (fromAyah: number) => {
      if (!activeSurah) return;
      const target =
        fromAyah < activeSurah.numberOfAyahs
          ? fromAyah + 1
          : repeatModeRef.current === 'surah'
            ? 1
            : activeSurah.numberOfAyahs;
      void playAyahAudio(activeSurah, target, true);
    },
    [activeSurah, playAyahAudio]
  );

  const handleCycleRepeat = useCallback(() => {
    setRepeatMode((prev) => {
      const next: 'off' | 'ayah' | 'surah' =
        prev === 'off' ? 'ayah' : prev === 'ayah' ? 'surah' : 'off';
      repeatModeRef.current = next;
      return next;
    });
  }, []);

  const handleSelectReciterGender = useCallback((gender: 'male' | 'female') => {
    setReciterGender(gender);
    if (gender === 'female') {
      setAudioStatusNote(
        "Female Qari'ah ki poori 114 Surah recording online available nahi hai — abhi real Male Qari chal raha hai."
      );
    } else {
      setAudioStatusNote(null);
    }
  }, []);

  const handleSaveSurahOffline = async () => {
    if (!activeSurah || savingSurahProgress) return;
    const total = activeSurah.numberOfAyahs;
    setSavingSurahProgress({ done: 0, total });
    let done = 0;
    for (const a of activeSurah.ayahs) {
      const ok = await cacheAudioUrl(
        getAyahAudioUrl(a.g, qariId, activeSurah.number, a.n),
        QURAN_AUDIO_CACHE
      );
      done++;
      setSavingSurahProgress({ done, total });
      if (ok) {
        setCachedAyahs((prev) => ({ ...prev, [a.g]: true }));
      }
    }
    setTimeout(() => setSavingSurahProgress(null), 900);
  };

  const handleWordClick = (
    surahNumber: number,
    ayahNumber: number,
    rawIndex1: number,
    wordOrdinal1: number,
    arabicRaw: string,
    roman: string
  ) => {
    if (audioRef.current && !isAudioPaused) {
      audioRef.current.pause();
      setIsAudioPaused(true);
    }
    const key = `${surahNumber}:${ayahNumber}:${rawIndex1}`;
    setSelectedWordKey(key);
    setSelectedWordInfo({ ayahNumber, arabic: arabicRaw, roman });
    lastWordParamsRef.current = {
      surahNumber,
      ayahNumber,
      rawIndex1,
      wordOrdinal1,
      arabicRaw,
      roman,
    };

    void playSeparateQuranWord({
      surahNumber,
      ayahNumber,
      wordPosition1: wordOrdinal1,
      onStatus: (msg) => setAudioStatusNote(msg),
      onDone: () => {
        setSelectedWordKey((prev) => (prev === key ? null : prev));
      },
    });
  };

  const handleReplaySelectedWord = () => {
    const p = lastWordParamsRef.current;
    if (!p) return;
    handleWordClick(p.surahNumber, p.ayahNumber, p.rawIndex1, p.wordOrdinal1, p.arabicRaw, p.roman);
  };

  const handleVoiceSearch = async () => {
    // If already listening, stop cleanly
    if (isListeningVoice && voiceRecRef.current) {
      try {
        voiceRecRef.current.stop();
      } catch {
        // ignore stop errors
      }
      setIsListeningVoice(false);
      return;
    }

    type SpeechRecInstance = {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      continuous: boolean;
      onresult: ((e: {
        results: ArrayLike<ArrayLike<{ transcript: string }>>;
      }) => void) | null;
      onerror: ((e: { error?: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
      abort: () => void;
    };
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecInstance;
      webkitSpeechRecognition?: new () => SpeechRecInstance;
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!SR) {
      setVoiceMessage({
        text: 'Is app mein mic se awaz sunna mumkin nahi hai, Surah ka naam likh kar search karein.',
        tone: 'error',
      });
      searchInputRef.current?.focus();
      return;
    }

    // Request microphone permission explicitly on demand when user taps mic
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      } catch {
        setIsListeningVoice(false);
        setVoiceMessage({
          text: 'Mic ki ijazat nahi mili. Mic allow karke dobara dabayein.',
          tone: 'error',
        });
        return;
      }
    }

    try {
      voiceGotResultRef.current = false;
      const rec = new SR();
      voiceRecRef.current = rec;
      // en-US captures Romanized Surah names ("Surah Yaseen", "Al Baqarah", "36") reliably;
      // maxAlternatives lets our matcher check alternate Urdu/Arabic/English spellings too
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 5;
      rec.continuous = false;

      setIsListeningVoice(true);
      setVoiceMessage({
        text: 'Boliye... Surah ka naam boliye',
        tone: 'listening',
      });

      rec.onresult = (e) => {
        voiceGotResultRef.current = true;
        const firstGroup = e.results?.[0];
        const alternatives: string[] = [];
        if (firstGroup) {
          for (let i = 0; i < firstGroup.length; i++) {
            const t = firstGroup[i]?.transcript?.trim();
            if (t) alternatives.push(t);
          }
        }
        const spoken = alternatives[0] ?? '';
        if (spoken) {
          setBrowseTab('surah');
          setSearch(spoken);
        }

        let matched = null;
        for (const alt of alternatives) {
          matched = findMatchingSurahByVoice(alt, surahs);
          if (matched) break;
        }

        if (matched) {
          setVoiceMessage({
            text: `Surah ${matched.englishName} khul rahi hai...`,
            tone: 'success',
          });
          setTimeout(() => {
            void openSurah(matched.number);
            setVoiceMessage(null);
          }, 420);
        } else {
          setVoiceMessage({
            text: 'Samajh nahi aaya, dobara boliye',
            tone: 'error',
          });
        }
      };

      rec.onerror = (ev) => {
        setIsListeningVoice(false);
        voiceRecRef.current = null;
        if (ev?.error === 'not-allowed' || ev?.error === 'service-not-allowed') {
          setVoiceMessage({
            text: 'Mic ki ijazat nahi mili. Mic allow karke dobara dabayein.',
            tone: 'error',
          });
        } else if (ev?.error === 'network') {
          setVoiceMessage({
            text: 'Awaz pehchanne ke liye internet check karein ya naam likh kar search karein.',
            tone: 'error',
          });
        } else if (ev?.error === 'no-speech' || ev?.error === 'aborted') {
          setVoiceMessage({
            text: 'Samajh nahi aaya, dobara boliye',
            tone: 'error',
          });
        } else {
          setVoiceMessage({
            text: 'Samajh nahi aaya, dobara boliye',
            tone: 'error',
          });
        }
      };

      rec.onend = () => {
        setIsListeningVoice(false);
        voiceRecRef.current = null;
        if (!voiceGotResultRef.current) {
          setVoiceMessage((prev) =>
            prev?.tone === 'listening'
              ? { text: 'Samajh nahi aaya, dobara boliye', tone: 'error' }
              : prev
          );
        }
      };

      rec.start();
    } catch {
      setIsListeningVoice(false);
      voiceRecRef.current = null;
      setVoiceMessage({
        text: 'Is app mein mic se awaz sunna mumkin nahi hai, Surah ka naam likh kar search karein.',
        tone: 'error',
      });
    }
  };

  const filteredSurahs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return surahs;
    return surahs.filter((s) => {
      const urdu = SURAH_URDU_NAMES[s.number] || '';
      return (
        String(s.number).includes(q) ||
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        s.name.includes(search.trim()) ||
        urdu.includes(search.trim())
      );
    });
  }, [search, surahs]);

  const filteredParas = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return QURAN_PARAS;
    return QURAN_PARAS.filter(
      (p) =>
        String(p.number).includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.arabic.includes(search.trim())
    );
  }, [search]);

  // Compute Continue Reading card display (uses real lastRead; falls back to Al-Baqarah 255 Ayat-ul-Kursi)
  const continueData = useMemo(() => {
    if (lastRead) {
      const meta = surahs.find((s) => s.number === lastRead.surahNumber);
      const total = meta?.numberOfAyahs ?? 286;
      const pct = Math.max(2, Math.min(100, Math.round((lastRead.ayahNumber / total) * 100)));
      const remaining = Math.max(0, total - lastRead.ayahNumber);
      const estMins = Math.max(1, Math.round(remaining * 0.25));
      const isKursi = lastRead.surahNumber === 2 && lastRead.ayahNumber === 255;
      return {
        surahNumber: lastRead.surahNumber,
        ayahNumber: lastRead.ayahNumber,
        englishName: lastRead.surahName,
        arabicName: lastRead.surahArabicName.replace(/^سُورَةُ\s+/, ''),
        subtitle: isKursi
          ? 'Ayah 255 • Ayat-ul-Kursi'
          : `Ayah ${lastRead.ayahNumber} • ${meta?.englishNameTranslation ?? 'Last Read'}`,
        percent: pct,
        leftLabel: remaining > 0 ? `${estMins} min left` : 'Completed',
        previewArabic: isKursi
          ? 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ'
          : lastRead.surahArabicName,
      };
    }
    return {
      surahNumber: 2,
      ayahNumber: 255,
      englishName: 'Al-Baqarah',
      arabicName: 'البقرة',
      subtitle: 'Ayah 255 • Ayat-ul-Kursi',
      percent: 65,
      leftLabel: '2 min left',
      previewArabic: 'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ',
    };
  }, [lastRead, surahs]);

  // ---------- MUSHAF SURAH READER VIEW (100% UNCHANGED) ----------
  if (activeSurah) {
    return (
      <div className="mx-auto max-w-6xl px-4 pt-4 pb-24 sm:px-6">
        <SurahReaderView
          surah={activeSurah}
          indoPakArabicMap={indoPakArabicMap}
          romanTranslitMap={romanTranslitMap}
          jalandhryUrduMap={jalandhryUrduMap}
          englishMap={englishMap}
          loadingEnglish={loadingEnglish}
          tarjumaMode={tarjumaMode}
          qariId={qariId}
          textScale={textScale}
          onChangeTextScale={onChangeTextScale}
          playingAyah={playingAyah}
          isAudioPaused={isAudioPaused}
          isPlayingFullSurah={isPlayingFullSurah}
          audioCurrentTime={audioCurrentTime}
          audioDuration={audioDuration}
          repeatMode={repeatMode}
          reciterGender={reciterGender}
          audioStatusNote={audioStatusNote}
          cachedAyahs={cachedAyahs}
          savingSurahProgress={savingSurahProgress}
          selectedWordKey={selectedWordKey}
          selectedWordInfo={selectedWordInfo}
          wordTeacherId={wordTeacherId}
          onChangeWordTeacher={(id) => {
            stopWordAudio();
            setWordTeacherId(id);
          }}
          wordRepeatCount={wordRepeatCount}
          onChangeWordRepeat={setWordRepeatCount}
          onReplaySelectedWord={handleReplaySelectedWord}
          isBookmarked={favoriteSurahs.includes(activeSurah.number)}
          onToggleBookmark={() => onToggleFavoriteSurah?.(activeSurah.number)}
          onBack={() => {
            stopTilawat();
            setActiveSurah(null);
            setSurahSegments(null);
            setSurahError(null);
            setSelectedWordKey(null);
            setSelectedWordInfo(null);
            lastWordParamsRef.current = null;
            setIndoPakArabicMap(null);
            setRomanTranslitMap(null);
            setJalandhryUrduMap(null);
          }}
          onPlayAyah={(ayahNum, continueChain) => void playAyahAudio(activeSurah, ayahNum, continueChain)}
          onTogglePause={togglePauseTilawat}
          onStopTilawat={stopTilawat}
          onSeekAudio={handleSeekAudio}
          onPrevAyah={handlePrevAyah}
          onNextAyah={handleNextAyah}
          onCycleRepeat={handleCycleRepeat}
          onSelectReciterGender={handleSelectReciterGender}
          onSaveOffline={() => void handleSaveSurahOffline()}
          onWordClick={handleWordClick}
          onClearSelectedWord={() => {
            stopWordAudio();
            setSelectedWordKey(null);
            setSelectedWordInfo(null);
            lastWordParamsRef.current = null;
          }}
          initialVerseNumber={initialVerseNum}
        />
      </div>
    );
  }

  if (loadingSurah || surahError) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-4 pt-5 pb-24 sm:px-6">
        <button
          type="button"
          onClick={() => {
            stopTilawat();
            setSurahError(null);
            setLoadingSurah(false);
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-[var(--dt-accent-bright)] hover:bg-[var(--dt-accent-soft)] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All Surahs
        </button>
        <div className="rounded-2xl border border-[var(--dt-accent-border)] bg-[var(--dt-card)] p-10 text-center text-sm text-[var(--dt-text)]">
          {loadingSurah ? 'Surah load ho rahi hai...' : surahError}
        </div>
      </div>
    );
  }

  const sectionHeading =
    browseTab === 'surah'
      ? 'Surah List'
      : browseTab === 'para'
        ? 'Para List'
        : browseTab === 'juz'
          ? 'Juz Index'
          : browseTab === 'manzil'
            ? 'Manzil List'
            : 'Sajda Ayat';

  // ---------- 114 SURAH LIST VIEW ----------
  return (
    <div className="min-h-screen islamic-cream-pattern pb-24 text-[var(--dt-text)] transition-colors">
      {/* TOP THEME-AWARE ISLAMIC ARCH MEHRAB HERO */}
      <section className="relative overflow-hidden dt-hero-surface pb-7">
        {/* Blended mosque & crescent artwork on the right */}
        <img
          src="/quran-ui/hero-mosque.jpg"
          alt=""
          className="pointer-events-none absolute right-0 top-6 h-[92%] w-[52%] object-cover object-right opacity-35 mix-blend-luminosity sm:w-[44%]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, var(--dt-hero-to), color-mix(in srgb, var(--dt-hero-via) 86%, transparent), transparent)',
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
          style={{
            background: 'linear-gradient(0deg, var(--dt-bg), transparent)',
          }}
          aria-hidden="true"
        />

        {/* Gold Islamic arch border outline & subtle corner filigree */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 420 230"
          preserveAspectRatio="xMidYMin slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="quranHeroGold" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#c59c39" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#f5dc82" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#c59c39" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          <path
            d="M-6 96 C46 58 112 36 160 0 L260 0 C308 36 374 58 426 96"
            fill="none"
            stroke="url(#quranHeroGold)"
            strokeWidth="2.1"
          />
          <path
            d="M-6 103 C50 66 116 44 166 5 L254 5 C304 44 370 66 426 103"
            fill="none"
            stroke="#d4af37"
            strokeWidth="0.8"
            opacity="0.55"
          />
          {/* Subtle stars */}
          <g fill="#f6e08c">
            <circle cx="290" cy="24" r="1.2" opacity="0.85" />
            <circle cx="318" cy="18" r="0.9" opacity="0.7" />
            <circle cx="132" cy="22" r="1" opacity="0.55" />
            <circle cx="18" cy="70" r="1" opacity="0.5" />
          </g>
        </svg>

        <div className="relative z-10 mx-auto max-w-2xl px-4 pt-3.5 sm:px-6">
          {/* Top-Left Moon Toggle + Top-Right Settings Gear */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--dt-accent-border)] bg-[var(--dt-card-alt)]/90 text-[var(--dt-accent-bright)] shadow-[0_3px_10px_rgba(0,0,0,0.3)] transition-colors hover:bg-[var(--dt-card-elevated)] cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            {onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                aria-label="Open Settings"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--dt-accent-border)] bg-[var(--dt-card-alt)]/90 text-[var(--dt-accent-bright)] shadow-[0_3px_10px_rgba(0,0,0,0.3)] transition-colors hover:bg-[var(--dt-card-elevated)] cursor-pointer"
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Center Hero Title Row: Left Gold Rehal Emblem + Center Title + Arabic */}
          <div className="mt-1 flex items-center gap-3 sm:gap-5">
            <div className="relative h-[86px] w-[80px] shrink-0 overflow-hidden rounded-full sm:h-[100px] sm:w-[92px]">
              <img
                src="/quran-ui/hero-rehal.jpg"
                alt=""
                className="h-full w-full object-contain mix-blend-lighten"
              />
            </div>

            <div className="min-w-0 flex-1 text-center sm:pr-14">
              <p className="font-serif text-[21px] font-bold tracking-tight text-[#f4d87c] drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] sm:text-[26px]">
                Al-Quran Kareem
              </p>
              <div className="mx-auto my-0.5 flex max-w-[170px] items-center justify-center gap-1.5">
                <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#d4af37]/90" />
                <span className="h-1.5 w-1.5 rotate-45 bg-[#f4d674]" />
                <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#d4af37]/90" />
              </div>
              <h1
                dir="rtl"
                className="font-[family-name:var(--font-arabic)] text-[34px] font-normal leading-[1.35] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] sm:text-[42px]"
              >
                الْقُرْآنُ الْكَرِيمُ
              </h1>
            </div>
          </div>

          {/* Rounded Accent-Bordered Info Bar */}
          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-2xl border border-[var(--dt-accent-border)] bg-[var(--dt-card-alt)]/82 px-3 py-2 text-[var(--dt-text-strong)] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xs sm:max-w-[430px]">
            <div className="flex items-center gap-1.5">
              <BookOpen className="h-4 w-4 text-[var(--dt-accent-bright)]" aria-hidden="true" />
              <span className="text-[11.5px] font-semibold whitespace-nowrap">114 Surah</span>
            </div>
            <span className="h-5 w-[1px] bg-[var(--dt-border)]" aria-hidden="true" />
            <div className="flex flex-col items-center leading-none">
              <span
                dir="rtl"
                className="font-[family-name:var(--font-urdu)] text-[14px] leading-[1.3] text-[var(--dt-accent-bright)]"
              >
                اردو ترجمہ
              </span>
              <span className="text-[9.5px] font-medium text-[var(--dt-text-muted)] whitespace-nowrap">
                Urdu Tarjuma
              </span>
            </div>
            <span className="h-5 w-[1px] bg-[var(--dt-border)]" aria-hidden="true" />
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-[var(--dt-accent-bright)]" aria-hidden="true" />
              <span className="text-[11.5px] font-semibold whitespace-nowrap">Tilawat</span>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN BODY */}
      <div className="mx-auto max-w-2xl px-4 pt-3.5 sm:px-6">
        {/* Search Bar */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[var(--dt-accent-bright)]"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Surah number, name..."
            aria-label="Search Surahs"
            className="h-12 w-full rounded-2xl border border-[var(--dt-border)] bg-[var(--dt-input-bg)] pl-11 pr-24 text-[13.5px] font-medium text-[var(--dt-text-strong)] shadow-[0_3px_12px_rgba(0,0,0,0.2)] placeholder:text-[var(--dt-text-muted)]/70 focus:border-[var(--dt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--dt-accent-soft)]"
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setVoiceMessage(null);
              }}
              aria-label="Clear search"
              className="absolute right-12 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--dt-card-elevated)] text-[var(--dt-accent-bright)] hover:opacity-90 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleVoiceSearch()}
            aria-label={isListeningVoice ? 'Listening... tap to stop' : 'Voice search Surah'}
            aria-pressed={isListeningVoice}
            className={`absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border shadow-sm transition-colors cursor-pointer ${
              isListeningVoice
                ? 'border-red-300 bg-red-600 text-white mic-listening-anim'
                : 'border-[var(--dt-accent-border)] bg-[var(--dt-accent)] text-[var(--dt-text-on-accent)] hover:opacity-90'
            }`}
          >
            <Mic className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {voiceMessage && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-2 flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all ${
              voiceMessage.tone === 'listening'
                ? 'border-red-500/50 bg-red-600/15 text-red-600 dark:text-red-300'
                : voiceMessage.tone === 'success'
                  ? 'border-[var(--dt-accent-border)] bg-[var(--dt-accent-soft)] text-[var(--dt-accent-bright)]'
                  : 'border-amber-500/45 bg-amber-500/12 text-amber-800 dark:text-amber-200'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              {voiceMessage.tone === 'listening' && (
                <span className="h-2 w-2 shrink-0 rounded-full bg-red-500 animate-ping" aria-hidden="true" />
              )}
              <span className="leading-snug">{voiceMessage.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setVoiceMessage(null)}
              aria-label="Band karein"
              className="shrink-0 opacity-75 hover:opacity-100 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* One-Line Tab Buttons: Surah / Para / Juz / Manzil / Sajda */}
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {(
            [
              { id: 'surah', label: 'Surah', icon: BookOpen },
              { id: 'para', label: 'Para', icon: Layers },
              { id: 'juz', label: 'Juz', icon: Sparkles },
              { id: 'manzil', label: 'Manzil', icon: Compass },
              { id: 'sajda', label: 'Sajda', icon: Moon },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = browseTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setBrowseTab(id)}
                className={`inline-flex h-9 flex-1 shrink-0 items-center justify-center gap-1.5 rounded-xl px-3 text-[12px] font-bold transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border border-[var(--dt-accent-bright)] bg-[var(--dt-accent)] text-[var(--dt-text-on-accent)] shadow-md'
                    : 'border border-[var(--dt-border)] bg-[var(--dt-card)] text-[var(--dt-text)] hover:bg-[var(--dt-card-elevated)]'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 ${active ? 'text-[var(--dt-text-on-accent)]' : 'text-[var(--dt-accent-bright)]'}`}
                  aria-hidden="true"
                />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* CONTINUE READING CARD */}
        {!search.trim() && (
          <section className="relative mt-3.5 overflow-hidden rounded-2xl border-[1.5px] border-[var(--dt-accent-border)] dt-player-bar px-3.5 py-3 text-[var(--dt-text-strong)] shadow-[0_8px_22px_rgba(0,0,0,0.28)] sm:px-4">
            {/* Subtle corner accent flourishes */}
            <div
              className="pointer-events-none absolute left-1.5 top-1.5 h-4 w-4 rounded-tl-md border-l border-t border-[var(--dt-accent-bright)]/70"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute right-1.5 top-1.5 h-4 w-4 rounded-tr-md border-r border-t border-[#e5c465]/80"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute bottom-1.5 left-1.5 h-4 w-4 rounded-bl-md border-b border-l border-[#e5c465]/80"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute bottom-1.5 right-1.5 h-4 w-4 rounded-br-md border-b border-r border-[#e5c465]/80"
              aria-hidden="true"
            />

            <div className="relative z-10 flex items-stretch gap-3">
              {/* Left Gold Quran Ribbon Emblem */}
              <div className="hidden h-[112px] w-[84px] shrink-0 overflow-hidden rounded-xl sm:flex sm:items-center sm:justify-center">
                <img
                  src="/quran-ui/continue-badge.jpg"
                  alt=""
                  className="h-full w-full object-contain mix-blend-lighten"
                />
              </div>

              {/* Center Reading Progress Info */}
              <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                <div>
                  <div className="flex items-center gap-1.5 text-[9.5px] font-bold tracking-[0.14em] text-[#efd070]">
                    <Moon className="h-2.5 w-2.5 fill-[#efd070]" aria-hidden="true" />
                    <span>CONTINUE READING</span>
                    <span className="h-[1px] flex-1 bg-gradient-to-r from-[#d4af37]/75 to-transparent" />
                  </div>

                  <h2 className="mt-1 font-serif text-[20px] font-bold leading-tight text-white sm:text-[22px]">
                    {continueData.englishName} <span className="text-[#f0cf68]">•</span>
                  </h2>
                  <p
                    dir="rtl"
                    className="font-[family-name:var(--font-arabic)] text-left text-[19px] leading-[1.35] text-[#f5df94]"
                  >
                    {continueData.arabicName}
                  </p>
                  <p className="mt-0.5 truncate text-[11px] font-medium text-emerald-50/90">
                    {continueData.subtitle}
                  </p>
                </div>

                <div className="mt-2.5">
                  <div className="relative h-1.5 w-full overflow-visible rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#c89a2c] via-[#f4d674] to-[#fde99e]"
                      style={{ width: `${continueData.percent}%` }}
                    />
                    <span
                      className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#053323] bg-[#f8e08d] shadow"
                      style={{ left: `${continueData.percent}%` }}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[10.5px] font-medium text-emerald-100/90">
                    <span>{continueData.percent}% completed</span>
                    <span>{continueData.leftLabel}</span>
                  </div>
                </div>
              </div>

              {/* Right Mehrab Mosque Artwork + Arabic Preview + Gold Resume Button */}
              <div className="flex w-[142px] shrink-0 flex-col items-center justify-between sm:w-[162px]">
                <div className="relative h-[68px] w-full overflow-hidden rounded-t-full border border-b-0 border-[#c9a342]/45 bg-[#053323]">
                  <img
                    src="/quran-ui/continue-mehrab.jpg"
                    alt=""
                    className="h-full w-full object-cover object-top"
                  />
                  <div
                    className="absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-[#042d1e] to-transparent"
                    aria-hidden="true"
                  />
                </div>

                <p
                  dir="rtl"
                  className="font-[family-name:var(--font-arabic)] -mt-1.5 w-full truncate text-center text-[12px] leading-snug text-[#f9ecc2] drop-shadow"
                >
                  {continueData.previewArabic}
                </p>

                <button
                  type="button"
                  onClick={() =>
                    void openSurah(continueData.surahNumber, continueData.ayahNumber)
                  }
                  className="mt-1.5 inline-flex h-8 w-full items-center justify-between rounded-full border border-[#f8e396] bg-gradient-to-r from-[#dfb64f] via-[#f4d778] to-[#cfa33d] pl-3.5 pr-1 text-[12.5px] font-bold text-[#062d1f] shadow-[0_3px_10px_rgba(0,0,0,0.28)] transition-transform active:scale-[0.98] cursor-pointer"
                >
                  <span>Resume</span>
                  <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#063826]/35 bg-[#f7df8d]">
                    <Play className="h-3 w-3 fill-[#062d1f] text-[#062d1f] ml-0.5" aria-hidden="true" />
                  </span>
                </button>
              </div>
            </div>
          </section>
        )}

        {/* SECTION HEADING: Surah List / See All > */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <h2 className="font-serif text-[21px] font-bold leading-none text-[var(--dt-text-strong)]">
              {sectionHeading}
            </h2>
            <span
              className="h-[1px] max-w-[68px] flex-1"
              style={{ background: 'linear-gradient(90deg, var(--dt-accent), transparent)' }}
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setBrowseTab('surah');
            }}
            className="inline-flex items-center gap-0.5 text-[12.5px] font-bold text-[var(--dt-accent-bright)] hover:opacity-85 cursor-pointer whitespace-nowrap"
          >
            <span>See All</span>
            <ChevronRight className="h-4 w-4 text-[var(--dt-accent-bright)]" aria-hidden="true" />
          </button>
        </div>

        {/* STATUS MESSAGES */}
        {loadingList && (
          <div className="mt-3 rounded-2xl border border-[var(--dt-border)] bg-[var(--dt-card)] p-10 text-center text-sm text-[var(--dt-text-muted)]">
            114 Surahs load ho rahi hain...
          </div>
        )}

        {listError && (
          <div className="mt-3 rounded-2xl border border-[var(--dt-border)] bg-[var(--dt-card)] p-8 text-center text-sm text-[var(--dt-text-strong)]">
            {listError}
          </div>
        )}

        {/* SURAH LIST (1 TO 114 IN STRICT ASCENDING ORDER) */}
        {!loadingList && !listError && browseTab === 'surah' && (
          <>
            {filteredSurahs.length === 0 ? (
              <div className="mt-3 rounded-2xl border border-[var(--dt-border)] bg-[var(--dt-card)] p-8 text-center text-sm text-[var(--dt-text-muted)]">
                Koi Surah nahi mili. Doosra naam ya number search karein.
              </div>
            ) : (
              <div className="mt-3 space-y-2.5">
                {filteredSurahs.map((surah) => {
                  const isFav = favoriteSurahs.includes(surah.number);
                  const isBookmarked = bookmarkedSurahs.includes(surah.number);
                  const revLabel =
                    surah.revelationType === 'Meccan' ? 'Makki' : 'Madani';
                  const arabicShort = surah.name.replace(/^سُورَةُ\s+/, '');

                  return (
                    <div
                      key={surah.number}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--dt-border)] bg-[var(--dt-card)] px-3 py-2.5 shadow-[0_3px_10px_rgba(0,0,0,0.2)] transition-colors hover:border-[var(--dt-accent-border)] hover:bg-[var(--dt-card-elevated)]"
                    >
                      {/* Clickable Left: Rosette Number + Name + Makki/Madani Ayat + Arabic */}
                      <button
                        type="button"
                        onClick={() => void openSurah(surah.number)}
                        className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left cursor-pointer"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <GoldNumberBadge number={surah.number} />
                          <div className="min-w-0">
                            <div className="truncate font-serif text-[17px] font-bold leading-snug text-[var(--dt-text-strong)]">
                              {surah.englishName}
                            </div>
                            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-[var(--dt-text-muted)] tabular-nums">
                              <TinyMosqueGlyph />
                              <span>{revLabel}</span>
                              <span aria-hidden="true">•</span>
                              <span>{surah.numberOfAyahs} Ayat</span>
                            </div>
                          </div>
                        </div>

                        <span
                          dir="rtl"
                          className="font-[family-name:var(--font-arabic)] shrink-0 pl-1 text-[23px] leading-snug text-[var(--dt-accent-bright)]"
                        >
                          {arabicShort}
                        </span>
                      </button>

                      {/* Right Action Buttons: Play, Heart, Bookmark */}
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void openSurah(surah.number, 1, true)}
                          aria-label={`Play Surah ${surah.englishName}`}
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--dt-accent)] text-[var(--dt-text-on-accent)] shadow-sm transition-transform active:scale-95 cursor-pointer"
                        >
                          <Play className="h-3.5 w-3.5 fill-current ml-0.5" aria-hidden="true" />
                        </button>

                        {onToggleFavoriteSurah && (
                          <button
                            type="button"
                            onClick={() => onToggleFavoriteSurah(surah.number)}
                            aria-label={isFav ? 'Remove from Meri Pasand' : 'Save to Meri Pasand'}
                            aria-pressed={isFav}
                            className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                              isFav
                                ? 'border-rose-400/60 bg-rose-950/60 text-rose-300'
                                : 'border-[var(--dt-border)] bg-[var(--dt-card-alt)] text-[var(--dt-accent-bright)] hover:border-[var(--dt-accent-border)]'
                            }`}
                          >
                            <Heart className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => toggleBookmarkSurah(surah.number)}
                          aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark Surah'}
                          aria-pressed={isBookmarked}
                          className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                            isBookmarked
                              ? 'border-[var(--dt-accent-bright)] bg-[var(--dt-accent-soft)] text-[var(--dt-accent-bright)]'
                              : 'border-[var(--dt-border)] bg-[var(--dt-card-alt)] text-[var(--dt-accent-bright)] hover:border-[var(--dt-accent-border)]'
                          }`}
                        >
                          <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? 'fill-current' : ''}`} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* PARA / JUZ INDEX (1 to 30) */}
        {!loadingList && !listError && (browseTab === 'para' || browseTab === 'juz') && (
          <div className="mt-3 space-y-2.5">
            {filteredParas.map((p) => {
              const sMeta = surahs.find((s) => s.number === p.surahNumber);
              return (
                <button
                  key={p.number}
                  type="button"
                  onClick={() => void openSurah(p.surahNumber, p.ayahNumber)}
                  className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[var(--dt-border)] bg-[var(--dt-card)] px-3 py-2.5 text-left shadow-[0_3px_10px_rgba(0,0,0,0.2)] hover:border-[var(--dt-accent-border)] hover:bg-[var(--dt-card-elevated)] cursor-pointer"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <GoldNumberBadge number={p.number} />
                    <div className="min-w-0">
                      <div className="truncate font-serif text-[16px] font-bold text-[var(--dt-text-strong)]">
                        {browseTab === 'para' ? 'Para' : 'Juz'} {p.number} · {p.name}
                      </div>
                      <div className="text-[11px] font-medium text-[var(--dt-text-muted)]">
                        Starts at {sMeta?.englishName ?? `Surah ${p.surahNumber}`}, Ayah {p.ayahNumber}
                      </div>
                    </div>
                  </div>
                  <span
                    dir="rtl"
                    className="font-[family-name:var(--font-arabic)] shrink-0 text-[21px] text-[var(--dt-accent-bright)]"
                  >
                    {p.arabic}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* MANZIL LIST (1 to 7) */}
        {!loadingList && !listError && browseTab === 'manzil' && (
          <div className="mt-3 space-y-2.5">
            {QURAN_MANZILS.map((m) => (
              <button
                key={m.number}
                type="button"
                onClick={() => void openSurah(m.surahNumber, m.ayahNumber)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[var(--dt-border)] bg-[var(--dt-card)] px-3 py-3 text-left shadow-[0_3px_10px_rgba(0,0,0,0.2)] hover:border-[var(--dt-accent-border)] hover:bg-[var(--dt-card-elevated)] cursor-pointer"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <GoldNumberBadge number={m.number} />
                  <div className="min-w-0">
                    <div className="font-serif text-[16px] font-bold text-[var(--dt-text-strong)]">
                      {m.title}
                    </div>
                    <div className="text-[11.5px] font-medium text-[var(--dt-text-muted)]">{m.range}</div>
                  </div>
                </div>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--dt-accent)] text-[var(--dt-text-on-accent)]">
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </button>
            ))}
          </div>
        )}

        {/* SAJDA AYAT LIST (15 Traditional Places) */}
        {!loadingList && !listError && browseTab === 'sajda' && (
          <div className="mt-3 space-y-2.5">
            {QURAN_SAJDAS.map((sj) => (
              <button
                key={sj.number}
                type="button"
                onClick={() => void openSurah(sj.surahNumber, sj.ayahNumber)}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[var(--dt-border)] bg-[var(--dt-card)] px-3 py-2.5 text-left shadow-[0_3px_10px_rgba(0,0,0,0.2)] hover:border-[var(--dt-accent-border)] hover:bg-[var(--dt-card-elevated)] cursor-pointer"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <GoldNumberBadge number={sj.number} />
                  <div className="min-w-0">
                    <div className="font-serif text-[16px] font-bold text-[var(--dt-text-strong)]">
                      {sj.surahName}
                    </div>
                    <div className="text-[11px] font-medium text-[var(--dt-text-muted)]">
                      Surah {sj.surahNumber}, Ayah {sj.ayahNumber} • {sj.type}
                    </div>
                  </div>
                </div>
                <span
                  dir="rtl"
                  className="font-[family-name:var(--font-arabic)] shrink-0 text-[22px] text-[var(--dt-accent-bright)]"
                >
                  {sj.arabic}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
