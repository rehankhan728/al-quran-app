import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  HandHeart,
  Landmark,
  Share2,
  Sparkles,
  BookOpen,
  WifiOff,
  Check,
} from 'lucide-react';
import {
  buildKhaasDinShareText,
  getKhaasDinDaysLabel,
  getKhaasDinIcon,
  type UpcomingKhaasDin,
} from '../data/khaasDin';
import type { NamazId } from '../data/namazein';

export type KhaasDinActionTarget =
  | { type: 'dua'; id: string }
  | { type: 'namaz'; id: NamazId };

interface KhaasDinViewProps {
  upcoming: UpcomingKhaasDin;
  onBack: () => void;
  onOpenTarget: (target: KhaasDinActionTarget) => void;
}

function GoldCornerMark({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      className={`pointer-events-none absolute h-7 w-7 text-[#e2be5a]/85 ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path d="M2 26V8C2 4.686 4.686 2 8 2h18" stroke="currentColor" strokeWidth="1.4" />
      <path d="M6 18V10c0-2.209 1.791-4 4-4h8" stroke="currentColor" strokeWidth="1" opacity="0.7" />
      <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function KhaasDinView({ upcoming, onBack, onOpenTarget }: KhaasDinViewProps) {
  const { occasion, daysLeft, isToday } = upcoming;
  const [showAamaal, setShowAamaal] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [showAamaal, occasion.id]);

  const heroImage =
    occasion.type === 'shahadat' ? '/khaas-din/shahadat.webp' : '/khaas-din/wiladat.webp';
  const daysLabel = getKhaasDinDaysLabel(daysLeft);
  const typeEmoji = getKhaasDinIcon(occasion.type);

  const handleShare = async () => {
    const text = buildKhaasDinShareText(upcoming);
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: occasion.title, text });
        return;
      } catch {
        // fallback below
      }
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setShareCopied(true);
        window.setTimeout(() => setShareCopied(false), 2000);
        return;
      }
    } catch {
      // ignore clipboard errors
    }
    window.location.href = `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  const actionRows: {
    key: string;
    title: string;
    subtitle: string;
    icon: typeof Sparkles;
    onClick: () => void;
  }[] = [
    {
      key: 'aamaal',
      title: 'Is din ke Aamaal',
      subtitle: occasion.aamaalSubtitle,
      icon: Sparkles,
      onClick: () => setShowAamaal(true),
    },
    {
      key: 'ziyarat',
      title: occasion.ziyaratLabel,
      subtitle: occasion.ziyaratSubtitle,
      icon: BookOpen,
      onClick: () => onOpenTarget({ type: 'dua', id: occasion.ziyaratId }),
    },
    {
      key: 'tawassul',
      title: 'Dua-e-Tawassul',
      subtitle: 'Tawassul ke saath dua karein',
      icon: HandHeart,
      onClick: () => onOpenTarget({ type: 'dua', id: 'dua-e-tawassul' }),
    },
    occasion.usesNamazEid
      ? {
          key: 'namaz-eid',
          title: 'Namaz-e-Eid 2 rakat',
          subtitle: 'Eid ki 2 rakat namaz parhein',
          icon: Landmark,
          onClick: () => onOpenTarget({ type: 'namaz', id: 'namaz-e-eid' }),
        }
      : {
          key: 'namaz-hajat',
          title: 'Namaz-e-Hajat 2 rakat',
          subtitle: 'Hajat ke liye 2 rakat namaz parhein',
          icon: Landmark,
          onClick: () => onOpenTarget({ type: 'namaz', id: 'namaz-e-hajat' }),
        },
  ];

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[#05261b] bg-[radial-gradient(circle_at_50%_0%,#0e4c36_0%,#062a1e_46%,#03160f_100%)] text-[#f6f2e4]">
      <div className="mx-auto max-w-xl px-4 pt-4 pb-24 sm:px-6">
        {/* Top Bar matching Center Phone Screenshot */}
        <header className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => (showAamaal ? setShowAamaal(false) : onBack())}
            aria-label="Peeche jao"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d4af37]/65 bg-[#072a1e] text-[#fae298] shadow-[0_2px_10px_rgba(0,0,0,0.35)] hover:bg-[#104130] cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <h1 className="min-w-0 truncate text-center font-serif text-[23px] font-bold tracking-tight text-[#fae39c]">
            {showAamaal ? 'Is din ke Aamaal' : 'Khaas Din'}
          </h1>

          <div className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#d4af37]/50 bg-[#072a1e] px-2.5 py-1.5 text-[10px] font-bold leading-tight text-[#f0da92]">
            <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">Bina Internet</span>
          </div>
        </header>

        {showAamaal ? (
          /* Inline Mafatih-ul-Jinan Aamaal View */
          <div className="mt-4 space-y-3.5">
            <section className="rounded-2xl border border-[#d4af37]/55 bg-gradient-to-b from-[#0b3828] to-[#062419] p-4 text-center shadow-[0_6px_20px_rgba(0,0,0,0.35)]">
              <div className="text-xs font-bold tracking-wide text-[#f4d46c]">
                <span aria-hidden="true" className="mr-1.5">{typeEmoji}</span>
                {occasion.hijriLabel}
              </div>
              <h2 className="mt-1 font-serif text-xl font-bold leading-snug text-[#fff6dc]">
                {occasion.title}
              </h2>
              {occasion.noStandaloneMafatihDua && (
                <p className="mt-2 rounded-xl border border-[#d4af37]/35 bg-[#051f16] px-3 py-2 text-[11.5px] font-medium text-[#e9d79b]">
                  Mafatih-ul-Jinan mein is tareekh ki koi alag makhsoos dua nahi hai; aam mustahab aamaal aur salawat neeche diye gaye hain.
                </p>
              )}
            </section>

            {occasion.aamaalSteps.map((step, idx) => (
              <article
                key={step.title}
                className="rounded-2xl border border-[#d4af37]/45 bg-[#07291d]/95 p-4 shadow-[0_4px_16px_rgba(0,0,0,0.3)]"
              >
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#fce69b] bg-gradient-to-b from-[#f4d46c] to-[#b98b1e] font-serif text-sm font-bold text-[#052419]">
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[15px] font-bold leading-snug text-[#fae39c]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[#d9ebe0]">
                      {step.detail}
                    </p>
                  </div>
                </div>

                {(step.arabic || step.roman || step.urdu) && (
                  <div className="mt-3 rounded-xl border border-[#d4af37]/30 bg-[#052016] p-3 text-center">
                    {step.reference && (
                      <div className="mb-1.5 text-[10.5px] font-semibold text-[#e6cf7d]">
                        {step.reference}
                      </div>
                    )}
                    {step.arabic && (
                      <p
                        dir="rtl"
                        className="font-[family-name:var(--font-arabic)] text-[22px] leading-[1.95] text-[#fff6dc]"
                      >
                        {step.arabic}
                      </p>
                    )}
                    {step.roman && (
                      <p className="mt-2 text-[12.5px] font-medium leading-relaxed text-[#f1dfb0]">
                        {step.roman}
                      </p>
                    )}
                    {step.urdu && (
                      <p
                        dir="rtl"
                        className="font-[family-name:var(--font-urdu)] mt-1.5 text-[15.5px] leading-[1.95] text-[#dcebe2]"
                      >
                        {step.urdu}
                      </p>
                    )}
                  </div>
                )}
              </article>
            ))}

            <button
              type="button"
              onClick={() => setShowAamaal(false)}
              className="mt-2 flex h-11 w-full items-center justify-center rounded-xl border border-[#d4af37]/70 bg-[#06281c] text-[13.5px] font-bold text-[#fae298] hover:bg-[#0d3b2b] cursor-pointer"
            >
              Khaas Din par wapas jayein
            </button>
          </div>
        ) : (
          /* Main Khaas Din Page matching Center Phone Screenshot */
          <>
            {/* Framed Hero Card */}
            <section className="relative mt-4 overflow-hidden rounded-2xl border-[1.5px] border-[#d4af37]/80 bg-[#041d14] shadow-[0_12px_34px_rgba(0,0,0,0.48)]">
              <div className="relative min-h-[268px] w-full sm:min-h-[300px]">
                <img
                  src={heroImage}
                  alt={occasion.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover object-center"
                />
                {/* Scrim for guaranteed text readability */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#031810] via-[#041d14]/55 to-transparent"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-[#031810]/80 via-transparent to-transparent"
                />

                <GoldCornerMark className="left-2 top-2" />
                <GoldCornerMark className="right-2 top-2 -scale-x-100" />
                <GoldCornerMark className="bottom-2 left-2 -scale-y-100" />
                <GoldCornerMark className="bottom-2 right-2 -scale-x-100 -scale-y-100" />

                <div className="relative z-10 flex min-h-[268px] flex-col justify-end p-5 sm:min-h-[300px] sm:p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#f4d46c] drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]">
                    <span aria-hidden="true" className="mr-1.5">{typeEmoji}</span>
                    {occasion.hijriLabel}
                  </p>
                  <h2 className="mt-1 max-w-[92%] font-serif text-[26px] font-bold leading-[1.18] text-[#fff6dc] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-[30px]">
                    {occasion.title}
                  </h2>

                  <div className="mt-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-bold shadow-[0_4px_14px_rgba(0,0,0,0.4)] ${
                        isToday
                          ? 'border-[#fff3be] bg-gradient-to-b from-[#ffe282] to-[#c99520] text-[#052419]'
                          : 'border-[#ffeaa0] bg-gradient-to-b from-[#f6d978] to-[#c49422] text-[#052419]'
                      }`}
                    >
                      <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{daysLabel}</span>
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* Is din ke baare mein (proper natural Urdu, RTL Nastaliq) */}
            <section className="mt-5">
              <div className="flex items-center gap-3">
                <h2 className="shrink-0 font-serif text-[19px] font-bold text-[#fae39c]">
                  Is din ke baare mein
                </h2>
                <span className="h-px flex-1 bg-gradient-to-r from-[#d4af37]/65 to-transparent" />
              </div>

              <p
                dir="rtl"
                className="font-[family-name:var(--font-urdu)] mt-3 text-right text-[18px] leading-[2.25] text-[#f4efe0]"
              >
                {occasion.aboutUrdu}
              </p>
            </section>

            {/* Is din kya karein */}
            <section className="mt-6">
              <div className="flex items-center gap-3">
                <h2 className="shrink-0 font-serif text-[19px] font-bold text-[#fae39c]">
                  Is din kya karein
                </h2>
                <span className="h-px flex-1 bg-gradient-to-r from-[#d4af37]/65 to-transparent" />
              </div>

              <div className="mt-3 space-y-2.5">
                {actionRows.map(({ key, title, subtitle, icon: Icon, onClick }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={onClick}
                    className="group flex w-full items-center gap-3.5 rounded-2xl border border-[#d4af37]/50 bg-gradient-to-r from-[#0b3526] via-[#07291d] to-[#052016] px-3.5 py-3 text-left shadow-[0_4px_14px_rgba(0,0,0,0.3)] transition-colors hover:border-[#f4d46c] active:scale-[0.99] cursor-pointer"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#d4af37]/75 bg-[#052016] text-[#f4d46c] shadow-[inset_0_0_10px_rgba(244,212,108,0.18)]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-serif text-[16.5px] font-bold leading-tight text-[#fae39c]">
                        {title}
                      </h3>
                      <p className="mt-0.5 truncate text-[12px] font-medium text-[#d6e8de]">
                        {subtitle}
                      </p>
                    </div>
                    <ChevronRight
                      className="h-5 w-5 shrink-0 text-[#f4d46c] transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </section>
          </>
        )}

        {/* Single Full-Width Gold Share Button (NO Yaad dilao anywhere) */}
        <div className="mt-6">
          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#fff0b3] bg-gradient-to-b from-[#f6d978] to-[#c49422] px-4 text-[15px] font-bold text-[#052419] shadow-[0_6px_22px_rgba(244,212,108,0.38)] active:scale-[0.99] cursor-pointer"
          >
            {shareCopied ? (
              <Check className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            ) : (
              <Share2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            )}
            <span>{shareCopied ? 'Copy ho gaya' : 'Share karo'}</span>
          </button>

          <p className="mt-3 text-center text-[11.5px] font-medium text-[#d6c99a]">
            Ye tareeqa Ahl-e-Tashayyu ke mutabiq hai
          </p>
        </div>
      </div>
    </div>
  );
}
