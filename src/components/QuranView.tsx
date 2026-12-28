import { type MutableRefObject, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Heart,
  Search,
} from 'lucide-react';
import { getQariById } from '../data/qaris';
import { SURAH_URDU_NAMES } from '../data/surahUrduNames';
import {
  cacheAudioUrl,
  getAyahAudioUrl,
  getCachedAudioObjectUrl,
  isAudioCached,
  isWordAudioPlaying,
  playWordWithTeacher,
  QURAN_AUDIO_CACHE,
  stopWordAudio,
} from '../services/audioEngine';
import { fetchEnglishSurah, getCachedEnglishSurah } from '../services/englishTarjuma';
import { registerAudioStopHook } from '../services/globalBack';
import { fetchMushafSurah, getCachedMushafData } from '../services/mushafApi';
import { SurahReaderView } from './SurahReaderView';
import type {
  LastRead,
  QariId,
  SurahDetail,
  SurahMeta,
  SurahSegments,
  TarjumaMode,
  WordRepeatCount,
  WordTeacherId,
} from '../types';
import { getWordAudioUrl, tokenizeAyahWords } from '../utils/arabicRomanUrdu';

const KEY_WORD_TEACHER = 'aqk_word_teacher_v1';
const KEY_WORD_REPEAT = 'aqk_word_repeat_v1';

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
  backHandlerRef?: MutableRefObject<(() => boolean) | null>;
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
  backHandlerRef,
}: QuranViewProps) {
  const [surahs, setSurahs] = useState<SurahMeta[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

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

  // Audio playback state (100% real Qari Mishary Rashid Alafasy — ZERO AI voice)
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
      return false;
    };
    return () => {
      backHandlerRef.current = null;
    };
  }, [activeSurah, backHandlerRef, loadingSurah, stopTilawat, surahError]);

  useEffect(() => {
    let active = true;
    fetch('/data/surahs-meta.json')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load Surah list');
        return res.json() as Promise<SurahMeta[]>;
      })
      .then((data) => {
        if (active) {
          setSurahs(data);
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
    if (!activeSurah || tarjumaMode !== 'english') return;
    const cached = getCachedEnglishSurah(activeSurah.number);
    if (cached) {
      setEnglishMap(cached);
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
  }, [activeSurah, tarjumaMode]);

  const openSurah = useCallback(
    async (surahNumber: number, scrollToAyah?: number) => {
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

        setTimeout(() => {
          if (scrollToAyah && scrollToAyah > 1) {
            const el = document.getElementById(`ayah-${detail.number}-${scrollToAyah}`);
            el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }, 120);
      } catch {
        setSurahError('Yeh Surah load nahi ho saki. Dobara koshish karein.');
        setLoadingSurah(false);
      }
    },
    [onUpdateLastRead, refreshCachedBadges, stopTilawat]
  );

  const handledNonceRef = useRef<number | null>(null);
  useEffect(() => {
    if (initialOpenSurah && initialOpenSurah.nonce !== handledNonceRef.current) {
      handledNonceRef.current = initialOpenSurah.nonce;
      void openSurah(initialOpenSurah.surahNumber, initialOpenSurah.ayahNumber);
    }
  }, [initialOpenSurah, openSurah]);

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

    const ayahObj = activeSurah?.ayahs.find((a) => a.n === ayahNumber);
    const displayArabic = indoPakArabicMap?.[ayahNumber] ?? ayahObj?.ar ?? '';
    const totalWordsInAyah = displayArabic
      ? tokenizeAyahWords(displayArabic).filter((w) => w.isClickable).length
      : 6;

    void playWordWithTeacher({
      teacherId: wordTeacherId,
      repeatCount: wordRepeatCount,
      surahNumber,
      ayahNumber,
      surahSegments,
      wordOrdinal1,
      totalWordsInAyah,
      fallbackWbwUrl: getWordAudioUrl(surahNumber, ayahNumber, rawIndex1),
      onStatus: (msg) => setAudioStatusNote(msg),
    });
  };

  const handleReplaySelectedWord = () => {
    const p = lastWordParamsRef.current;
    if (!p) return;
    handleWordClick(p.surahNumber, p.ayahNumber, p.rawIndex1, p.wordOrdinal1, p.arabicRaw, p.roman);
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

  // ---------- MUSHAF SURAH READER VIEW ----------
  if (activeSurah) {
    return (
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
    );
  }

  if (loadingSurah || surahError) {
    return (
      <div className="space-y-4 pb-12">
        <button
          type="button"
          onClick={() => {
            stopTilawat();
            setSurahError(null);
            setLoadingSurah(false);
          }}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-emerald-900 hover:bg-emerald-50 dark:text-emerald-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All Surahs
        </button>
        <div className="rounded-2xl border border-emerald-900/10 bg-[#FFF9EE] p-10 text-center text-sm text-[#111111]">
          {loadingSurah ? 'Surah load ho rahi hai...' : surahError}
        </div>
      </div>
    );
  }

  // ---------- 114 SURAH LIST VIEW ----------
  return (
    <div className="space-y-5 pb-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0f2419] dark:text-[#eaf3ee]">
            Al-Quran Kareem
          </h1>
          <p className="mt-0.5 text-sm text-[#4b6657] dark:text-emerald-200/75">
            114 Surahs · Mushaf View · {activeQari.name}
          </p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5b7768] dark:text-emerald-300/70" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Surah search (English, Urdu, #)..."
            aria-label="Search Surahs"
            className="h-11 w-full rounded-xl border border-emerald-900/15 bg-white pl-10 pr-4 text-sm text-[#0f2419] placeholder:text-[#6b8677] focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20 dark:border-emerald-400/20 dark:bg-[#0d2219] dark:text-[#eaf3ee] dark:placeholder:text-emerald-200/45"
          />
        </div>
      </div>

      {lastRead && !search.trim() && (
        <button
          type="button"
          onClick={() => void openSurah(lastRead.surahNumber, lastRead.ayahNumber)}
          className="flex w-full items-center justify-between gap-4 rounded-2xl bg-emerald-800 px-5 py-4 text-left text-white transition-colors hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600 cursor-pointer"
        >
          <div>
            <div className="text-xs text-emerald-100">Continue Reading</div>
            <div className="mt-0.5 text-lg font-bold">
              {lastRead.surahName}{' '}
              <span className="font-normal text-sm text-emerald-100 tabular-nums">
                · Ayah {lastRead.ayahNumber}
              </span>
            </div>
          </div>
          <span className="font-arabic text-2xl text-white shrink-0">
            {lastRead.surahArabicName}
          </span>
        </button>
      )}

      {loadingList && (
        <div className="rounded-2xl border border-emerald-900/10 bg-white p-10 text-center text-sm text-[#4b6657] dark:border-emerald-400/15 dark:bg-[#0d2219] dark:text-emerald-200/80">
          114 Surahs load ho rahi hain...
        </div>
      )}

      {listError && (
        <div className="rounded-2xl border border-emerald-900/10 bg-white p-8 text-center text-sm text-[#0f2419] dark:border-emerald-400/15 dark:bg-[#0d2219] dark:text-emerald-100">
          {listError}
        </div>
      )}

      {!loadingList && !listError && filteredSurahs.length === 0 && (
        <div className="rounded-2xl border border-emerald-900/10 bg-white p-8 text-center text-sm text-[#4b6657] dark:border-emerald-400/15 dark:bg-[#0d2219] dark:text-emerald-200/75">
          Koi Surah nahi mili. Doosra naam ya number search karein.
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredSurahs.map((surah) => {
          const urduName = SURAH_URDU_NAMES[surah.number] || '';
          const isFav = favoriteSurahs.includes(surah.number);
          return (
            <div
              key={surah.number}
              className="group flex min-h-[82px] items-center justify-between gap-2 rounded-2xl border border-emerald-900/10 bg-white px-4 py-3.5 transition-colors hover:border-emerald-700/40 hover:bg-emerald-50/40 dark:border-emerald-400/15 dark:bg-[#0d2219] dark:hover:border-emerald-400/40 dark:hover:bg-emerald-900/30"
            >
              <button
                type="button"
                onClick={() => void openSurah(surah.number)}
                className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-emerald-700/40 bg-emerald-800/8 text-sm font-bold text-emerald-900 tabular-nums group-hover:bg-emerald-800 group-hover:text-white dark:border-emerald-400/40 dark:bg-emerald-900/40 dark:text-emerald-200 dark:group-hover:bg-emerald-600 dark:group-hover:text-white transition-colors">
                    {surah.number}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-[#0f2419] dark:text-[#eaf3ee]">
                      {surah.englishName}
                    </div>
                    <div className="truncate font-urdu text-sm leading-relaxed text-emerald-800 dark:text-emerald-300">
                      {urduName}
                    </div>
                    <div className="text-[11px] text-[#556f61] tabular-nums dark:text-emerald-200/70">
                      {surah.revelationType} · {surah.numberOfAyahs} Ayahs
                    </div>
                  </div>
                </div>
                <span className="font-arabic shrink-0 text-xl text-emerald-950 dark:text-emerald-100">
                  {surah.name.replace(/^سُورَةُ\s+/, '')}
                </span>
              </button>

              {onToggleFavoriteSurah && (
                <button
                  type="button"
                  onClick={() => onToggleFavoriteSurah(surah.number)}
                  aria-label={isFav ? 'Remove from Meri Pasand' : 'Save to Meri Pasand'}
                  aria-pressed={isFav}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                    isFav
                      ? 'text-amber-600 dark:text-amber-300'
                      : 'text-[#6b8677] hover:bg-emerald-100/70 dark:text-emerald-300/60 dark:hover:bg-emerald-900/50'
                  }`}
                >
                  <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
