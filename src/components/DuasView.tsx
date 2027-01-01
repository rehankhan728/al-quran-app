import { type MutableRefObject, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Download,
  HandHeart,
  Heart,
  HeartHandshake,
  Landmark,
  Loader2,
  Mic,
  Moon,
  MoonStar,
  Pause,
  Play,
  RotateCcw,
  Search,
  Settings,
  Share2,
  Sparkles,
  Square,
  Star,
  Sun,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { DUA_SECTIONS, DUAS_LIST } from '../data/duas';
import { NAMAZEIN_LIST, type NamazIconType, type NamazId, type NamazItem } from '../data/namazein';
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
import { filterNamazeinByText, findMatchingNamazByQuery } from '../utils/voiceNamazMatch';
import { NamazDetailView } from './NamazDetailView';
import { RamzanDuaOfTheDay } from './RamzanDuaOfTheDay';

interface DuasViewProps {
  qariId?: QariId;
  favoriteDuas?: string[];
  onToggleFavoriteDua?: (duaId: string) => void;
  onOpenSettings?: () => void;
  backHandlerRef?: MutableRefObject<(() => boolean) | null>;
  initialTarget?: { type: 'dua' | 'namaz'; id: string; nonce: number } | null;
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

interface CategoryCardConfig {
  section: DuaSection;
  title: string;
  subtitle: string;
  image: string;
  scrim: string;
  badgeClass: string;
  icon: 'sun' | 'moon' | 'hands' | 'ramzan' | 'qadr' | 'ziyarat';
}

const CATEGORY_CARDS: CategoryCardConfig[] = [
  {
    section: 'Roz ki Duayein',
    title: 'Roz ki Duayein',
    subtitle: 'Morning & Evening',
    image: '/duas-cards/roz.jpg',
    scrim: 'from-[#1f2920] via-[#4a4326]/90 to-transparent',
    badgeClass: 'border-[#f3d485]/60 bg-[#9b7b38]/40 text-[#fff0c2]',
    icon: 'sun',
  },
  {
    section: 'Dua-e-Kumayl',
    title: 'Dua-e-Kumayl',
    subtitle: 'For Thursday Night',
    image: '/duas-cards/kumayl.jpg',
    scrim: 'from-[#06182c] via-[#0c2745]/88 to-transparent',
    badgeClass: 'border-[#9ec2ec]/50 bg-[#173d66]/55 text-[#e4f0ff]',
    icon: 'moon',
  },
  {
    section: 'Dua-e-Tawassul',
    title: 'Dua-e-Tawassul',
    subtitle: 'Through Ahl-e-Bait',
    image: '/duas-cards/tawassul.jpg',
    scrim: 'from-[#28261e] via-[#4d422d]/88 to-transparent',
    badgeClass: 'border-[#e5c98a]/55 bg-[#705e3a]/50 text-[#faecc7]',
    icon: 'hands',
  },
  {
    section: 'Ramzan',
    title: 'Ramzan',
    subtitle: 'Blessed Month',
    image: '/duas-cards/ramzan.jpg',
    scrim: 'from-[#0a1d28] via-[#122e3d]/88 to-transparent',
    badgeClass: 'border-[#93cbd6]/50 bg-[#194554]/55 text-[#def5fa]',
    icon: 'ramzan',
  },
  {
    section: 'Shab-e-Qadr',
    title: 'Shab-e-Qadr',
    subtitle: 'Laylatul Qadr',
    image: '/duas-cards/qadr.jpg',
    scrim: 'from-[#051a3a] via-[#0b2a58]/88 to-transparent',
    badgeClass: 'border-[#8cb5ef]/50 bg-[#163f78]/55 text-[#dfecff]',
    icon: 'qadr',
  },
  {
    section: 'Ziyarat',
    title: 'Ziyarat',
    subtitle: 'Holy Places',
    image: '/duas-cards/ziyarat.jpg',
    scrim: 'from-[#1f1c16] via-[#3c2f1b]/88 to-transparent',
    badgeClass: 'border-[#dfc070]/55 bg-[#6a5223]/55 text-[#fceab8]',
    icon: 'ziyarat',
  },
];

function CategoryIcon({ icon }: { icon: CategoryCardConfig['icon'] }) {
  switch (icon) {
    case 'sun':
      return <Sun className="h-3.5 w-3.5" aria-hidden="true" />;
    case 'moon':
      return <Moon className="h-3.5 w-3.5" aria-hidden="true" />;
    case 'hands':
      return <Heart className="h-3.5 w-3.5" aria-hidden="true" />;
    case 'ramzan':
      return <MoonStar className="h-3.5 w-3.5" aria-hidden="true" />;
    case 'qadr':
      return <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />;
    case 'ziyarat':
      return <Landmark className="h-3.5 w-3.5" aria-hidden="true" />;
  }
}

function NamazRowIcon({ icon }: { icon: NamazIconType }) {
  switch (icon) {
    case 'mosque':
      return <Landmark className="h-5 w-5" aria-hidden="true" />;
    case 'pray':
      return <HandHeart className="h-5 w-5" aria-hidden="true" />;
    case 'crescent':
      return <MoonStar className="h-5 w-5" aria-hidden="true" />;
    case 'people':
      return <Users className="h-5 w-5" aria-hidden="true" />;
    case 'book':
      return <BookOpen className="h-5 w-5" aria-hidden="true" />;
    case 'heart-hand':
      return <HeartHandshake className="h-5 w-5" aria-hidden="true" />;
  }
}

function buildDuaShareHref(dua: DuaItem): string {
  const text = [
    dua.title,
    dua.titleUrdu,
    '',
    dua.arabic,
    '',
    dua.roman,
    '',
    dua.urdu,
    '',
    `${dua.section} · ${dua.reference}`,
    'Made by Rehan Ali Rush',
  ].join('\n');
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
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

function GoldCornerOrnament({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      className={`pointer-events-none absolute h-6 w-6 text-[#d2ab4e] ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path d="M2 26V8C2 4.686 4.686 2 8 2h18" stroke="currentColor" strokeWidth="1.2" opacity="0.85" />
      <path d="M6 18V10c0-2.209 1.791-4 4-4h8" stroke="currentColor" strokeWidth="0.9" opacity="0.65" />
      <path d="M4 4l4 4" stroke="currentColor" strokeWidth="1" opacity="0.7" />
      <circle cx="8.5" cy="8.5" r="1.4" fill="currentColor" opacity="0.8" />
    </svg>
  );
}

export function DuasView({
  qariId = 'alafasy',
  favoriteDuas = [],
  onToggleFavoriteDua,
  onOpenSettings,
  backHandlerRef,
  initialTarget = null,
}: DuasViewProps) {
  const [search, setSearch] = useState('');
  const [activeSection, setActiveSection] = useState<'All' | DuaSection>('All');
  const [openDuaId, setOpenDuaId] = useState<string | null>(null);
  const [openNamazId, setOpenNamazId] = useState<NamazId | null>(null);
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [voiceMessage, setVoiceMessage] = useState<{
    text: string;
    tone: 'listening' | 'success' | 'error';
  } | null>(null);
  const voiceRecRef = useRef<{ stop: () => void; abort: () => void } | null>(null);
  const voiceGotResultRef = useRef(false);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const selectedQari = useMemo(() => getQariById(qariId), [qariId]);

  const openNamaz = useMemo(
    () => (openNamazId ? NAMAZEIN_LIST.find((n) => n.id === openNamazId) ?? null : null),
    [openNamazId]
  );

  useEffect(() => {
    if (!initialTarget) return;
    setSearch('');
    if (initialTarget.type === 'namaz') {
      const exists = NAMAZEIN_LIST.some((n) => n.id === initialTarget.id);
      if (exists) {
        setOpenDuaId(null);
        setActiveSection('Namazein');
        setOpenNamazId(initialTarget.id as NamazId);
      }
    } else {
      const matched = DUAS_LIST.find((d) => d.id === initialTarget.id);
      if (matched) {
        setOpenNamazId(null);
        setActiveSection(matched.section);
        setOpenDuaId(matched.id);
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [initialTarget]);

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

  const featuredDua = useMemo(
    () => resolvedDuas.find((d) => d.id === 'dua-e-faraj') ?? resolvedDuas[0],
    [resolvedDuas]
  );

  const openDua = useMemo(
    () => (openDuaId ? resolvedDuas.find((d) => d.id === openDuaId) ?? null : null),
    [openDuaId, resolvedDuas]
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
        Boolean(audioRef.current && !audioRef.current.paused) || isWordAudioPlaying();
      if (playing) {
        stopDuaAudio();
        return true;
      }
      return false;
    });
    return () => {
      unregister();
      stopDuaAudio();
      for (const ctrl of Object.values(downloadControllersRef.current)) {
        ctrl.abort();
      }
      downloadControllersRef.current = {};
    };
  }, [stopDuaAudio]);

  useEffect(() => {
    if (!backHandlerRef) return;
    backHandlerRef.current = () => {
      if (openNamazId) {
        setOpenNamazId(null);
        return true;
      }
      if (selectedWord) {
        stopWordAudio();
        setSelectedWord(null);
        return true;
      }
      if (openDuaId) {
        setOpenDuaId(null);
        return true;
      }
      if (search.trim()) {
        setSearch('');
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
  }, [activeSection, backHandlerRef, openDuaId, openNamazId, search, selectedWord]);

  useEffect(() => {
    return () => {
      try {
        voiceRecRef.current?.abort();
      } catch {
        // ignore abort errors
      }
    };
  }, []);

  const handleVoiceSearch = async () => {
    if (isListeningVoice && voiceRecRef.current) {
      try {
        voiceRecRef.current.stop();
      } catch {
        // ignore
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
        text: 'Is browser mein mic se awaz sunna mumkin nahi hai, Dua ya Namaz ka naam likhein.',
        tone: 'error',
      });
      searchInputRef.current?.focus();
      return;
    }

    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      } catch {
        setIsListeningVoice(false);
        setVoiceMessage({
          text: 'Mic ki ijazat nahi mili. Allow kar ke dobara dabayein.',
          tone: 'error',
        });
        return;
      }
    }

    try {
      voiceGotResultRef.current = false;
      const rec = new SR();
      voiceRecRef.current = rec;
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.maxAlternatives = 5;
      rec.continuous = false;

      setIsListeningVoice(true);
      setVoiceMessage({
        text: 'Boliye... jaise "Namaz-e-Wahshat" ya "Namaz-e-Shab"',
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
          setSearch(spoken);
        }

        let matchedNamaz: NamazItem | null = null;
        for (const alt of alternatives) {
          matchedNamaz = findMatchingNamazByQuery(alt);
          if (matchedNamaz) break;
        }

        if (matchedNamaz) {
          stopDuaAudio();
          setVoiceMessage({
            text: `${matchedNamaz.name} khul rahi hai...`,
            tone: 'success',
          });
          window.setTimeout(() => {
            setOpenDuaId(null);
            setActiveSection('Namazein');
            setOpenNamazId(matchedNamaz.id);
            setVoiceMessage(null);
          }, 320);
        } else {
          setVoiceMessage({
            text: spoken ? `"${spoken}" search ho raha hai` : 'Samajh nahi aaya, dobara boliye',
            tone: spoken ? 'success' : 'error',
          });
          window.setTimeout(() => setVoiceMessage(null), 1800);
        }
      };

      rec.onerror = () => {
        setIsListeningVoice(false);
        setVoiceMessage({
          text: 'Awaz nahi sunayi di, dobara koshish karein',
          tone: 'error',
        });
      };

      rec.onend = () => {
        setIsListeningVoice(false);
        voiceRecRef.current = null;
        if (!voiceGotResultRef.current) {
          setVoiceMessage((prev) =>
            prev?.tone === 'listening' ? null : prev
          );
        }
      };

      rec.start();
    } catch {
      setIsListeningVoice(false);
      setVoiceMessage({
        text: 'Mic shuru nahi ho saka, naam likh kar search karein.',
        tone: 'error',
      });
    }
  };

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

  const filteredNamazein = useMemo(() => {
    if (activeSection === 'Namazein') {
      return filterNamazeinByText(search);
    }
    if (activeSection === 'Mushkil ke liye' && !search.trim()) {
      return NAMAZEIN_LIST.filter((n) =>
        ['namaz-e-hajat', 'namaz-e-istighasa', 'namaz-e-ghufaila'].includes(n.id)
      );
    }
    if (search.trim()) {
      return filterNamazeinByText(search);
    }
    return [];
  }, [activeSection, search]);

  const filteredDuas = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (activeSection === 'Namazein') return [];
    return resolvedDuas.filter((d) => {
      let secMatch = false;
      if (activeSection === 'All') {
        secMatch = true;
      } else if (activeSection === 'Jummay ki Duayein') {
        secMatch = d.section === 'Dua-e-Kumayl' || d.section === 'Ziyarat';
      } else if (activeSection === 'Mushkil ke liye') {
        secMatch =
          d.id === 'dua-e-faraj' ||
          d.section === 'Dua-e-Tawassul' ||
          d.section === 'Dua-e-Kumayl';
      } else {
        secMatch = d.section === activeSection;
      }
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
          message: 'Real human audio abhi available nahi — text padhein',
          action: 'download',
        },
      }));
      return;
    }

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

      const verified = await isAudioCached(url, DUA_AUDIO_CACHE);
      if (verified) {
        setCachedDuas((prev) => ({ ...prev, [url]: true }));
      } else {
        throw new Error('Verification failed');
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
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

  const handleSelectSection = (sec: 'All' | DuaSection) => {
    setOpenDuaId(null);
    setOpenNamazId(null);
    setActiveSection(sec);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const renderNamazRowCard = (namaz: NamazItem) => (
    <button
      key={namaz.id}
      type="button"
      onClick={() => {
        stopDuaAudio();
        setOpenNamazId(namaz.id);
        window.scrollTo({ top: 0, behavior: 'auto' });
      }}
      className="group relative flex w-full items-center gap-3.5 rounded-2xl border border-[#d4af37]/50 bg-gradient-to-r from-[#0b3526] via-[#07291d] to-[#052016] px-3.5 py-3 text-left shadow-[0_4px_14px_rgba(0,0,0,0.3)] transition-all hover:border-[#f4d46c] active:scale-[0.99] cursor-pointer"
    >
      {namaz.isNew && (
        <span className="absolute -top-2 right-3 rounded-md border border-[#fff0b3] bg-gradient-to-b from-[#f6d978] to-[#c49422] px-1.5 py-0.5 text-[9.5px] font-extrabold leading-none tracking-wide text-[#052419] shadow-sm">
          NEW
        </span>
      )}
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#d4af37]/70 bg-[#052016] text-[#f4d46c] shadow-[inset_0_0_10px_rgba(244,212,108,0.18)]">
        <NamazRowIcon icon={namaz.icon} />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="font-serif text-[16.5px] font-bold leading-tight text-[#fae39c]">
          {namaz.name}
        </h3>
        <p className="mt-0.5 truncate text-[12px] font-medium text-[#d6e8de]">
          {namaz.shortDesc}
        </p>
      </div>
      <ChevronRight
        className="h-5 w-5 shrink-0 text-[#f4d46c] transition-transform group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </button>
  );

  const isLanding = activeSection === 'All' && !search.trim() && !openDuaId && !openNamazId;

  const renderAudioExtras = (dua: DuaItem) => {
    const isThisPlaying = playingDuaId === dua.id;
    const url = dua.audioUrl || '';
    const isCached = Boolean(url && cachedDuas[url]);
    const dlState = url ? downloadingMap[url] : undefined;
    const isDownloading = Boolean(dlState);
    const cardErr = cardErrors[dua.id];
    const displayTime = isSeeking ? seekPreviewTime : currentTime;
    const remaining = duration > 0 ? Math.max(0, duration - displayTime) : 0;
    const progressPct = duration > 0 ? Math.min(100, (displayTime / duration) * 100) : 0;

    return (
      <>
        {isDownloading && dlState && (
          <div className="mt-3 space-y-1.5 rounded-xl border border-[var(--dt-border)] bg-[var(--dt-card-alt)] px-3.5 py-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--dt-accent-bright)]">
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
                className="text-[11px] font-semibold underline cursor-pointer"
              >
                Cancel
              </button>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--dt-card-elevated)]">
              <div
                className="h-full rounded-full bg-[var(--dt-accent)] transition-all duration-150"
                style={{ width: `${dlState.percent}%` }}
              />
            </div>
          </div>
        )}

        {isThisPlaying && (
          <div className="mt-3 space-y-1.5">
            <div className="relative flex h-5 w-full items-center">
              <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--dt-card-elevated)]">
                <div
                  className="h-full rounded-full bg-[var(--dt-accent)] transition-[width] duration-75"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              {duration > 0 && (
                <div
                  className="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#d4af37] shadow-sm"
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
            <div className="flex items-center justify-between text-[11px] font-medium tabular-nums text-[#4b6657]">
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

        {cardErr && (
          <div
            role="alert"
            className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
          >
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{cardErr.message}</span>
            </div>
            {dua.audioUrl && (
              <button
                type="button"
                onClick={() =>
                  cardErr.action === 'download'
                    ? void handleDownload(dua)
                    : void handlePlay(dua)
                }
                className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-red-700 px-2.5 text-xs font-semibold text-white hover:bg-red-800 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Dobara Try
              </button>
            )}
          </div>
        )}
      </>
    );
  };

  const renderPrimaryControls = (dua: DuaItem) => {
    const isThisPlaying = playingDuaId === dua.id;
    const url = dua.audioUrl || '';
    const isCached = Boolean(url && cachedDuas[url]);
    const dlState = url ? downloadingMap[url] : undefined;
    const isDownloading = Boolean(dlState);
    const isFav = favoriteDuas.includes(dua.id);

    return (
      <div className="mt-3.5 space-y-2.5">
        {/* Row 1: Play / Pause / Stop */}
        {dua.audioUrl ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handlePlay(dua)}
              className="inline-flex h-10 flex-[1.45] items-center justify-center gap-2 rounded-xl bg-[var(--dt-accent)] px-4 text-sm font-semibold text-[var(--dt-text-on-accent)] shadow-[0_3px_10px_rgba(0,0,0,0.28)] active:scale-[0.99] cursor-pointer"
            >
              {isThisPlaying && isBuffering && !isPaused ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              )}
              <span>{isThisPlaying && isPaused ? 'Resume' : 'Play'}</span>
            </button>
            <button
              type="button"
              onClick={handlePause}
              disabled={!isThisPlaying || isPaused}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--dt-border)] bg-[var(--dt-card-alt)] px-3 text-sm font-semibold text-[var(--dt-text)] shadow-[0_1px_3px_rgba(0,0,0,0.1)] transition-colors hover:bg-[var(--dt-card-elevated)] disabled:opacity-50 cursor-pointer"
            >
              <Pause className="h-3.5 w-3.5 text-[var(--dt-accent-bright)]" aria-hidden="true" />
              <span>Pause</span>
            </button>
            <button
              type="button"
              onClick={handleStop}
              disabled={!isThisPlaying}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-[var(--dt-border)] bg-[var(--dt-card-alt)] px-3 text-sm font-semibold text-[var(--dt-text)] shadow-[0_1px_3px_rgba(0,0,0,0.1)] transition-colors hover:bg-[var(--dt-card-elevated)] disabled:opacity-50 cursor-pointer"
            >
              <Square className="h-3.5 w-3.5 text-[var(--dt-accent-bright)]" aria-hidden="true" />
              <span>Stop</span>
            </button>
          </div>
        ) : (
          <div className="rounded-xl border border-[var(--dt-accent-border)] bg-[var(--dt-card-alt)] px-3.5 py-2 text-center text-xs font-medium text-[var(--dt-text-muted)]">
            Real human audio available nahi — abhi text padhein
          </div>
        )}

        {/* Row 2: Download / Heart / Share */}
        <div className="flex items-center justify-center gap-2.5">
          {dua.audioUrl && (
            <button
              type="button"
              onClick={() => (isCached ? undefined : void handleDownload(dua))}
              aria-label={
                isCached
                  ? 'Saved offline'
                  : isDownloading
                    ? `Downloading ${dlState?.percent ?? 0}% — tap to cancel`
                    : 'Download audio offline'
              }
              className={`inline-flex h-9 min-w-[122px] flex-1 max-w-[170px] items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold shadow-[0_1px_3px_rgba(0,0,0,0.1)] cursor-pointer transition-colors ${
                isCached
                  ? 'border-[var(--dt-accent-border)] bg-[var(--dt-accent-soft)] text-[var(--dt-accent-bright)]'
                  : isDownloading
                    ? 'border-[var(--dt-accent-bright)] bg-[var(--dt-accent-soft)] text-[var(--dt-accent-bright)]'
                    : 'border-[var(--dt-border)] bg-[var(--dt-card-alt)] text-[var(--dt-text)] hover:bg-[var(--dt-card-elevated)]'
              }`}
            >
              {isCached ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Saved offline</span>
                </>
              ) : isDownloading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  <span>{dlState?.percent ?? 0}%</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5 text-[var(--dt-accent-bright)]" aria-hidden="true" />
                  <span>Download</span>
                </>
              )}
            </button>
          )}

          {onToggleFavoriteDua && (
            <button
              type="button"
              onClick={() => onToggleFavoriteDua(dua.id)}
              aria-label={isFav ? 'Remove from Meri Pasand' : 'Save to Meri Pasand'}
              aria-pressed={isFav}
              className={`inline-flex h-9 w-11 shrink-0 items-center justify-center rounded-xl border shadow-[0_1px_3px_rgba(0,0,0,0.1)] transition-colors cursor-pointer ${
                isFav
                  ? 'border-rose-400/60 bg-rose-950/50 text-rose-300'
                  : 'border-[var(--dt-border)] bg-[var(--dt-card-alt)] text-[var(--dt-text)] hover:bg-[var(--dt-card-elevated)]'
              }`}
            >
              <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>
          )}

          <a
            href={buildDuaShareHref(dua)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Share ${dua.title} on WhatsApp`}
            className="inline-flex h-9 min-w-[106px] flex-1 max-w-[155px] items-center justify-center gap-1.5 rounded-xl border border-[var(--dt-border)] bg-[var(--dt-card-alt)] px-3 text-xs font-semibold text-[var(--dt-text)] shadow-[0_1px_3px_rgba(0,0,0,0.1)] transition-colors hover:bg-[var(--dt-card-elevated)]"
          >
            <Share2 className="h-3.5 w-3.5 text-[var(--dt-accent-bright)]" aria-hidden="true" />
            <span>Share</span>
          </a>
        </div>
      </div>
    );
  };

  const renderFullDuaCard = (dua: DuaItem, expanded: boolean) => {
    const isThisPlaying = playingDuaId === dua.id;
    const isCached = Boolean(dua.audioUrl && cachedDuas[dua.audioUrl]);
    const wordHere = selectedWord?.duaId === dua.id ? selectedWord : null;

    return (
      <article
        key={dua.id}
        className={`relative rounded-2xl border-[1.5px] p-4 sm:p-5 shadow-[0_6px_18px_rgba(0,0,0,0.22)] transition-colors ${
          isThisPlaying
            ? 'border-[var(--dt-accent-bright)] bg-[var(--dt-card-elevated)]'
            : 'border-[var(--dt-accent-border)] bg-[var(--dt-card)]'
        }`}
      >
        <GoldCornerOrnament className="left-1 top-1" />
        <GoldCornerOrnament className="right-1 top-1 -scale-x-100" />
        <GoldCornerOrnament className="bottom-1 left-1 -scale-y-100" />
        <GoldCornerOrnament className="bottom-1 right-1 -scale-x-100 -scale-y-100" />

        <div className="relative z-10">
          <button
            type="button"
            onClick={() => (expanded ? undefined : setOpenDuaId(dua.id))}
            className={`w-full text-left ${expanded ? 'cursor-default' : 'cursor-pointer'}`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-serif text-lg sm:text-xl font-bold leading-snug text-[var(--dt-text-strong)]">
                {dua.title}
              </h2>
              {dua.nightLabel && (
                <span className="rounded-full bg-[var(--dt-accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--dt-accent-bright)]">
                  {dua.nightLabel}
                </span>
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-[family-name:var(--font-urdu)] text-[17px] leading-[1.6] text-[var(--dt-accent-bright)]">
                {dua.titleUrdu}
              </span>
              <span className="text-[11px] text-[var(--dt-text-muted)]">
                · {dua.section} · {dua.reference}
              </span>
              {isCached && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--dt-accent-bright)]">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  Saved offline
                </span>
              )}
            </div>
          </button>

          {renderPrimaryControls(dua)}
          {renderAudioExtras(dua)}

          {/* Clickable Arabic Words */}
          <div
            dir="rtl"
            className="font-arabic scalable-arabic mt-4 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2 rounded-xl border border-[var(--dt-border)] bg-[var(--dt-card-alt)] px-3 py-3 text-[var(--dt-text-strong)]"
          >
            {dua.words.map((w, idx) => {
              const isWordActive = wordHere?.index === idx;
              return (
                <button
                  key={`${dua.id}-${idx}`}
                  type="button"
                  onClick={() => handleWordClick(dua, idx, w.ar, w.roman)}
                  className={`rounded-xl px-1.5 py-0.5 transition-colors cursor-pointer ${
                    isWordActive
                      ? 'bg-[#0a5a3f] text-white shadow-sm'
                      : 'hover:bg-[#e8d59e]/55'
                  }`}
                >
                  {w.ar}
                </button>
              );
            })}
          </div>

          {wordHere && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#0a5a3f]/10 px-3.5 py-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <Volume2 className="h-4 w-4 text-[#0a5a3f] shrink-0" aria-hidden="true" />
                <span className="font-[family-name:var(--font-arabic)] text-xl leading-normal text-[#0b2a1e]">
                  {wordHere.arabic}
                </span>
                <span className="text-[#0a5a3f]/50">→</span>
                <span className="text-sm font-bold text-[#0a4b34]">{wordHere.roman}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedWord(null)}
                aria-label="Clear selected word"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-[#0a4b34] hover:bg-[#0a5a3f]/15 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Roman Urdu */}
          <p className="scalable-roman mt-4 whitespace-pre-line font-medium text-[#0c4a35]">
            {dua.roman}
          </p>

          {/* Urdu Tarjuma */}
          <p className="font-urdu scalable-urdu mt-3 whitespace-pre-line text-[#1f362a]">
            {dua.urdu}
          </p>
        </div>
      </article>
    );
  };

  if (openNamaz) {
    return (
      <NamazDetailView
        namaz={openNamaz}
        onBack={() => setOpenNamazId(null)}
      />
    );
  }

  return (
    <div className="min-h-screen islamic-cream-pattern pb-24 text-[var(--dt-text)] transition-colors">
      {/* TOP THEME-AWARE ISLAMIC ARCH MEHRAB HERO */}
      <section className="relative overflow-hidden dt-hero-surface pb-10">
        {/* Decorative background geometry, stars, crescent & mosque silhouette */}
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 420 260"
          preserveAspectRatio="xMidYMin slice"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="mehrabGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f5d97c" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#c99e36" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#f0cf6a" stopOpacity="0.9" />
            </linearGradient>
            <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f8df86" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#f8df86" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="mosqueFill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#083525" />
              <stop offset="100%" stopColor="#021811" />
            </linearGradient>
          </defs>

          {/* Subtle mosque dome silhouette on the right */}
          <g fill="url(#mosqueFill)" opacity="0.95">
            <rect x="200" y="198" width="225" height="65" />
            {/* Left thin minaret */}
            <rect x="228" y="138" width="8" height="62" />
            <polygon points="227,138 232,120 237,138" />
            {/* Secondary dome */}
            <path d="M244 198 C244 168 278 168 278 198 Z" />
            <rect x="260" y="159" width="2" height="11" fill="#d4af37" opacity="0.75" />
            {/* Tall left-center minaret */}
            <rect x="284" y="114" width="10" height="86" />
            <polygon points="282,114 289,93 296,114" />
            {/* Main central dome */}
            <path d="M300 198 C300 146 356 146 356 198 Z" />
            <rect x="327" y="133" width="2.2" height="16" fill="#d4af37" opacity="0.85" />
            {/* Tiny golden dome crescent */}
            <circle cx="328.1" cy="131" r="2.8" fill="#f3d26c" />
            {/* Right minaret */}
            <rect x="364" y="122" width="10" height="78" />
            <polygon points="362,122 369,102 376,122" />
            {/* Far right dome */}
            <path d="M380 198 C380 172 414 172 414 198 Z" />
            {/* Tiny lit arches/windows */}
            <g fill="#f0c95e" opacity="0.55">
              <circle cx="232" cy="150" r="1.4" />
              <circle cx="289" cy="126" r="1.6" />
              <circle cx="369" cy="134" r="1.6" />
              <rect x="315" y="180" width="4" height="7" rx="2" />
              <rect x="326" y="179" width="4" height="8" rx="2" />
              <rect x="337" y="180" width="4" height="7" rx="2" />
              <rect x="259" y="183" width="3" height="6" rx="1.5" />
              <rect x="395" y="183" width="3" height="6" rx="1.5" />
            </g>
          </g>

          {/* Twinkling stars */}
          <g fill="#f5df8c">
            <circle cx="195" cy="52" r="1.1" opacity="0.7" />
            <circle cx="255" cy="34" r="1.3" opacity="0.8" />
            <circle cx="240" cy="88" r="0.9" opacity="0.6" />
            <circle cx="352" cy="58" r="1.2" opacity="0.75" />
            <circle cx="378" cy="88" r="1.0" opacity="0.6" />
            <circle cx="272" cy="112" r="1.0" opacity="0.55" />
            <circle cx="400" cy="136" r="1.1" opacity="0.7" />
            <circle cx="18" cy="70" r="1.1" opacity="0.55" />
          </g>

          {/* Glowing Gold Crescent Moon above right mosque dome */}
          <circle cx="318" cy="96" r="34" fill="url(#moonGlow)" />
          <path
            d="M322 72 A15 15 0 1 0 336 96 A12 12 0 1 1 322 72 Z"
            fill="#f4d46c"
            opacity="0.92"
          />
          <polygon
            points="324,80 325.4,83.6 329,84 326.2,86.4 327,90 324,88 321,90 321.8,86.4 319,84 322.6,83.6"
            fill="#fff0b3"
            transform="scale(0.85) translate(58, 13)"
          />

          {/* Subtle golden Islamic corner filigree left & right */}
          <g stroke="#d9b54f" fill="none" strokeWidth="1" opacity="0.55">
            <path d="M0 160 Q32 140 24 98 Q48 110 68 88" />
            <circle cx="18" cy="118" r="2" fill="#d9b54f" />
            <path d="M420 120 Q382 106 392 64 Q366 76 346 52" />
          </g>

          {/* Grand gold pointed Islamic mehrab arch line */}
          <path
            d="M-8 100 C48 64 136 42 210 2 C284 42 372 64 428 100"
            fill="none"
            stroke="url(#mehrabGold)"
            strokeWidth="1.8"
          />
          <path
            d="M-8 108 C52 72 138 50 210 10 C282 50 368 72 428 108"
            fill="none"
            stroke="#c99e36"
            strokeWidth="0.7"
            opacity="0.45"
          />

          {/* Top tiny crescent ornament at peak */}
          <path
            d="M286 35 A5 5 0 1 0 291 43 A4 4 0 1 1 286 35 Z"
            fill="#f4d46c"
            opacity="0.9"
          />
        </svg>

        {/* Hero Foreground Content */}
        <div className="relative z-10 mx-auto max-w-2xl px-4 pt-3.5 sm:px-6">
          {/* Top Brand + Settings Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img
                src="/favicon.png"
                alt=""
                className="h-8 w-8 rounded-lg object-cover ring-1 ring-[#d4af37]/75 shadow-sm"
                referrerPolicy="no-referrer"
              />
              <span className="font-serif text-[20px] font-bold tracking-tight text-[#f6e3aa] drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]">
                Al-Quran Kareem
              </span>
            </div>

            {onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                aria-label="Open Settings"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d4af37]/75 bg-[#083a29]/85 text-[#f4d474] shadow-[0_2px_8px_rgba(0,0,0,0.28)] transition-colors hover:bg-[#11503a] cursor-pointer"
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Subtle gold underline below logo */}
          <div className="mt-1.5 ml-10 h-[1.5px] w-28 bg-gradient-to-r from-[#d4af37]/80 via-[#f6de86]/60 to-transparent" />

          {/* Big Title + Gold Urdu + Ornament + Description */}
          <div className="mt-4 pb-1">
            <h1 className="font-serif text-[32px] font-bold leading-[1.1] tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)] sm:text-[38px]">
              Duas &amp; Aamaal
            </h1>
            <p
              dir="rtl"
              className="font-[family-name:var(--font-urdu)] mt-0.5 text-left text-[25px] leading-[1.6] text-[#ecc966] drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)]"
            >
              دعائیں اور اعمال
            </p>

            {/* Small gold ornamental divider */}
            <div className="my-2 flex items-center gap-2">
              <span className="h-[1px] w-14 bg-gradient-to-r from-transparent to-[#d4af37]/90" />
              <span className="h-1.5 w-1.5 rotate-45 bg-[#f2d06b]" />
              <span className="h-[1px] w-14 bg-gradient-to-l from-transparent to-[#d4af37]/90" />
            </div>

            <p className="max-w-[300px] text-[12.5px] font-medium leading-snug text-white/90 drop-shadow-[0_1px_4px_rgba(0,0,0,0.35)]">
              Roz ki Duayein, Dua-e-Faraj, Kumayl, Tawassul, Ramzan &amp; Shab-e-Qadr
            </p>
          </div>
        </div>
      </section>

      {/* Main Cream Content Overlapping the Hero Bottom Seam */}
      <div className="relative z-20 mx-auto -mt-7 max-w-2xl px-4 sm:px-6">
        {/* Rounded Search Bar with Mic Voice Search */}
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#d4af37]"
            aria-hidden="true"
          />
          <input
            ref={searchInputRef}
            type="search"
            value={search}
            onChange={(e) => {
              setOpenDuaId(null);
              setSearch(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && search.trim()) {
                const match = findMatchingNamazByQuery(search.trim());
                if (match) {
                  stopDuaAudio();
                  setOpenNamazId(match.id);
                }
              }
            }}
            placeholder="Dua ya Namaz dhundo..."
            aria-label="Dua ya Namaz dhundo"
            className="h-12 w-full rounded-2xl border border-[#d4af37]/55 bg-[var(--dt-input-bg)] pl-11 pr-20 text-[13.5px] font-medium text-[var(--dt-text-strong)] shadow-[0_6px_18px_rgba(0,0,0,0.22)] placeholder:text-[var(--dt-text-muted)]/80 focus:border-[var(--dt-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--dt-accent-soft)]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
              className="absolute right-12 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--dt-card-elevated)] text-[var(--dt-text-muted)] hover:bg-[var(--dt-accent-soft)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleVoiceSearch()}
            aria-label={isListeningVoice ? 'Mic band karein' : 'Bol kar dua ya namaz dhundein'}
            className={`absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-xl border transition-colors cursor-pointer ${
              isListeningVoice
                ? 'border-red-300 bg-red-600 text-white mic-listening-anim'
                : 'border-[#d4af37]/55 bg-[#083022] text-[#f4d46c] hover:bg-[#114231]'
            }`}
          >
            <Mic className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {voiceMessage && (
          <div
            role="status"
            className={`mt-2 rounded-xl border px-3 py-1.5 text-center text-xs font-semibold ${
              voiceMessage.tone === 'error'
                ? 'border-red-400/50 bg-red-950/60 text-red-200'
                : voiceMessage.tone === 'listening'
                  ? 'border-[#f4d46c]/70 bg-[#173f2c] text-[#ffe699]'
                  : 'border-[#d4af37]/50 bg-[#0b3526] text-[#fae39c]'
            }`}
          >
            {voiceMessage.text}
          </div>
        )}

        {/* Horizontal Scrollable Category Pills (exact 1-line row) */}
        <div className="mt-3.5 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {DUA_SECTIONS.map((sec) => {
            const active = activeSection === sec && !openDuaId;
            return (
              <button
                key={sec}
                type="button"
                onClick={() => handleSelectSection(sec)}
                className={`h-9 shrink-0 rounded-xl px-4 text-[12.5px] font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? 'border border-[var(--dt-accent-bright)] bg-[var(--dt-accent)] text-[var(--dt-text-on-accent)] shadow-[0_3px_10px_rgba(0,0,0,0.28)]'
                    : 'border border-[var(--dt-border)] bg-[var(--dt-card)] text-[var(--dt-text)] shadow-[0_1px_3px_rgba(0,0,0,0.1)] hover:bg-[var(--dt-card-elevated)]'
                }`}
              >
                {sec}
              </button>
            );
          })}
        </div>

        {audioNote && (
          <div className="mt-3 rounded-xl border border-[var(--dt-border)] bg-[var(--dt-card-alt)] px-3.5 py-2 text-xs font-medium text-[var(--dt-accent-bright)]">
            {audioNote}
          </div>
        )}

        {/* LANDING VIEW: Featured Dua Card + 2x3 Scenic Photo Category Grid */}
        {isLanding && featuredDua && (
          <div className="mt-4 space-y-4">
            {/* BIG FEATURED DUA CARD */}
            <section className="relative rounded-2xl border-[1.5px] border-[var(--dt-border)] bg-[var(--dt-card)] px-4 pt-4 pb-4 text-[var(--dt-text)] shadow-[0_8px_24px_rgba(0,0,0,0.24)] sm:px-5">
              {/* Top centered diamond filigree on card border */}
              <div
                className="pointer-events-none absolute -top-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-[var(--dt-card)] px-2"
                aria-hidden="true"
              >
                <span className="h-[1px] w-4 bg-[var(--dt-accent)]" />
                <span className="h-2.5 w-2.5 rotate-45 border border-[var(--dt-accent)] bg-[var(--dt-accent-bright)]" />
                <span className="h-[1px] w-4 bg-[var(--dt-accent)]" />
              </div>

              <GoldCornerOrnament className="left-1.5 top-1.5" />
              <GoldCornerOrnament className="right-1.5 top-1.5 -scale-x-100" />
              <GoldCornerOrnament className="bottom-1.5 left-1.5 -scale-y-100" />
              <GoldCornerOrnament className="bottom-1.5 right-1.5 -scale-x-100 -scale-y-100" />

              {/* Tappable Header + Arabic Box opens full Dua */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  setOpenDuaId(featuredDua.id);
                  window.scrollTo({ top: 0, behavior: 'auto' });
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setOpenDuaId(featuredDua.id);
                    window.scrollTo({ top: 0, behavior: 'auto' });
                  }
                }}
                className="relative z-10 cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dt-accent)] rounded-xl"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--dt-accent-soft)] px-3 py-0.5 text-[11px] font-bold text-[var(--dt-accent-bright)]">
                  Featured Dua
                  <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                </span>

                <h2 className="mt-2 font-serif text-[23px] font-bold leading-[1.15] text-[var(--dt-text-strong)] sm:text-[26px]">
                  Dua-e-Imam-e-Zamana (Dua-e-Faraj)
                </h2>

                <p
                  dir="rtl"
                  className="font-[family-name:var(--font-urdu)] mt-0.5 text-left text-[19px] leading-[1.55] text-[var(--dt-accent-bright)]"
                >
                  دعائے امام زمانہ (دعائے فرج)
                </p>

                <p className="text-[11.5px] font-medium text-[var(--dt-text-muted)]">
                  Roz ki Duayein · Mafatih al-Jinan
                </p>

                {/* Inner themed bordered box with big Arabic */}
                <div className="relative mt-3 rounded-xl border border-[var(--dt-accent-border)] bg-[var(--dt-card-alt)] px-4 py-4 text-center shadow-inner">
                  <div
                    className="pointer-events-none absolute -top-1 left-1/2 flex -translate-x-1/2 items-center gap-1 bg-[var(--dt-card-alt)] px-1.5"
                    aria-hidden="true"
                  >
                    <span className="h-1.5 w-1.5 rotate-45 bg-[var(--dt-accent)]" />
                  </div>
                  <p
                    dir="rtl"
                    className="font-[family-name:var(--font-arabic)] text-[26px] leading-[1.85] text-[var(--dt-text-strong)] sm:text-[30px]"
                  >
                    اَللّٰهُمَّ كُنْ لِّوَلِيِّكَ الْحُجَّةِ
                    <br />
                    بْنِ الْحَسَنِ
                  </p>
                  <div
                    className="pointer-events-none absolute -bottom-1 left-1/2 flex -translate-x-1/2 items-center gap-1 bg-[var(--dt-card-alt)] px-1.5"
                    aria-hidden="true"
                  >
                    <span className="h-1.5 w-1.5 rotate-45 bg-[var(--dt-accent)]" />
                  </div>
                </div>
              </div>

              <div className="relative z-10">
                {renderPrimaryControls(featuredDua)}
                {renderAudioExtras(featuredDua)}
              </div>
            </section>

            {/* 6 SCENIC PHOTO CATEGORY CARDS (2×3 Grid) */}
            <section className="grid grid-cols-2 gap-3" aria-label="Dua Categories">
              {CATEGORY_CARDS.map((card) => (
                <button
                  key={card.section}
                  type="button"
                  onClick={() => handleSelectSection(card.section)}
                  className="group relative h-[96px] overflow-hidden rounded-xl border border-[#c9a84c]/35 bg-[#12261e] text-left shadow-[0_5px_14px_rgba(4,32,22,0.16)] transition-transform active:scale-[0.98] cursor-pointer sm:h-[112px]"
                >
                  {/* Cropped scenic background image */}
                  <img
                    src={card.image}
                    alt=""
                    className="absolute right-0 top-0 h-full w-[78%] object-cover object-right transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                  {/* Smooth gradient scrim so left HTML text matches screenshot cleanly */}
                  <div
                    className={`absolute inset-0 bg-gradient-to-r ${card.scrim}`}
                    aria-hidden="true"
                  />
                  {/* Extra soft bottom vignette for subtitle legibility */}
                  <div
                    className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
                    aria-hidden="true"
                  />

                  <div className="relative z-10 flex h-full flex-col justify-between p-2.5 sm:p-3 white-keep-dark">
                    <span
                      className={`inline-flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-[2px] ${card.badgeClass}`}
                    >
                      <CategoryIcon icon={card.icon} />
                    </span>

                    <div className="min-w-0">
                      <h3 className="font-serif text-[15px] font-bold leading-tight text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)] sm:text-[17px]">
                        {card.title}
                      </h3>
                      <div className="mt-0.5 flex items-center gap-1 text-[10.5px] font-medium text-white/90 drop-shadow-[0_1px_3px_rgba(0,0,0,0.7)] sm:text-xs">
                        <span className="truncate">{card.subtitle}</span>
                        <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border border-white/60 bg-black/20">
                          <ChevronRight className="h-2.5 w-2.5" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </section>
          </div>
        )}

        {/* FULL DUA DETAIL VIEW (when tapping Featured card or any Dua title) */}
        {openDua && (
          <div className="mt-4 space-y-3.5">
            <button
              type="button"
              onClick={() => setOpenDuaId(null)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--dt-border)] bg-[var(--dt-card)] px-3 py-1.5 text-xs font-bold text-[var(--dt-accent-bright)] shadow-sm hover:bg-[var(--dt-card-elevated)] cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Wapas</span>
            </button>
            {renderFullDuaCard(openDua, true)}
          </div>
        )}

        {/* FILTERED CATEGORY / NAMAZEIN / SEARCH LIST VIEW */}
        {!isLanding && !openDua && (
          <div className="mt-4 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setActiveSection('All');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--dt-border)] bg-[var(--dt-card)] px-3 py-1.5 text-xs font-bold text-[var(--dt-accent-bright)] shadow-sm hover:bg-[var(--dt-card-elevated)] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>All Duas</span>
              </button>
              <span className="text-xs font-semibold text-[var(--dt-text-muted)]">
                {activeSection === 'Namazein'
                  ? `Namazein (${filteredNamazein.length})`
                  : search.trim()
                    ? `Search results (${filteredNamazein.length + filteredDuas.length})`
                    : `${activeSection} (${filteredDuas.length})`}
              </span>
            </div>

            {activeSection === 'Namazein' ? (
              filteredNamazein.length === 0 ? (
                <div className="rounded-2xl border border-[#d4af37]/40 bg-[#082e21] p-8 text-center text-sm font-medium text-[#d6e8de]">
                  Koi namaz nahi mili. Doosra lafz search karein.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredNamazein.map((namaz) => renderNamazRowCard(namaz))}
                </div>
              )
            ) : (
              <>
                {filteredNamazein.length > 0 && (
                  <div className="space-y-2.5">
                    {activeSection === 'Mushkil ke liye' && (
                      <h2 className="font-serif text-base font-bold text-[#fae39c]">
                        Namazein
                      </h2>
                    )}
                    {filteredNamazein.map((namaz) => renderNamazRowCard(namaz))}
                  </div>
                )}

                {activeSection === 'Ramzan' && <RamzanDuaOfTheDay />}

                {filteredDuas.length === 0 && filteredNamazein.length === 0 ? (
                  <div className="rounded-2xl border border-[var(--dt-border)] bg-[var(--dt-card)] p-8 text-center text-sm font-medium text-[var(--dt-text-muted)] shadow-sm">
                    Koi dua ya namaz nahi mili. Doosra lafz search karein.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredDuas.map((dua) => renderFullDuaCard(dua, false))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
