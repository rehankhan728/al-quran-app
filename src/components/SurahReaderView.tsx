import { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  Download,
  Minus,
  Pause,
  Play,
  Plus,
  Settings,
  Share2,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { getQariById } from '../data/qaris';
import {
  formatSurahDisplayName,
  formatSurahMeaning,
  toArabicIndicDigits,
} from '../services/mushafApi';
import type { QariId, SurahDetail, TarjumaMode } from '../types';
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
  audioStatusNote: string | null;
  cachedAyahs: Record<number, boolean>;
  savingSurahProgress: { done: number; total: number } | null;
  selectedWordKey: string | null;
  selectedWordInfo: {
    ayahNumber: number;
    arabic: string;
    roman: string;
  } | null;
  isBookmarked: boolean;
  onToggleBookmark: () => void;
  onBack: () => void;
  onPlayAyah: (ayahNumber: number, continueChain: boolean) => void;
  onTogglePause: () => void;
  onStopTilawat: () => void;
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
  isPlayingFullSurah,
  audioStatusNote,
  cachedAyahs,
  savingSurahProgress,
  selectedWordKey,
  selectedWordInfo,
  isBookmarked,
  onToggleBookmark,
  onBack,
  onPlayAyah,
  onTogglePause,
  onStopTilawat,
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
                      <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#1FA958]" aria-hidden="true" />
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

      {/* Font Size Settings Drawer — separate Arabic & Urdu controls */}
      {fontDrawerOpen && (
        <div className="fixed inset-x-0 bottom-[96px] z-40 mx-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-black/10 bg-white p-4 shadow-[0_-6px_28px_rgba(0,0,0,0.12)]">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-[#111111]">Arabic &amp; Urdu Font Size</span>
            <button
              type="button"
              onClick={() => setFontDrawerOpen(false)}
              aria-label="Close font size"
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
          </div>
        </div>
      )}

      {/* Floating Audio Player Bar (opened by Listen circle) */}
      {audioDrawerOpen && (
        <div className="fixed inset-x-0 bottom-[96px] z-40 mx-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl border border-[#e5c158]/50 bg-white px-4 py-3 shadow-[0_-6px_28px_rgba(0,0,0,0.14)]">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="truncate text-xs font-bold text-[#166534]">
                {activeQari.name}
              </div>
              <div className="text-[11px] text-[#7A756C] tabular-nums">
                {displaySurahName} • Verse {currentVerseDisplay} of {surah.numberOfAyahs}
                {cachedCount > 0 ? ` • ${cachedCount} saved` : ''}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAudioDrawerOpen(false)}
              aria-label="Hide audio player"
              className="flex h-7 w-7 items-center justify-center rounded-full text-[#111111] hover:bg-black/5 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {!isPlayingFullSurah && playingAyah === null ? (
              <button
                type="button"
                onClick={() => onPlayAyah(currentVerseDisplay, true)}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#22B15D] px-4 text-xs font-bold text-white hover:bg-[#1a964d] cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-white" aria-hidden="true" />
                Play Surah
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onTogglePause}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#22B15D] px-4 text-xs font-bold text-white hover:bg-[#1a964d] cursor-pointer"
                >
                  {isAudioPaused ? (
                    <Play className="h-3.5 w-3.5 fill-white" aria-hidden="true" />
                  ) : (
                    <Pause className="h-3.5 w-3.5 fill-white" aria-hidden="true" />
                  )}
                  {isAudioPaused ? 'Resume' : 'Pause'}
                </button>
                <button
                  type="button"
                  onClick={onStopTilawat}
                  className="inline-flex h-10 items-center gap-1 rounded-full border border-black/15 bg-white px-3.5 text-xs font-semibold text-[#111111] hover:bg-black/5 cursor-pointer"
                >
                  <Square className="h-3 w-3 fill-current" aria-hidden="true" />
                  Stop
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onSaveOffline}
              disabled={!!savingSurahProgress || cachedCount === surah.numberOfAyahs}
              className="ml-auto inline-flex h-10 items-center gap-1.5 rounded-full border border-[#22B15D]/35 bg-[#f0fbf4] px-3.5 text-xs font-semibold text-[#166534] disabled:opacity-65 cursor-pointer"
            >
              {cachedCount === surah.numberOfAyahs ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#22B15D]" aria-hidden="true" />
                  Saved
                </>
              ) : savingSurahProgress ? (
                <span className="tabular-nums">
                  {savingSurahProgress.done}/{savingSurahProgress.total}
                </span>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Save Audio
                </>
              )}
            </button>
          </div>

          {audioStatusNote && (
            <p className="mt-2 text-[11px] font-medium text-[#166534]">{audioStatusNote}</p>
          )}
        </div>
      )}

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
