import { ArrowLeft, BookOpen, Check, CircleDot, Compass, HandHeart, Landmark, Library } from 'lucide-react';
import {
  DESIGN_THEME_CARDS,
  type DesignCardId,
  type DesignThemeCard,
} from '../data/designThemes';

/**
 * Golden artist palette icon with six paint color dots
 * (maroon, emerald, turquoise, orange, blue, purple) and a small golden brush.
 */
export function DesignPaletteIcon({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dt-gold-grad" x1="6" y1="6" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff0ad" />
          <stop offset="48%" stopColor="#e5b94c" />
          <stop offset="100%" stopColor="#b1801d" />
        </linearGradient>
        <linearGradient id="dt-brush-grad" x1="25" y1="22" x2="43" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fae295" />
          <stop offset="100%" stopColor="#b98722" />
        </linearGradient>
      </defs>

      {/* Artist palette body */}
      <path
        d="M23.5 7C13.8 7 6 14.2 6 23.2c0 8.9 7.5 15.8 16.5 15.8 2.9 0 4.9-1.7 4.9-3.9 0-1.2-.5-2.1-1.1-2.9-.6-.7-.9-1.3-.9-2.2 0-1.9 1.6-3.4 3.6-3.4h4.4c5.1 0 8.6-3.5 8.6-8.1C42 12 33.7 7 23.5 7Z"
        fill="url(#dt-gold-grad)"
        stroke="#7a5410"
        strokeWidth="1.2"
      />
      {/* Subtle inner highlight rim */}
      <path
        d="M23.5 9.2c-8.4 0-15.2 6.2-15.2 14 0 7.7 6.5 13.6 14.2 13.6"
        stroke="#fff6c9"
        strokeOpacity="0.65"
        strokeWidth="1"
        strokeLinecap="round"
      />

      {/* Thumb hole */}
      <ellipse
        cx="31.5"
        cy="29.8"
        rx="3.2"
        ry="2.5"
        fill="var(--dt-card-alt, #2d050b)"
        stroke="#8d6214"
        strokeWidth="1"
      />

      {/* Six paint color dots: maroon, emerald, turquoise, orange, blue, purple */}
      <circle cx="14" cy="28.5" r="2.9" fill="#8b1e2d" stroke="#fff3c4" strokeWidth="0.7" />
      <circle cx="11.8" cy="21" r="2.9" fill="#13855d" stroke="#fff3c4" strokeWidth="0.7" />
      <circle cx="15.8" cy="14.2" r="2.9" fill="#2cc9bd" stroke="#fff3c4" strokeWidth="0.7" />
      <circle cx="23.5" cy="11.8" r="2.9" fill="#f08328" stroke="#fff3c4" strokeWidth="0.7" />
      <circle cx="31.2" cy="14.2" r="2.9" fill="#2567cc" stroke="#fff3c4" strokeWidth="0.7" />
      <circle cx="35.8" cy="20.5" r="2.9" fill="#863ec2" stroke="#fff3c4" strokeWidth="0.7" />

      {/* Small golden brush */}
      <g transform="rotate(-38 35 33)">
        <rect x="33.2" y="21" width="3.2" height="19" rx="1.6" fill="url(#dt-brush-grad)" stroke="#6f4b0c" strokeWidth="0.8" />
        <rect x="32.9" y="18.2" width="3.8" height="3.2" rx="0.8" fill="#f8e8a8" stroke="#6f4b0c" strokeWidth="0.7" />
        <path
          d="M33 18.2c0-2.5 1.8-4.5 1.8-4.5s1.8 2 1.8 4.5H33Z"
          fill="#c48e24"
          stroke="#6f4b0c"
          strokeWidth="0.7"
        />
      </g>
    </svg>
  );
}

/** Ornamental gold diamond hairline divider */
function GoldDiamondDivider() {
  return (
    <div className="mx-auto mt-2.5 flex w-full max-w-[230px] items-center justify-center gap-2" aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#e8be59]/80" />
      <svg viewBox="0 0 36 16" className="h-3.5 w-9 text-[#f0ca68]" fill="none">
        <path d="M2 8h9l7-6 7 6h9" stroke="currentColor" strokeWidth="1" strokeOpacity="0.85" />
        <path d="M11 8l7 6 7-6" stroke="currentColor" strokeWidth="1" strokeOpacity="0.85" />
        <circle cx="18" cy="8" r="1.8" fill="currentColor" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#e8be59]/80" />
    </div>
  );
}

