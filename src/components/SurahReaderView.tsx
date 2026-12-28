import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  Download,
  Minus,
  Pause,
  Play,
  Plus,
  Repeat,
  Repeat1,
  Settings,
  Share2,
  SkipBack,
  SkipForward,
  Volume2,
  X,
} from 'lucide-react';
import { getQariById } from '../data/qaris';
import {
  getWordTeacherById,
  WORD_REPEAT_OPTIONS,
  WORD_TEACHERS,
} from '../data/wordTeachers';
import {
  formatSurahDisplayName,
  formatSurahMeaning,
  toArabicIndicDigits,
} from '../services/mushafApi';
import type { QariId, SurahDetail, TarjumaMode, WordRepeatCount, WordTeacherId } from '../types';
import { tokenizeAyahWords } from '../utils/arabicRomanUrdu';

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
}: {
  position: 'tl' | 'tr' | 'bl' | 'br';
  size?: number;
  offsetClass?: string;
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
      <rect x="0" y="0" width="9" height="9" fill="#FFF9EE" />
      <path
        d="M1 23V6C1 3.24 3.24 1 6 1H23"
        fill="none"
        stroke="#181818"
        strokeWidth="1.2"
      />
      <path
        d="M4.5 23V9.5C4.5 6.74 6.74 4.5 9.5 4.5H23"
        fill="none"
        stroke="#181818"
        strokeWidth="1"
      />
      <path
        d="M8.5 19V8.5H19"
        fill="none"
        stroke="#181818"
        strokeWidth="0.9"
      />
      <rect x="1" y="1" width="5.5" height="5.5" fill="none" stroke="#181818" strokeWidth="1" />
    </svg>
  );
}

/** Graceful thin black horizontal divider with central curled flourish under (مدنی سورہ)/(مکی سورہ) */
function MushafDividerFlourish() {
  return (
    <div
      className="mx-auto my-2 flex w-full max-w-[230px] items-center justify-center"
      aria-hidden="true"
    >
      <svg viewBox="0 0 240 16" className="h-4 w-full" fill="none">
        <line x1="2" y1="8" x2="100" y2="8" stroke="#1f1f1f" strokeWidth="0.9" />
        <path
          d="M100 8C105 8 106 3 111 3C115 3 117 11 120 11C123 11 125 3 129 3C134 3 135 8 140 8"
          stroke="#1f1f1f"
          strokeWidth="1"
          strokeLinecap="round"
        />
        <circle cx="120" cy="6.5" r="1.2" fill="#1f1f1f" />
        <line x1="140" y1="8" x2="238" y2="8" stroke="#1f1f1f" strokeWidth="0.9" />
      </svg>
    </div>
  );
}