/** Miniature mosque preview card specifically for Card 2 (Maroon Makhmal) */
function MosquePreviewCard({ card }: { card: DesignThemeCard }) {
  return (
    <div
      className="relative flex aspect-[0.79] w-full flex-col overflow-hidden rounded-[14px]"
      style={{
        background: `linear-gradient(180deg, ${card.preview.bgTop} 0%, ${card.preview.bgMid} 52%, ${card.preview.bgBottom} 100%)`,
      }}
    >
      {/* Warm golden sky glow behind the mosque */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(250,185,68,0.42) 0%, rgba(190,62,24,0.22) 38%, rgba(45,4,10,0) 70%)',
        }}
      />

      {/* Top crescent & miniature label */}
      <div className="relative z-10 flex flex-col items-center pt-2.5">
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-[#f9df94]" fill="currentColor" aria-hidden="true">
          <path d="M14.5 3.5a8.5 8.5 0 1 0 6 14.5A7 7 0 0 1 14.5 3.5Z" />
        </svg>
        <span className="mt-1 text-[8.5px] font-medium tracking-wide text-[#fae8b4]">
          Maroon Makhmal
        </span>
      </div>

      {/* Large Golden Mosque with Glowing Red Dome */}
      <div className="relative z-10 flex flex-1 items-end justify-center px-1.5 pt-1">
        <svg viewBox="0 0 180 120" className="h-full w-full" aria-hidden="true">
          <defs>
            <linearGradient id="mq-gold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#fff2b8" />
              <stop offset="45%" stopColor="#eab743" />
              <stop offset="100%" stopColor="#a76e14" />
            </linearGradient>
            <radialGradient id="mq-red-dome" cx="46%" cy="34%" r="65%">
              <stop offset="0%" stopColor="#ff5d47" />
              <stop offset="42%" stopColor="#c91826" />
              <stop offset="85%" stopColor="#720711" />
              <stop offset="100%" stopColor="#46040b" />
            </radialGradient>
            <linearGradient id="mq-arch-glow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffe799" />
              <stop offset="100%" stopColor="#d98722" />
            </linearGradient>
          </defs>

          {/* Subtle background arches */}
          <path d="M22 108V82c0-7 8-12 8-12s8 5 8 12v26H22Z" fill="#700b18" opacity="0.55" />
          <path d="M142 108V82c0-7 8-12 8-12s8 5 8 12v26h-16Z" fill="#700b18" opacity="0.55" />

          {/* Left tall minaret */}
          <rect x="26" y="42" width="8" height="68" fill="url(#mq-gold)" />
          <path d="M24 44h12l-2-5h-8l-2 5Z" fill="#ffe79a" />
          <path d="M25 39c0-5 5-9 5-9s5 4 5 9H25Z" fill="url(#mq-gold)" />
          <rect x="29.3" y="23" width="1.4" height="7" fill="#fff0ad" />
          <rect x="24" y="64" width="12" height="3" rx="1" fill="#d39626" />

          {/* Right tall minaret */}
          <rect x="146" y="42" width="8" height="68" fill="url(#mq-gold)" />
          <path d="M144 44h12l-2-5h-8l-2 5Z" fill="#ffe79a" />
          <path d="M145 39c0-5 5-9 5-9s5 4 5 9h-10Z" fill="url(#mq-gold)" />
          <rect x="149.3" y="23" width="1.4" height="7" fill="#fff0ad" />
          <rect x="144" y="64" width="12" height="3" rx="1" fill="#d39626" />

          {/* Inner smaller minarets */}
          <rect x="44" y="54" width="6" height="56" fill="url(#mq-gold)" opacity="0.92" />
          <path d="M43 54c0-4 4-8 4-8s4 4 4 8h-8Z" fill="url(#mq-gold)" />
          <rect x="130" y="54" width="6" height="56" fill="url(#mq-gold)" opacity="0.92" />
          <path d="M129 54c0-4 4-8 4-8s4 4 4 8h-8Z" fill="url(#mq-gold)" />

          {/* Left & Right small golden domes */}
          <path d="M48 77c0-11 11-17 11-17s11 6 11 17H48Z" fill="url(#mq-gold)" />
          <path d="M110 77c0-11 11-17 11-17s11 6 11 17h-22Z" fill="url(#mq-gold)" />

          {/* Central grand RED dome with gold ribs & crescent finial */}
          <path
            d="M64 68c0-20 14-31 26-37 12 6 26 17 26 37H64Z"
            fill="url(#mq-red-dome)"
            stroke="#f4ca62"
            strokeWidth="1.4"
          />
          <path
            d="M90 31c-6 10-8 22-8 37M90 31c6 10 8 22 8 37M90 31v37"
            stroke="#f6ce68"
            strokeOpacity="0.45"
            strokeWidth="0.9"
            fill="none"
          />
          <rect x="61" y="67" width="58" height="4.5" rx="1.2" fill="url(#mq-gold)" />
          {/* Dome finial & crescent */}
          <rect x="89.2" y="18" width="1.6" height="14" fill="#fff0ad" />
          <circle cx="90" cy="21" r="2.2" fill="#ffd970" />
          <path d="M90 12.5a3.5 3.5 0 1 0 3.2 4.8 2.8 2.8 0 1 1-3.2-4.8Z" fill="#fff3c2" />

          {/* Main mosque facade */}
          <rect x="38" y="71" width="104" height="41" fill="url(#mq-gold)" stroke="#8e5d0f" strokeWidth="0.8" />
          {/* Dark recessed ornamental band */}
          <rect x="42" y="75" width="96" height="8" fill="#5e0914" opacity="0.88" />
          {/* Tiny illuminated top frieze arches */}
          {[47, 56, 65, 74, 83, 92, 101, 110, 119, 128].map((x) => (
            <rect key={x} x={x} y="77" width="4" height="4.5" rx="2" fill="#ffe188" />
          ))}

          {/* Grand central archway */}
          <path d="M77 112V92c0-8 13-13 13-13s13 5 13 13v20H77Z" fill="#46050d" stroke="#ffe79e" strokeWidth="1.2" />
          <path d="M82 112V95c0-5 8-9 8-9s8 4 8 9v17H82Z" fill="url(#mq-arch-glow)" opacity="0.85" />

          {/* Side arches */}
          {[48, 61, 110, 123].map((x) => (
            <path
              key={x}
              d={`M${x} 112V96c0-5 5-8 5-8s5 3 5 8v16H${x}Z`}
              fill="url(#mq-arch-glow)"
              opacity="0.78"
              stroke="#6b1016"
              strokeWidth="0.7"
            />
          ))}

          {/* Reflecting foreground platform */}
          <rect x="14" y="110" width="152" height="10" fill="url(#mq-gold)" opacity="0.88" />
        </svg>
      </div>

      {/* Miniature Maroon Makhmal bottom preview strip */}
      <div className="relative z-10 mx-2 mb-2 rounded-lg border border-[#e5b84b]/45 bg-[#36050c]/92 p-1.5 shadow-inner">
        <div className="grid grid-cols-3 gap-1">
          <div className="rounded border border-[#e5b84b]/35 bg-[#520a14] py-1 text-center text-[6px] font-semibold text-[#fae3a0]">
            Quran
          </div>
          <div className="rounded border border-[#e5b84b]/35 bg-[#520a14] py-1 text-center text-[6px] font-semibold text-[#fae3a0]">
            Namaz
          </div>
          <div className="rounded border border-[#e5b84b]/35 bg-[#520a14] py-1 text-center text-[6px] font-semibold text-[#fae3a0]">
            Tasbeeh
          </div>
        </div>
        <div className="mt-1 grid grid-cols-2 gap-1">
          <div className="rounded border border-[#e5b84b]/30 bg-[#490811] py-0.5 text-center text-[5.5px] text-[#f2d699]">
            Agli Namaz · Dhuhr
          </div>
          <div className="rounded border border-[#e5b84b]/30 bg-[#490811] py-0.5 text-center text-[5.5px] font-bold text-[#fae298] tabular-nums">
            12:04 PM
          </div>
        </div>
      </div>
    </div>
  );
}

/** Miniature Home screen preview card for cards 1, 3, 4, 5, 6 */
function HomeMiniPreviewCard({ card }: { card: DesignThemeCard }) {
  const p = card.preview;
  const tiles = [
    { label: 'Quran', Icon: BookOpen },
    { label: 'Namaz', Icon: Landmark },
    { label: 'Tasbeeh', Icon: CircleDot },
    { label: 'Duayein', Icon: HandHeart },
    { label: 'Hadees', Icon: Library },
    { label: 'Qibla', Icon: Compass },
  ];

  return (
    <div
      className="relative flex aspect-[0.79] w-full flex-col justify-between overflow-hidden rounded-[14px] p-2"
      style={{
        background: `linear-gradient(180deg, ${p.bgTop} 0%, ${p.bgMid} 54%, ${p.bgBottom} 100%)`,
      }}
    >
      {/* Subtle geometric star overlay matching each theme */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage: `radial-gradient(${p.patternColor} 0.7px, transparent 0.7px)`,
          backgroundSize: '12px 12px',
        }}
      />
      {/* Top radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 left-1/2 h-24 w-36 -translate-x-1/2 rounded-full blur-xl"
        style={{ background: p.frameGlow }}
      />

      {/* Top miniature header */}
      <div className="relative z-10 flex items-center gap-1 px-0.5">
        <span
          className="h-2.5 w-2.5 rounded-full border"
          style={{ borderColor: p.bismillahBorder, backgroundColor: p.bismillahBg }}
        />
        <span
          className="truncate text-[7px] font-semibold tracking-wide"
          style={{ color: p.headerText }}
        >
          Al-Quran Kareem
        </span>
      </div>

      {/* Oval Gold-Framed Bismillah */}
      <div className="relative z-10 my-auto flex flex-col items-center justify-center py-1">
        <div
          className="flex h-10 w-[76%] items-center justify-center rounded-full border px-2 shadow-sm"
          style={{
            backgroundColor: p.bismillahBg,
            borderColor: p.bismillahBorder,
            boxShadow: `0 0 12px ${p.frameGlow}, inset 0 0 6px rgba(0,0,0,0.35)`,
          }}
        >
          <span
            className="font-arabic text-[11px] leading-none whitespace-nowrap"
            style={{ color: p.bismillahText }}
          >
            بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
          </span>
        </div>
      </div>

      {/* Agli Namaz Dhuhr 12:04 PM card */}
      <div
        className="relative z-10 mb-2 flex items-center justify-between gap-1.5 rounded-lg border px-2 py-1.5 shadow-sm"
        style={{
          background: `linear-gradient(90deg, ${p.prayerFrom} 0%, ${p.prayerTo} 100%)`,
          borderColor: p.prayerBorder,
          color: p.prayerText,
        }}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <Landmark className="h-3.5 w-3.5 shrink-0 opacity-85" aria-hidden="true" />
          <div className="min-w-0 leading-tight">
            <div className="text-[6.5px] font-semibold opacity-85">Agli Namaz</div>
            <div className="flex items-baseline gap-1 whitespace-nowrap">
              <span className="text-[8.5px] font-bold">Dhuhr</span>
              <span className="text-[7px] font-semibold tabular-nums">12:04 PM</span>
            </div>
            <div
              className="truncate text-[5.5px] font-medium tabular-nums"
              style={{ color: p.prayerSubText }}
            >
              Next Prayer in 01:23:45
            </div>
          </div>
        </div>
        <span className="text-[8px] font-bold opacity-70" aria-hidden="true">›</span>
      </div>

      {/* 6 Miniature Feature Tiles: Quran, Namaz, Tasbeeh, Duayein, Hadees, Qibla */}
      <div className="relative z-10 grid grid-cols-3 gap-1">
        {tiles.map(({ label, Icon }) => (
          <div
            key={label}
            className="flex flex-col items-center justify-center rounded-md border py-1.5 px-0.5"
            style={{
              backgroundColor: p.tileBg,
              borderColor: p.tileBorder,
            }}
          >
            <Icon className="h-3.5 w-3.5" style={{ color: p.tileIcon }} aria-hidden="true" />
            <span
              className="mt-0.5 truncate text-[6px] font-semibold leading-none"
              style={{ color: p.tileText }}
            >
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface DesignThemeViewProps {
  selectedCardId: DesignCardId;
  onSelectCard: (cardId: DesignCardId) => void;
  onBack: () => void;
}

export function DesignThemeView({
  selectedCardId,
  onSelectCard,
  onBack,
}: DesignThemeViewProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Design Chunein"
      className="fixed inset-0 z-50 overflow-y-auto transition-colors duration-200"
      style={{
        backgroundColor: 'var(--dt-bg)',
        backgroundImage: 'var(--dt-pattern), var(--dt-bg-gradient)',
        backgroundSize: '72px 72px, cover',
        color: 'var(--dt-text)',
      }}
    >
      {/* Subtle bottom corner mosque silhouettes matching reference screenshot */}
      <svg
        aria-hidden="true"
        viewBox="0 0 180 140"
        className="pointer-events-none fixed bottom-0 left-0 h-32 w-40 opacity-[0.14]"
        style={{ color: 'var(--dt-accent)' }}
        fill="currentColor"
      >
        <path d="M18 140V54l4-10 4 10v86H18Zm20 0V86c0-14 18-24 18-24s18 10 18 24v54H38Zm44 0V98c0-10 14-18 14-18s14 8 14 18v42H82Z" />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 180 140"
        className="pointer-events-none fixed bottom-0 right-0 h-32 w-40 -scale-x-100 opacity-[0.14]"
        style={{ color: 'var(--dt-accent)' }}
        fill="currentColor"
      >
        <path d="M18 140V54l4-10 4 10v86H18Zm20 0V86c0-14 18-24 18-24s18 10 18 24v54H38Zm44 0V98c0-10 14-18 14-18s14 8 14 18v42H82Z" />
      </svg>

      <div className="relative z-10 mx-auto flex min-h-full max-w-md flex-col px-4 pt-5 pb-12 sm:max-w-lg sm:px-6">
        {/* Top Bar: Circular gold-outlined back arrow + Design Chunein + Subtitle */}
        <header className="relative mb-5">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Wapas Settings par jayein"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#e5c158]/70 bg-black/25 text-[#fae298] shadow-md transition-colors hover:bg-black/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d878]"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <h1
                className="dt-serif text-[32px] font-semibold leading-none tracking-tight sm:text-[36px]"
                style={{ color: '#fae4a4' }}
              >
                Design Chunein
              </h1>
            </div>
          </div>

          <p
            className="dt-serif mt-1.5 text-center text-[19px] italic leading-snug tracking-wide sm:text-[21px]"
            style={{ color: '#f3d8a0' }}
          >
            Apna pasandeeda rang chunein
          </p>

          <GoldDiamondDivider />
        </header>

        {/* 6 Large Preview Cards in 2 Columns */}
        <div className="grid grid-cols-2 gap-x-3.5 gap-y-5 sm:gap-x-5 sm:gap-y-6">
          {DESIGN_THEME_CARDS.map((card) => {
            const isSelected = selectedCardId === card.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectCard(card.id)}
                aria-pressed={isSelected}
                className="group relative flex flex-col items-center text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5d878] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent rounded-2xl"
              >
                {/* Glowing Gold Frame Container */}
                <div
                  className={`relative w-full rounded-[16px] border-[1.5px] p-[2px] transition-all duration-200 ${
                    isSelected
                      ? 'design-card-selected scale-[1.015]'
                      : 'hover:scale-[1.01]'
                  }`}
                  style={{
                    borderColor: isSelected ? '#f6d574' : card.preview.border,
                    background: isSelected
                      ? 'linear-gradient(145deg, #fff0ad, #c98f22)'
                      : 'transparent',
                  }}
                >
                  {card.previewVariant === 'mosque' ? (
                    <MosquePreviewCard card={card} />
                  ) : (
                    <HomeMiniPreviewCard card={card} />
                  )}

                  {/* Selected Golden Circle Checkmark at Top Right */}
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute -right-2 -top-2 z-20 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#fff2b8] bg-gradient-to-b from-[#fce38d] to-[#c99124] text-[#2a070b] shadow-[0_0_14px_rgba(248,205,86,0.9)]"
                    >
                      <Check className="h-4.5 w-4.5 stroke-[3]" />
                    </span>
                  )}
                </div>

                {/* Theme Name Below Card */}
                <span
                  className="dt-serif mt-2.5 text-[20px] font-semibold leading-tight tracking-wide transition-colors sm:text-[22px]"
                  style={{
                    color: isSelected ? '#fff0bd' : 'var(--dt-text-strong)',
                  }}
                >
                  {card.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