/** Double-circle Arabic-Indic ayah end number ornament (١ ٢ ٣ ٤) */
function AyahEndCircle({
  number,
  active,
  onClick,
}: {
  number: number;
  active: boolean;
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
        active
          ? 'bg-[#e5c158] text-[#111111]'
          : 'bg-transparent text-[#111111] hover:bg-[#22B15D]/15'
      }`}
      style={{
        width: isThreeDigit ? '2.15rem' : '1.9rem',
        height: isThreeDigit ? '2.15rem' : '1.9rem',
        border: active ? '1.4px solid #b58c1f' : '1.35px solid #181818',
        padding: '2px',
        fontFamily: 'var(--font-sans)',
      }}
    >
      <span
        className="flex h-full w-full items-center justify-center rounded-full font-semibold leading-none"
        style={{
          border: active ? '0.9px solid rgba(255,255,255,0.85)' : '0.85px solid #181818',
          fontSize: isThreeDigit ? '0.68rem' : '0.8rem',
        }}
      >
        {arabicDigits}
      </span>
    </button>
  );
}

function formatPlayerTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

function getShortReciterName(qariId: QariId, fallbackName: string): string {
  const map: Record<QariId, string> = {
    alafasy: 'MISHARY',
    sudais: 'SUDAIS',
    muaiqly: 'MUAIQLY',
    ghamdi: 'GHAMDI',
    basit: 'ABDUL BASIT',
    ajmi: 'AL-AJMI',
    dosari: 'AL-DOSARI',
  };
  return map[qariId] || fallbackName.split(' ')[0].toUpperCase();
}

export function SurahReaderView({
  surah,
  indoPakArabicMap,
  romanTranslitMap,
  jalandhryUrduMap,
  englishMap,
  loadingEnglish,
  tarjumaMode,
  qariId,
  textScale,
  onChangeTextScale,
  playingAyah,
  isAudioPaused,
  isPlayingFullSurah: _isPlayingFullSurah,
  audioCurrentTime,
  audioDuration,
  repeatMode,
  reciterGender,
  audioStatusNote,
  cachedAyahs,
  savingSurahProgress,
  selectedWordKey,
  selectedWordInfo,
  wordTeacherId,
  onChangeWordTeacher,
  wordRepeatCount,
  onChangeWordRepeat,
  onReplaySelectedWord,
  isBookmarked,
  onToggleBookmark,
  onBack,
  onPlayAyah,
  onTogglePause,
  onStopTilawat: _onStopTilawat,
  onSeekAudio,
  onPrevAyah,
  onNextAyah,
  onCycleRepeat,
  onSelectReciterGender,
  onSaveOffline,
  onWordClick,
  onClearSelectedWord,
  initialVerseNumber = 1,
}: SurahReaderViewProps) {
  const [activeVerse, setActiveVerse] = useState<number>(initialVerseNumber);
  const [audioDrawerOpen, setAudioDrawerOpen] = useState(false);
  const [fontDrawerOpen, setFontDrawerOpen] = useState(false);
  const [shareToast, setShareToast] = useState<string | null>(null);
  const [arabicScale, setArabicScale] = useState<number>(() => {
    try {
      const v = Number(localStorage.getItem('aqk_mushaf_ar_scale'));
      if (Number.isFinite(v) && v >= 0.75 && v <= 1.6) return v;
    } catch {
      // ignore storage errors
    }
    return 1;
  });
  const [urduScale, setUrduScale] = useState<number>(() => {
    try {
      const v = Number(localStorage.getItem('aqk_mushaf_ur_scale'));
      if (Number.isFinite(v) && v >= 0.75 && v <= 1.6) return v;
    } catch {
      // ignore storage errors
    }
    return 1;
  });

  const activeQari = useMemo(() => getQariById(qariId), [qariId]);
  const activeTeacher = useMemo(() => getWordTeacherById(wordTeacherId), [wordTeacherId]);
  const displaySurahName = useMemo(
    () => formatSurahDisplayName(surah.number, surah.englishName),
    [surah.number, surah.englishName]
  );
  const displaySurahMeaning = useMemo(
    () => formatSurahMeaning(surah.number, surah.englishNameTranslation),
    [surah.number, surah.englishNameTranslation]
  );
  const currentVerseDisplay = playingAyah ?? activeVerse;
  const revelationUrdu =
    surah.revelationType.toLowerCase() === 'medinan' ? '(مدنی سورہ)' : '(مکی سورہ)';
  const showBismillahBanner = surah.number !== 1 && surah.number !== 9;

  const cachedCount = useMemo(
    () => surah.ayahs.filter((a) => cachedAyahs[a.g]).length,
    [surah.ayahs, cachedAyahs]
  );

  // Auto-scroll smoothly to whichever ayah card is currently playing
  useEffect(() => {
    if (playingAyah === null) return;
    setActiveVerse(playingAyah);
    const cardEl = document.getElementById(`ayah-${surah.number}-${playingAyah}`);
    if (cardEl) {
      cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [playingAyah, surah.number]);

  const getAyahArabic = (ayahNumber: number, fallbackAr: string) =>
    indoPakArabicMap?.[ayahNumber] || fallbackAr;

  const getAyahRoman = (ayahNumber: number, fallbackTr: string) =>
    romanTranslitMap?.[ayahNumber] || fallbackTr;

  const getAyahUrdu = (ayahNumber: number, fallbackUr: string) =>
    jalandhryUrduMap?.[ayahNumber] || fallbackUr;

  const handleShareAyah = async () => {
    const ayahObj =
      surah.ayahs.find((a) => a.n === currentVerseDisplay) ?? surah.ayahs[0];
    if (!ayahObj) return;
    const ar = getAyahArabic(ayahObj.n, ayahObj.ar);
    const tr = getAyahRoman(ayahObj.n, ayahObj.tr);
    const ur = getAyahUrdu(ayahObj.n, ayahObj.ur);
    const shareText = `${displaySurahName} (${surah.number}:${ayahObj.n})\n\n${ar}\n\n${tr}\n\n${ur}\n\n— Al-Quran Kareem`;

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

  const adjustArabicScale = (delta: number) => {
    setArabicScale((prev) => {
      const next = Math.min(1.6, Math.max(0.75, Number((prev + delta).toFixed(2))));
      try { localStorage.setItem('aqk_mushaf_ar_scale', String(next)); } catch { /* ignore */ }
      onChangeTextScale?.(textScale);
      return next;
    });
  };

  const adjustUrduScale = (delta: number) => {
    setUrduScale((prev) => {
      const next = Math.min(1.6, Math.max(0.75, Number((prev + delta).toFixed(2))));
      try { localStorage.setItem('aqk_mushaf_ur_scale', String(next)); } catch { /* ignore */ }
      return next;
    });
  };

  const computedArabicFontSize = `${(1.95 * textScale * arabicScale).toFixed(2)}rem`;
  const computedUrduFontSize = `${(1.08 * textScale * urduScale).toFixed(2)}rem`;

  return (
    <div className="fixed inset-0 z-[45] overflow-y-auto bg-[#FFF9EE] text-[#111111]">
      {/* TOP BAR: Cream #FFF9EE, back arrow <, Surah title + meaning • Verse X of Y, bookmark outline */}
      <header className="sticky top-0 z-30 border-b border-black/[0.06] bg-[#FFF9EE]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[62px] max-w-3xl items-center justify-between gap-2 px-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Surah list"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#111111] transition-colors hover:bg-black/5 cursor-pointer"
          >
            <ChevronLeft className="h-7 w-7 stroke-[2.2]" aria-hidden="true" />
          </button>

          <div className="min-w-0 text-center">
            <h1 className="truncate text-[21px] font-bold leading-tight tracking-tight text-[#111111]">
              {displaySurahName}
            </h1>
            <p className="mt-0.5 truncate text-[12px] font-medium text-[#7A756C] tabular-nums">
              {displaySurahMeaning} • Verse {currentVerseDisplay} of {surah.numberOfAyahs}
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleBookmark}
            aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark Surah'}
            aria-pressed={isBookmarked}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#111111] transition-colors hover:bg-black/5 cursor-pointer"
          >
            <Bookmark
              className={`h-[22px] w-[22px] stroke-[1.9] ${isBookmarked ? 'fill-[#111111]' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="mx-auto max-w-3xl px-3 pt-3 pb-32 sm:px-4">
        {/* Surah Name Header Box (decorated double border + Madani/Makki + flourish + Bismillah) */}
        <section
          aria-label="Surah heading"
          className="relative bg-[#FFF9EE] p-[4px]"
          style={{ border: '1.35px solid #181818' }}
        >
          <MushafCornerOrnament position="tl" size={20} offsetClass="top-[2px] left-[2px]" />
          <MushafCornerOrnament position="tr" size={20} offsetClass="top-[2px] right-[2px]" />
          <MushafCornerOrnament position="bl" size={20} offsetClass="bottom-[2px] left-[2px]" />
          <MushafCornerOrnament position="br" size={20} offsetClass="bottom-[2px] right-[2px]" />

          <div
            className="px-4 py-4 text-center sm:px-7 sm:py-5"
            style={{ border: '0.95px solid #181818' }}
          >
            {/* Inner decorated Surah name rectangle */}
            <div
              className="relative mx-auto w-full bg-[#FFF9EE] p-[3.5px]"
              style={{ border: '1.3px solid #181818' }}
            >
              <MushafCornerOrnament position="tl" size={16} offsetClass="top-[2px] left-[2px]" />
              <MushafCornerOrnament position="tr" size={16} offsetClass="top-[2px] right-[2px]" />
              <MushafCornerOrnament position="bl" size={16} offsetClass="bottom-[2px] left-[2px]" />
              <MushafCornerOrnament position="br" size={16} offsetClass="bottom-[2px] right-[2px]" />

              <div
                className="flex min-h-[62px] items-center justify-center px-5 py-2.5 text-center"
                style={{ border: '0.9px solid #181818' }}
              >
                <div className="font-indopak text-[2rem] font-bold leading-snug text-[#111111] sm:text-[2.4rem]">
                  {surah.name}
                </div>
              </div>
            </div>

            <p className="font-urdu mt-2.5 text-center text-[13px] font-medium leading-relaxed text-[#1f1f1f]">
              {revelationUrdu}
            </p>
            <MushafDividerFlourish />

            {/* Bismillah — omitted on Surah 9 (At-Taubah) and not duplicated on Surah 1 */}
            {showBismillahBanner && (
              <p className="font-indopak mt-2 text-center text-[1.95rem] font-medium leading-[1.9] text-[#111111] sm:text-[2.3rem]">
                بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِیْمِ
              </p>
            )}
          </div>
        </section>

        {/* ONE AYAH PER WHITE CARD: 1. Arabic IndoPak (right) + circle number, 2. Green circle + bold Roman, 3. Urdu Nastaleeq (right) */}
        <section className="mt-4 space-y-3.5" aria-label="Ayah cards">
          {surah.ayahs.map((ayah) => {
            const isPlayingThis = playingAyah === ayah.n;
            const arabicText = getAyahArabic(ayah.n, ayah.ar);
            const romanText = getAyahRoman(ayah.n, ayah.tr);
            const urduText = getAyahUrdu(ayah.n, ayah.ur);
            const tokens = tokenizeAyahWords(arabicText);
            const showWordReadout =
              selectedWordInfo && selectedWordInfo.ayahNumber === ayah.n;

            return (
              <article
                key={ayah.g}
                id={`ayah-${surah.number}-${ayah.n}`}
                onClick={() => setActiveVerse(ayah.n)}
                className={`rounded-[18px] px-4 py-4 transition-all duration-300 sm:px-5 sm:py-5 cursor-pointer ${
                  isPlayingThis
                    ? 'border-2 border-[#e5c158] bg-[#FFF4D1] shadow-[0_6px_22px_rgba(229,193,88,0.34)] ring-2 ring-[#e5c158]/40'
                    : 'border border-black/[0.05] bg-white shadow-[0_2px_10px_rgba(0,0,0,0.06)]'
                }`}
              >
                {/* 1. Arabic Ayah — single ayah only, right-aligned, big black IndoPak font, double-circle Arabic-Indic number at end */}
                <div
                  dir="rtl"
                  className="font-indopak text-right text-[#111111]"
                  style={{ fontSize: computedArabicFontSize, lineHeight: 2.3 }}
                >
                  {tokens.map((tok) => {
                    const wordKey = `${surah.number}:${ayah.n}:${tok.rawIndex1}`;
                    const isSelectedWord = selectedWordKey === wordKey;

                    if (!tok.isClickable) {
                      return (
                        <span
                          key={wordKey}
                          className="mx-0.5 select-none text-[#1f1f1f]"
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
                          onWordClick(
                            surah.number,
                            ayah.n,
                            tok.rawIndex1,
                            tok.wordOrdinal1,
                            tok.raw,
                            tok.roman
                          );
                        }}
                        className={`inline rounded-md px-0.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22B15D] ${
                          isSelectedWord
                            ? 'bg-[#22B15D] text-white'
                            : 'hover:bg-[#22B15D]/15'
                        }`}
                      >
                        {tok.raw}
                      </button>
                    );
                  })}
                  <AyahEndCircle
                    number={ayah.n}
                    active={isPlayingThis}
                    onClick={() => {
                      setActiveVerse(ayah.n);
                      setAudioDrawerOpen(true);
                      onPlayAyah(ayah.n, false);
                    }}
                  />
                </div>

                {/* Inline word pronunciation chip when a word in this ayah is tapped */}
                {showWordReadout && (
                  <div className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-[#22B15D]/30 bg-[#f0fbf4] px-3 py-1.5">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onReplaySelectedWord();
                        }}
                        aria-label={`Play ${selectedWordInfo.arabic} again`}
                        title={`${activeTeacher.shortLabel} se dobara sunein (${wordRepeatCount}x)`}
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#22B15D] text-white shadow-sm hover:bg-[#1a964d] cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="font-indopak text-xl text-[#111111]">
                        {selectedWordInfo.arabic}
                      </span>
                      <span className="text-black/30" aria-hidden="true">→</span>
                      <span className="text-xs font-bold text-[#14532d]">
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
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[#111111] hover:bg-black/5 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                {/* Subtle separator between Arabic and Roman/Urdu */}
                <div
                  className={`my-3 h-px w-full ${
                    isPlayingThis ? 'bg-[#e5c158]/55' : 'bg-black/[0.06]'
                  }`}
                />

                {/* 2. Green circle number + Roman Arabic bold */}
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full text-[12px] font-bold text-white tabular-nums ${
                      isPlayingThis ? 'bg-[#b58c1f]' : 'bg-[#22B15D]'
                    }`}
                  >
                    {ayah.n}
                  </span>
                  <p className="scalable-roman min-w-0 flex-1 font-bold leading-snug text-[#111111]">
                    {romanText}
                  </p>
                </div>

                {/* 3. Urdu tarjuma (ur.jalandhry), right-aligned, Nastaleeq font */}
                <p
                  dir="rtl"
                  className="font-urdu mt-2.5 text-right text-[#1a1a1a]"
                  style={{ fontSize: computedUrduFontSize, lineHeight: 2.25 }}
                >
                  {urduText}
                </p>

                {tarjumaMode === 'english' && (
                  <p className="mt-2 border-t border-black/5 pt-2 text-xs leading-relaxed text-[#4b5563]">
                    {englishMap?.[ayah.n]
                      ? englishMap[ayah.n]
                      : loadingEnglish
                        ? 'English tarjuma load ho raha hai...'
                        : 'English tarjuma ke liye ek dafa internet on karein.'}
                  </p>
                )}
              </article>
            );
          })}
        </section>
      </div>

      {/* Share toast */}
      {shareToast && (
        <div
          role="status"
          className="fixed bottom-[108px] left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#166534] px-4 py-2 text-xs font-semibold text-white shadow-lg"
        >
          {shareToast}
        </div>
      )}

      {/* Quran Settings Drawer — Font Size + Lafz Sikhane Wala Qari */}
      {fontDrawerOpen && (
        <div className="fixed inset-x-0 bottom-[96px] z-40 mx-auto max-h-[70vh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-[#d4af37]/35 bg-white p-4 shadow-[0_-6px_28px_rgba(0,0,0,0.14)]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#111111]">Quran Settings</span>
            <button
              type="button"
              onClick={() => setFontDrawerOpen(false)}
              aria-label="Close Quran settings"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#111111] hover:bg-black/5 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 space-y-3">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#111111]">
                <span>Arabic (IndoPak)</span>
                <span className="tabular-nums text-[#166534]">{Math.round(arabicScale * 100)}%</span>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => adjustArabicScale(-0.1)}
                  className="flex h-10 flex-1 items-center justify-center gap-1 rounded-xl border border-[#22B15D]/35 bg-[#f0fbf4] text-sm font-bold text-[#166534] hover:bg-[#e1f6e9] cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                  A-
                </button>
                <button
                  type="button"
                  onClick={() => adjustArabicScale(0.1)}
                  className="flex h-10 flex-1 items-center justify-center gap-1 rounded-xl bg-[#22B15D] text-sm font-bold text-white hover:bg-[#1a964d] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  A+
                </button>
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#111111]">
                <span>Urdu (Tarjuma)</span>
                <span className="tabular-nums text-[#166534]">{Math.round(urduScale * 100)}%</span>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => adjustUrduScale(-0.1)}
                  className="flex h-10 flex-1 items-center justify-center gap-1 rounded-xl border border-[#22B15D]/35 bg-[#f0fbf4] text-sm font-bold text-[#166534] hover:bg-[#e1f6e9] cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                  A-
                </button>
                <button
                  type="button"
                  onClick={() => adjustUrduScale(0.1)}
                  className="flex h-10 flex-1 items-center justify-center gap-1 rounded-xl bg-[#22B15D] text-sm font-bold text-white hover:bg-[#1a964d] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  A+
                </button>
              </div>
            </div>

            {/* Lafz Sikhane Wala Qari (independent from full Surah Qari) */}
            <div className="border-t border-black/10 pt-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#166534]">Lafz Sikhane Wala Qari</span>
                <span className="text-[11px] font-semibold text-[#9a7617]">
                  {activeTeacher.shortLabel}
                </span>
              </div>

              <div className="space-y-1.5">
                {WORD_TEACHERS.map((t) => {
                  const selected = t.id === wordTeacherId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => onChangeWordTeacher(t.id)}
                      aria-pressed={selected}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#d4af37] bg-[#0a3626] text-white'
                          : 'border-black/10 bg-[#f9faf9] text-[#111111] hover:bg-[#f0fbf4]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-xs font-bold">
                          <span className={selected ? 'text-[#f0cf6e]' : 'text-[#166534]'}>
                            {t.shortLabel}
                          </span>
                          <span>•</span>
                          <span className="truncate">{t.name}</span>
                        </div>
                        <p
                          className={`mt-0.5 text-[11px] leading-snug ${
                            selected ? 'text-emerald-100/85' : 'text-[#4b5563]'
                          }`}
                        >
                          {t.description}
                        </p>
                      </div>
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          selected
                            ? 'border-[#f0cf6e] bg-[#d4af37] text-[#062118]'
                            : 'border-black/15 bg-white text-transparent'
                        }`}
                        aria-hidden="true"
                      >
                        <Check className="h-3.5 w-3.5 stroke-[3]" />
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Repeat count selector (1x, 2x, 3x) */}
              <div className="mt-3">
                <div className="mb-1.5 text-[11px] font-semibold text-[#111111]">
                  Mashq ke liye dohrao (Repeat)
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {WORD_REPEAT_OPTIONS.map((cnt) => {
                    const active = wordRepeatCount === cnt;
                    return (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => onChangeWordRepeat(cnt)}
                        aria-pressed={active}
                        className={`h-9 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                          active
                            ? 'border-[#d4af37] bg-[#d4af37] text-[#062118]'
                            : 'border-[#22B15D]/30 bg-[#f0fbf4] text-[#166534] hover:bg-[#e1f6e9]'
                        }`}
                      >
                        {cnt} time{cnt > 1 ? 's' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Audio Player Bar (opened by Listen circle) */}
      {audioDrawerOpen && (() => {
        const shortReciterName = getShortReciterName(qariId, activeQari.name);
        const safeDuration = Number.isFinite(audioDuration) && audioDuration > 0 ? audioDuration : 0;
        const clampedTime = safeDuration > 0 ? Math.min(audioCurrentTime, safeDuration) : 0;
        const progressPct = safeDuration > 0 ? Math.min(100, (clampedTime / safeDuration) * 100) : 0;
        const isActivelyPlaying = playingAyah !== null && !isAudioPaused;
        const isOfflineComplete = cachedCount === surah.numberOfAyahs;
        const disablePrev = currentVerseDisplay <= 1 && repeatMode !== 'surah';
        const disableNext = currentVerseDisplay >= surah.numberOfAyahs && repeatMode !== 'surah';

        return (
          <div
            role="region"
            aria-label={`${displaySurahName} audio player`}
            className="fixed inset-x-0 bottom-[96px] z-40 mx-auto w-[calc(100%-1.5rem)] max-w-md overflow-hidden rounded-[22px] bg-gradient-to-br from-[#076c47] via-[#045b3c] to-[#01472f] px-4 pb-3.5 pt-3.5 text-white shadow-[0_14px_34px_rgba(1,50,32,0.38)]"
          >
            {/* Subtle Islamic geometric watermark in top-right corner */}
            <svg
              aria-hidden="true"
              viewBox="0 0 180 180"
              className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 text-[#58be8e] opacity-[0.18]"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            >
              <circle cx="90" cy="90" r="78" />
              <circle cx="90" cy="90" r="64" />
              <circle cx="90" cy="90" r="46" />
              <rect x="42" y="42" width="96" height="96" />
              <rect x="42" y="42" width="96" height="96" transform="rotate(45 90 90)" />
              <rect x="52" y="52" width="76" height="76" transform="rotate(22.5 90 90)" />
              <rect x="52" y="52" width="76" height="76" transform="rotate(67.5 90 90)" />
              <polygon points="90,14 106,62 156,62 115,92 130,142 90,112 50,142 65,92 24,62 74,62" />
            </svg>

            {/* Close X button at top-right */}
            <button
              type="button"
              onClick={() => setAudioDrawerOpen(false)}
              aria-label="Close audio player"
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full text-white/95 transition-colors hover:bg-white/10 cursor-pointer"
            >
              <X className="h-5 w-5 stroke-[2.2]" aria-hidden="true" />
            </button>

            {/* Top Section: Circular Quran thumbnail on left + Surah Info & Progress bar on right */}
            <div className="relative z-10 flex items-start gap-3.5 pr-7">
              <img
                src="/assets/player-quran-thumb.jpg"
                alt="Al-Quran Kareem"
                className="h-[86px] w-[86px] shrink-0 rounded-full object-cover shadow-[0_6px_18px_rgba(0,0,0,0.34)]"
              />

              <div className="min-w-0 flex-1 pt-0.5">
                <h3 className="truncate text-[20px] font-bold leading-tight tracking-tight text-white">
                  {displaySurahName}
                </h3>
                <p className="mt-0.5 truncate text-[11px] font-medium uppercase tracking-[0.16em] text-[#e1f2e7]/90">
                  BY {shortReciterName}
                </p>
                <p className="mt-0.5 text-[11px] font-normal text-[#d4ebdd]/85 tabular-nums">
                  Ayah {currentVerseDisplay} of {surah.numberOfAyahs}
                </p>

                {/* Seekable lime-green progress bar */}
                <div className="mt-2">
                  <input
                    type="range"
                    min={0}
                    max={safeDuration > 0 ? safeDuration : 1}
                    step={0.1}
                    value={clampedTime}
                    disabled={safeDuration <= 0}
                    aria-label="Seek ayah audio"
                    onChange={(e) => onSeekAudio(Number(e.target.value))}
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/25 accent-white disabled:cursor-default disabled:opacity-75 [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_1px_5px_rgba(0,0,0,0.35)] [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-white [&::-moz-range-thumb]:shadow-[0_1px_5px_rgba(0,0,0,0.35)]"
                    style={{
                      background: `linear-gradient(to right, #3bd13f 0%, #9be638 ${progressPct}%, rgba(218,240,226,0.32) ${progressPct}%, rgba(218,240,226,0.32) 100%)`,
                    }}
                  />
                  <div className="mt-1 flex items-center justify-between text-[10px] font-normal text-[#d9eee0]/90 tabular-nums">
                    <span>{formatPlayerTime(clampedTime)}</span>
                    <span>{formatPlayerTime(safeDuration)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Middle Transport Row: Previous, Cream Play Circle, Next */}
            <div className="relative z-10 mt-2.5 flex items-center justify-center gap-7">
              <button
                type="button"
                onClick={() => onPrevAyah(currentVerseDisplay)}
                disabled={disablePrev}
                aria-label="Previous Ayah"
                className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-transform hover:bg-white/10 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                <SkipBack className="h-6 w-6 fill-white stroke-white" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  if (playingAyah === null) {
                    onPlayAyah(currentVerseDisplay, true);
                  } else {
                    onTogglePause();
                  }
                }}
                aria-label={isActivelyPlaying ? 'Pause recitation' : 'Play recitation'}
                className="flex h-[56px] w-[56px] items-center justify-center rounded-full bg-[#faf7ec] text-[#035135] shadow-[0_6px_16px_rgba(0,0,0,0.22)] transition-transform active:scale-95 cursor-pointer"
              >
                {isActivelyPlaying ? (
                  <Pause className="h-6 w-6 fill-[#035135] stroke-[#035135]" aria-hidden="true" />
                ) : (
                  <Play className="ml-0.5 h-6 w-6 fill-[#035135] stroke-[#035135]" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onNextAyah(currentVerseDisplay)}
                disabled={disableNext}
                aria-label="Next Ayah"
                className="flex h-10 w-10 items-center justify-center rounded-full text-white transition-transform hover:bg-white/10 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
              >
                <SkipForward className="h-6 w-6 fill-white stroke-white" aria-hidden="true" />
              </button>
            </div>

            {/* Subtle horizontal divider line */}
            <div className="relative z-10 mt-3 border-t border-white/20 pt-3">
              {/* Action Row: REPEAT | MALE QARI / FEMALE | OFFLINE */}
              <div className="flex flex-wrap items-center justify-between gap-1">
                {/* REPEAT */}
                <button
                  type="button"
                  onClick={onCycleRepeat}
                  aria-label={`Repeat mode: ${repeatMode}`}
                  className={`inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-1.5 text-[9.5px] font-medium uppercase tracking-wide transition-colors cursor-pointer ${
                    repeatMode === 'off'
                      ? 'text-white/95 hover:bg-white/10'
                      : 'bg-white/18 text-white ring-1 ring-white/40'
                  }`}
                >
                  {repeatMode === 'ayah' ? (
                    <Repeat1 className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />
                  ) : (
                    <Repeat className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />
                  )}
                  <span>
                    {repeatMode === 'off'
                      ? 'REPEAT'
                      : repeatMode === 'ayah'
                        ? 'REPEAT 1'
                        : 'REPEAT ALL'}
                  </span>
                </button>

                {/* MALE QARI / FEMALE segmented pill toggle */}
                <div
                  role="group"
                  aria-label="Reciter voice toggle"
                  className="flex h-8 shrink-0 items-center overflow-hidden rounded-full border border-white/30 bg-[#024830]/75 p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => onSelectReciterGender('male')}
                    aria-pressed={reciterGender === 'male'}
                    className={`inline-flex h-full items-center whitespace-nowrap rounded-full px-2 text-[9.5px] font-semibold uppercase tracking-wide transition-colors cursor-pointer ${
                      reciterGender === 'male'
                        ? 'bg-[#faf7ec] text-[#05583a]'
                        : 'text-white/90 hover:text-white'
                    }`}
                  >
                    MALE QARI
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectReciterGender('female')}
                    aria-pressed={reciterGender === 'female'}
                    className={`inline-flex h-full items-center whitespace-nowrap rounded-full px-2 text-[9.5px] font-semibold uppercase tracking-wide transition-colors cursor-pointer ${
                      reciterGender === 'female'
                        ? 'bg-[#faf7ec] text-[#05583a]'
                        : 'text-white/90 hover:text-white'
                    }`}
                  >
                    FEMALE
                  </button>
                </div>

                {/* OFFLINE */}
                <button
                  type="button"
                  onClick={onSaveOffline}
                  disabled={!!savingSurahProgress || isOfflineComplete}
                  aria-label={isOfflineComplete ? 'Surah saved offline' : 'Save Surah offline'}
                  className={`inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-1.5 text-[9.5px] font-medium uppercase tracking-wide transition-colors disabled:opacity-90 cursor-pointer ${
                    isOfflineComplete
                      ? 'bg-white/18 text-white ring-1 ring-white/40'
                      : 'text-white/95 hover:bg-white/10'
                  }`}
                >
                  {isOfflineComplete ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />
                      <span>SAVED</span>
                    </>
                  ) : savingSurahProgress ? (
                    <span className="tabular-nums">
                      {savingSurahProgress.done}/{savingSurahProgress.total}
                    </span>
                  ) : (
                    <>
                      <Download className="h-3.5 w-3.5 stroke-[2]" aria-hidden="true" />
                      <span>OFFLINE</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {audioStatusNote && (
              <p className="relative z-10 mt-2.5 rounded-xl bg-black/20 px-3 py-1.5 text-center text-[10.5px] leading-snug font-medium text-[#e9f7ee]">
                {audioStatusNote}
              </p>
            )}
          </div>
        );
      })()}

      {/* FIXED WHITE BOTTOM BAR: 4 vibrant green circles (Quran, Share, Settings, Listen) */}
      <nav
        aria-label="Surah reader actions"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-black/[0.06] bg-white pb-safe shadow-[0_-4px_18px_rgba(0,0,0,0.05)]"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 items-center px-3 py-2.5">
          <button
            type="button"
            onClick={onBack}
            className="flex flex-col items-center gap-1 cursor-pointer"
          >
            <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#22B15D] text-white shadow-sm transition-transform active:scale-95">
              <BookOpen className="h-6 w-6 stroke-[2]" aria-hidden="true" />
            </span>
            <span className="text-[11.5px] font-medium text-[#111111]">Quran</span>
          </button>

          <button
            type="button"
            onClick={() => void handleShareAyah()}
            className="flex flex-col items-center gap-1 cursor-pointer"
          >
            <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#22B15D] text-white shadow-sm transition-transform active:scale-95">
              <Share2 className="h-6 w-6 stroke-[2]" aria-hidden="true" />
            </span>
            <span className="text-[11.5px] font-medium text-[#111111]">Share</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAudioDrawerOpen(false);
              setFontDrawerOpen((prev) => !prev);
            }}
            className="flex flex-col items-center gap-1 cursor-pointer"
          >
            <span
              className={`flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#22B15D] text-white shadow-sm transition-transform active:scale-95 ${
                fontDrawerOpen ? 'ring-2 ring-[#22B15D]/40 ring-offset-2' : ''
              }`}
            >
              <Settings className="h-6 w-6 stroke-[2]" aria-hidden="true" />
            </span>
            <span className="text-[11.5px] font-medium text-[#111111]">Settings</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setFontDrawerOpen(false);
              setAudioDrawerOpen((prev) => !prev);
            }}
            className="flex flex-col items-center gap-1 cursor-pointer"
          >
            <span
              className={`flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#22B15D] text-white shadow-sm transition-transform active:scale-95 ${
                audioDrawerOpen || playingAyah !== null
                  ? 'ring-2 ring-[#22B15D]/40 ring-offset-2'
                  : ''
              }`}
            >
              <Volume2 className="h-6 w-6 stroke-[2]" aria-hidden="true" />
            </span>
            <span className="text-[11.5px] font-medium text-[#111111]">Listen</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
