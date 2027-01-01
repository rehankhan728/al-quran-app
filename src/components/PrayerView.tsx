import { useRef } from 'react';
import {
  Bell,
  BellOff,
  Calendar,
  Clock,
  CloudSun,
  Compass,
  Landmark,
  MapPin,
  Moon,
  Settings,
  Sun,
  Sunrise,
  Sunset,
  Volume2,
} from 'lucide-react';
import { PRAYER_RAKATS } from '../data/azanTexts';
import { getHomeLocationLabel } from '../data/cities';
import type { AzanVariant } from '../services/azanAudio';
import type {
  AzanTradition,
  CityLocation,
  PrayerAlarmSettings,
  PrayerAlertMode,
  PrayerKey,
} from '../types';
import { formatEnglishDate, formatHijriDate } from '../utils/hijri';
import { formatPrayerTime, PRAYER_ORDER, type ComputedPrayerSchedule } from '../utils/prayerTimes';
import { calculateQiblaBearing } from '../utils/qibla';

interface PrayerViewProps {
  now: Date;
  location: CityLocation;
  onOpenLocationPicker: () => void;
  schedule: ComputedPrayerSchedule;
  tradition: AzanTradition;
  onChangeTradition: (t: AzanTradition) => void;
  azanAlarmEnabled: boolean;
  onOpenSettings: () => void;
  onOpenQibla: () => void;
  alarms: PrayerAlarmSettings;
  onToggleAlarm: (prayer: PrayerKey) => void;
  jumaAlarmEnabled: boolean;
  onToggleJumaAlarm: () => void;
  alertMode: PrayerAlertMode;
  onChangeAlertMode: (mode: PrayerAlertMode) => void;
  onTestAzanNow?: () => void;
  previewTradition: AzanTradition | null;
  previewSunniMode: 'regular' | 'fajr';
  onChangePreviewSunniMode: (mode: 'regular' | 'fajr') => void;
  previewPaused: boolean;
  previewLineIndex: number;
  azanLoading: boolean;
  azanStatus: string | null;
  azanCacheStatus: Record<AzanVariant, boolean>;
  onAzanCachedChange: (variant: AzanVariant, cached: boolean) => void;
  onPreviewPlay: (t: AzanTradition, mode?: 'regular' | 'fajr') => void;
  onPreviewPause: () => void;
  onPreviewStop: () => void;
}

const JUMA_DISPLAY_TIME = '1:30 PM';

const PRAYER_VISUAL_META: Record<
  PrayerKey,
  {
    arabic: string;
    rakatLine: string;
    iconBg: string;
    iconColor: string;
    Icon: typeof Sunrise;
  }
> = {
  fajr: {
    arabic: 'فجر',
    rakatLine: '2 Sunnat (Muakkadah), phir 2 Farz',
    iconBg: 'bg-gradient-to-br from-[#d9f4e4] to-[#bce7cf] ring-1 ring-[#6bc194]/45',
    iconColor: 'text-[#0b5c3c]',
    Icon: Sunrise,
  },
  dhuhr: {
    arabic: 'ظهر',
    rakatLine: '4 Sunnat · 4 Farz · 2 Sunnat · 2 Nafl',
    iconBg: 'bg-gradient-to-br from-[#fff3c2] to-[#ffe17e] ring-1 ring-[#e8b92e]/50',
    iconColor: 'text-[#c98400]',
    Icon: Sun,
  },
  asr: {
    arabic: 'عصر',
    rakatLine: '4 Sunnat (Ghair Muakkadah), phir 4 Farz',
    iconBg: 'bg-gradient-to-br from-[#ffecd1] to-[#ffd296] ring-1 ring-[#e59238]/45',
    iconColor: 'text-[#c7640e]',
    Icon: CloudSun,
  },
  maghrib: {
    arabic: 'مغرب',
    rakatLine: '3 Farz · 2 Sunnat · 2 Nafl',
    iconBg: 'bg-gradient-to-br from-[#ffe2e8] to-[#ffc2cf] ring-1 ring-[#e17b96]/45',
    iconColor: 'text-[#be3e62]',
    Icon: Sunset,
  },
  isha: {
    arabic: 'عشاء',
    rakatLine: '4 Sunnat · 4 Farz · 2 Sunnat · 2 Nafl · 3 Witr · 2 Nafl',
    iconBg: 'bg-gradient-to-br from-[#e7e8ff] to-[#cbcefc] ring-1 ring-[#7d84e0]/45',
    iconColor: 'text-[#3942a8]',
    Icon: Moon,
  },
};

function MosqueSilhouette({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <svg
      viewBox="0 0 220 110"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none h-[94px] w-[165px] sm:h-[112px] sm:w-[205px] ${
        mirrored ? '-scale-x-100' : ''
      }`}
    >
      <defs>
        <linearGradient id="aqk-mosque-gold" x1="0" y1="0" x2="0" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f8df89" stopOpacity="0.92" />
          <stop offset="55%" stopColor="#c79a30" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#093827" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      {/* Distant left palm */}
      <path d="M18 110 Q20 82 22 66" stroke="#0c3f2d" strokeWidth="3" strokeLinecap="round" />
      <path d="M22 66 Q10 56 3 62 M22 66 Q12 49 20 44 M22 66 Q31 50 40 58 M22 66 Q33 64 38 72" stroke="#114b36" strokeWidth="2.2" strokeLinecap="round" />
      {/* Minaret */}
      <path d="M42 110 V40 L45 20 L48 40 V110 Z" fill="url(#aqk-mosque-gold)" />
      <rect x="40" y="54" width="10" height="3" rx="1" fill="#fae295" />
      <circle cx="45" cy="18" r="2.2" fill="#ffeaa2" />
      {/* Main Dome */}
      <path
        d="M66 110 V72 C66 48 92 40 100 28 C108 40 134 48 134 72 V110 Z"
        fill="url(#aqk-mosque-gold)"
      />
      <path d="M100 18 V28" stroke="#ffeaa2" strokeWidth="1.6" />
      <circle cx="100" cy="17" r="2" fill="#ffeaa2" />
      {/* Secondary Dome */}
      <path
        d="M132 110 V80 C132 65 148 60 154 52 C160 60 176 65 176 80 V110 Z"
        fill="url(#aqk-mosque-gold)"
      />
      {/* Right Minaret */}
      <path d="M184 110 V52 L187 36 L190 52 V110 Z" fill="url(#aqk-mosque-gold)" />
      <rect x="182" y="64" width="10" height="3" rx="1" fill="#fae295" />
      {/* Glowing windows */}
      <path d="M84 96 A5 6 0 0 1 94 96 V108 H84 Z" fill="#ffe694" fillOpacity="0.55" />
      <path d="M97 94 A6 8 0 0 1 109 94 V108 H97 Z" fill="#ffe694" fillOpacity="0.7" />
      <path d="M112 96 A5 6 0 0 1 122 96 V108 H112 Z" fill="#ffe694" fillOpacity="0.55" />
      <path d="M148 98 A4.5 6 0 0 1 157 98 V108 H148 Z" fill="#ffe694" fillOpacity="0.5" />
      {/* Soft warm base haze */}
      <ellipse cx="110" cy="108" rx="95" ry="7" fill="#f3c95b" fillOpacity="0.18" />
    </svg>
  );
}

function SunArcTimeline({
  schedule,
}: {
  schedule: ComputedPrayerSchedule;
}) {
  const activeIdx = schedule.currentPrayer
    ? PRAYER_ORDER.indexOf(schedule.currentPrayer)
    : 0;
  // Five evenly positioned x points across viewBox width 360
  const points = [
    { key: 'fajr' as const, x: 36, y: 38 },
    { key: 'dhuhr' as const, x: 108, y: 18 },
    { key: 'asr' as const, x: 180, y: 12 },
    { key: 'maghrib' as const, x: 252, y: 18 },
    { key: 'isha' as const, x: 324, y: 38 },
  ];

  // Progress along arc (0..1 between Fajr and Isha based on activeIdx + progressRatio)
  const clampedIdx = Math.max(0, activeIdx);
  const arcFraction = Math.min(
    1,
    Math.max(0, (clampedIdx + schedule.progressRatio * 0.85) / 4)
  );
  const totalLen = 305;
  const dashOffset = totalLen * (1 - arcFraction);
  const activePoint = points[Math.min(4, Math.max(0, clampedIdx))];

  return (
    <div className="relative z-10 px-2 pb-4 pt-1">
      <svg
        viewBox="0 0 360 48"
        fill="none"
        aria-hidden="true"
        className="mx-auto h-10 w-full max-w-md overflow-visible"
      >
        <defs>
          <linearGradient id="aqk-arc-gold" x1="20" y1="40" x2="340" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#d4af37" stopOpacity="0.35" />
            <stop offset="40%" stopColor="#fff0ad" />
            <stop offset="70%" stopColor="#f0ca5d" />
            <stop offset="100%" stopColor="#d4af37" stopOpacity="0.3" />
          </linearGradient>
        </defs>
        {/* Subtle full curve */}
        <path
          d="M 18 43 Q 180 -10 342 43"
          stroke="#d4af37"
          strokeOpacity="0.32"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        {/* Illuminated progress curve */}
        <path
          d="M 18 43 Q 180 -10 342 43"
          stroke="url(#aqk-arc-gold)"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeDasharray={totalLen}
          strokeDashoffset={dashOffset}
        />
        {/* 5 Prayer nodes */}
        {points.map((pt, idx) => {
          const isReached = idx <= clampedIdx;
          const isActive = pt.key === activePoint.key;
          return (
            <g key={pt.key}>
              {isActive && (
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="8"
                  fill="#fae291"
                  fillOpacity="0.28"
                />
              )}
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isActive ? '4.5' : '3'}
                fill={isReached ? '#fff3bd' : '#85a594'}
                stroke={isActive ? '#e3b842' : 'none'}
                strokeWidth="1.5"
              />
            </g>
          );
        })}
      </svg>

      {/* 5 Prayer Icons & Times Row */}
      <div className="mx-auto mt-1 grid max-w-md grid-cols-5 gap-1 text-center">
        {PRAYER_ORDER.map((key) => {
          const info = PRAYER_RAKATS[key];
          const meta = PRAYER_VISUAL_META[key];
          const Icon = meta.Icon;
          const isCurrent = schedule.currentPrayer === key;
          return (
            <div key={key} className="flex flex-col items-center">
              <span
                className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full ${
                  isCurrent
                    ? 'bg-[#f4d474]/25 text-[#fae291] ring-1 ring-[#f4d474]/70'
                    : 'text-[#e8d294]/85'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span
                className={`text-[11px] font-bold leading-tight ${
                  isCurrent ? 'text-[#fff3bd]' : 'text-white/95'
                }`}
              >
                {info.name}
              </span>
              <span className="mt-0.5 whitespace-nowrap text-[10px] font-medium text-[#e8d59a]/90 tabular-nums">
                {formatPrayerTime(schedule[key])}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function PrayerView({
  now,
  location,
  onOpenLocationPicker,
  schedule,
  azanAlarmEnabled,
  onOpenSettings,
  onOpenQibla,
  alarms,
  onToggleAlarm,
  jumaAlarmEnabled,
  onToggleJumaAlarm,
  alertMode,
  onChangeAlertMode,
  onTestAzanNow,
}: PrayerViewProps) {
  const cardsSectionRef = useRef<HTMLElement | null>(null);

  const hijriDate = formatHijriDate(now);
  const englishDate = formatEnglishDate(now);
  const nextInfo = PRAYER_RAKATS[schedule.nextPrayer];
  const nextMeta = PRAYER_VISUAL_META[schedule.nextPrayer];

  // Progress circle geometry
  const radius = 88;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - schedule.progressRatio);
  const angleRad = (schedule.progressRatio * 360 - 90) * (Math.PI / 180);
  const knobX = 100 + radius * Math.cos(angleRad);
  const knobY = 100 + radius * Math.sin(angleRad);

  const scrollToTimings = () => {
    cardsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-dvh islamic-cream-pattern pb-24">
      {/* ---------- TOP DARK GREEN NIGHT SKY HERO ---------- */}
      <section className="relative overflow-hidden rounded-b-[28px] bg-[radial-gradient(ellipse_at_55%_28%,#0e5c42_0%,#053224_52%,#021b12_100%)] text-white shadow-[0_10px_28px_rgba(3,28,19,0.34)] white-keep-dark">
        {/* Subtle night-sky stars */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_18%,rgba(255,244,196,0.75)_0,transparent_1.5px),radial-gradient(circle_at_24%_36%,rgba(255,244,196,0.5)_0,transparent_1px),radial-gradient(circle_at_38%_14%,rgba(255,244,196,0.65)_0,transparent_1.4px),radial-gradient(circle_at_68%_12%,rgba(255,244,196,0.7)_0,transparent_1.5px),radial-gradient(circle_at_76%_28%,rgba(255,244,196,0.55)_0,transparent_1.2px),radial-gradient(circle_at_92%_16%,rgba(255,244,196,0.65)_0,transparent_1.5px),radial-gradient(circle_at_88%_42%,rgba(255,244,196,0.45)_0,transparent_1px),radial-gradient(circle_at_6%_48%,rgba(255,244,196,0.45)_0,transparent_1.2px),radial-gradient(circle_at_56%_8%,rgba(255,244,196,0.55)_0,transparent_1px)]"
        />

        {/* Gold Crescent Moon (Right side) */}
        <svg
          viewBox="0 0 80 80"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute right-5 top-16 h-16 w-16 sm:right-10 sm:h-20 sm:w-20 drop-shadow-[0_0_16px_rgba(250,226,145,0.55)]"
        >
          <defs>
            <linearGradient id="aqk-sky-moon" x1="10" y1="8" x2="66" y2="70" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fff7cc" />
              <stop offset="55%" stopColor="#f0ca5d" />
              <stop offset="100%" stopColor="#be8e24" />
            </linearGradient>
          </defs>
          <path
            d="M44 10 C25 14 14 31 18 49 C22 65 38 74 55 70 C61 68 66 65 69 61 C56 66 40 60 34 47 C29 34 34 19 46 11 Z"
            fill="url(#aqk-sky-moon)"
          />
          <path
            d="M54 21 L55.4 24.4 L58.8 25.8 L55.4 27.2 L54 30.6 L52.6 27.2 L49.2 25.8 L52.6 24.4 Z"
            fill="#fff7cc"
          />
        </svg>

        {/* Subtle Islamic geometric circle watermark behind progress ring */}
        <svg
          viewBox="0 0 220 220"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[44%] h-64 w-64 -translate-x-1/2 -translate-y-1/2 opacity-[0.14]"
        >
          <g stroke="#e5c158" strokeWidth="1">
            <circle cx="110" cy="110" r="102" />
            <circle cx="110" cy="110" r="82" />
            <rect x="48" y="48" width="124" height="124" />
            <rect x="48" y="48" width="124" height="124" transform="rotate(45 110 110)" />
          </g>
        </svg>

        {/* Gold Mosque Silhouettes on Both Sides */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[68px] left-0 right-0 flex items-end justify-between opacity-95"
        >
          <MosqueSilhouette />
          <MosqueSilhouette mirrored />
        </div>

        {/* Soft bottom horizon band for Sun Arc contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[92px] bg-gradient-to-t from-[#021b12] via-[#042b1e]/92 to-transparent"
        />

        {/* Hero Inner Content */}
        <div className="relative z-10 mx-auto max-w-2xl px-3.5 pt-[max(env(safe-area-inset-top,0px),12px)] sm:px-5">
          {/* Top Bar: App Icon + Title + Settings Gear */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <img
                src="/favicon.png"
                alt=""
                className="h-9 w-9 shrink-0 rounded-xl object-cover ring-1 ring-[#e5c158]/75 shadow-sm"
              />
              <div className="min-w-0">
                <div className="truncate font-serif text-lg font-bold leading-tight text-white sm:text-xl">
                  Al-Quran Kareem
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-serif text-xs italic tracking-wide text-[#f0cf6e]">
                    Prayer Timings
                  </span>
                  <span className="h-px w-10 bg-gradient-to-r from-[#e5c158]/75 to-transparent" />
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Open Settings"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#e5c158]/65 bg-[#083828]/85 text-[#f4d474] shadow-sm transition-colors hover:bg-[#0e4d37] cursor-pointer"
            >
              <Settings className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          {/* Left Info Column + Center Big Gold Progress Circle */}
          <div className="mt-3 flex items-center gap-2.5 sm:gap-5">
            {/* Left Column: City + Real Auto Dates + Button */}
            <div className="flex min-w-0 flex-1 flex-col items-start gap-2 pt-1">
              <button
                type="button"
                onClick={onOpenLocationPicker}
                className="flex max-w-full items-center gap-1.5 text-left text-xs font-semibold text-white transition-colors hover:text-[#f4d474] cursor-pointer sm:text-sm"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#f4d474]" aria-hidden="true" />
                <span className="truncate">
                  {getHomeLocationLabel(location)}
                </span>
              </button>

              <div className="flex items-start gap-1.5 text-left">
                <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#f4d474]" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold leading-snug text-white sm:text-xs">
                    {englishDate}
                  </div>
                  <div className="text-[10px] font-medium leading-snug text-[#f0cf6e]/95 sm:text-[11px]">
                    {hijriDate}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={scrollToTimings}
                className="mt-0.5 inline-flex items-center gap-1.5 rounded-full border border-[#e5c158]/60 bg-[#073324]/85 px-2.5 py-1 text-[10px] font-semibold text-[#f8e196] shadow-sm transition-colors hover:bg-[#0e4d37] cursor-pointer sm:px-3 sm:text-[11px]"
              >
                <Sun className="h-3 w-3 text-[#f4d474]" aria-hidden="true" />
                Aaj Ke Timings
              </button>
            </div>

            {/* Big Gold Progress Circle */}
            <div className="relative flex h-[176px] w-[176px] shrink-0 items-center justify-center sm:h-[208px] sm:w-[208px]">
              <svg
                viewBox="0 0 200 200"
                className="h-full w-full drop-shadow-[0_0_18px_rgba(240,202,93,0.3)]"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="aqk-ring-grad" x1="0" y1="0" x2="200" y2="200" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#fff4c4" />
                    <stop offset="50%" stopColor="#ecc451" />
                    <stop offset="100%" stopColor="#c49425" />
                  </linearGradient>
                  <radialGradient id="aqk-circle-fill" cx="50%" cy="40%" r="60%">
                    <stop offset="0%" stopColor="#0e543d" stopOpacity="0.92" />
                    <stop offset="100%" stopColor="#032116" stopOpacity="0.96" />
                  </radialGradient>
                </defs>

                {/* Inner dark emerald circle */}
                <circle
                  cx="100"
                  cy="100"
                  r="82"
                  fill="url(#aqk-circle-fill)"
                  stroke="#e5c158"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                />

                {/* Outer track ring */}
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="#f4d474"
                  strokeOpacity="0.22"
                  strokeWidth="4.5"
                />

                {/* Dynamic progress ring */}
                <circle
                  cx="100"
                  cy="100"
                  r={radius}
                  fill="none"
                  stroke="url(#aqk-ring-grad)"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  transform="rotate(-90 100 100)"
                />

                {/* Glowing active progress tip */}
                <circle cx={knobX} cy={knobY} r="5.5" fill="#fff6cd" />
              </svg>

              {/* Center Circle Content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center px-3 text-center">
                <span className="text-[9px] font-bold tracking-[0.16em] text-[#f0cf6e] sm:text-[10px]">
                  ◆ AGLI NAMAZ ◆
                </span>

                <div className="mt-0.5 flex items-baseline justify-center gap-1.5">
                  <span className="font-serif text-xl font-bold leading-none text-white sm:text-2xl">
                    {nextInfo.name}
                  </span>
                  <span
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-base leading-none text-[#f4d474] sm:text-lg"
                  >
                    {nextMeta.arabic}
                  </span>
                </div>

                <div className="mt-1 text-xs font-bold text-[#f4d474] tabular-nums sm:text-sm">
                  {formatPrayerTime(schedule.nextPrayerTime)}
                </div>

                <div className="mt-1 h-px w-20 bg-gradient-to-r from-transparent via-[#e5c158]/55 to-transparent" />

                <div className="mt-1 text-[9px] font-medium text-emerald-100/85 sm:text-[10px]">
                  Baqi Waqt
                </div>
                <div className="whitespace-nowrap text-[19px] font-bold leading-none tracking-tight text-white tabular-nums sm:text-[22px]">
                  {schedule.countdownText}
                </div>
                <div className="mt-0.5 text-[8px] font-medium text-[#e8d59a]/85 sm:text-[8.5px]">
                  Hours : Mins : Secs
                </div>

                <div className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-[#e5c158]/55 bg-[#073324]/90 px-2.5 py-0.5 text-[9px] font-semibold text-[#fae399] sm:text-[10px]">
                  <Clock className="h-2.5 w-2.5 text-[#f4d474]" aria-hidden="true" />
                  {nextInfo.name} Tak
                </div>
              </div>
            </div>
          </div>

          {/* Below Circle: Curved Gold Sun Arc with 5 Prayer Points */}
          <div className="mt-3">
            <SunArcTimeline schedule={schedule} />
          </div>
        </div>
      </section>

      {/* ---------- CREAM BACKGROUND PRAYER CARDS ---------- */}
      <section
        ref={cardsSectionRef}
        aria-label="Namaz Timings Cards"
        className="mx-auto max-w-2xl space-y-2.5 px-3 pt-4 sm:px-4"
      >
        {PRAYER_ORDER.map((key) => {
          const info = PRAYER_RAKATS[key];
          const meta = PRAYER_VISUAL_META[key];
          const Icon = meta.Icon;
          const isCurrent = schedule.currentPrayer === key;
          const isNext = schedule.nextPrayer === key;
          const bellOn = azanAlarmEnabled && alarms[key];

          return (
            <div key={key} className="space-y-2.5">
              <div
                className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 transition-all sm:px-4 ${
                  isNext
                    ? 'border-[#e5c158] bg-[var(--dt-card-elevated)] ring-1 ring-[#e5c158]/55 shadow-[0_6px_22px_rgba(229,193,88,0.28)]'
                    : isCurrent
                      ? 'border-[var(--dt-accent-bright)] bg-[var(--dt-card-elevated)] shadow-[0_6px_20px_var(--dt-glow)]'
                      : 'border-[var(--dt-border)] bg-[var(--dt-card)] shadow-[0_3px_10px_rgba(0,0,0,0.2)]'
                }`}
              >
                {/* Left Circular Colored Icon Badge */}
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-sm sm:h-13 sm:w-13 ${meta.iconBg}`}
                  >
                    {key === 'fajr' ? (
                      <img
                        src="/favicon.png"
                        alt=""
                        className="h-9 w-9 rounded-full object-cover shadow-xs"
                      />
                    ) : (
                      <Icon className={`h-6 w-6 ${meta.iconColor}`} aria-hidden="true" />
                    )}
                  </div>

                  {/* Prayer Name, Arabic, Active/Next Badge & Rakats */}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span
                        className={`text-lg font-bold leading-tight sm:text-xl ${
                          isNext ? 'text-[#f8e196]' : 'text-[var(--dt-text-strong)]'
                        }`}
                      >
                        {info.name}
                      </span>
                      <span
                        dir="rtl"
                        lang="ar"
                        className={`font-arabic text-base leading-none sm:text-lg ${
                          isNext ? 'text-[#f4d474]' : 'text-[var(--dt-accent-bright)]'
                        }`}
                      >
                        {meta.arabic}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      {isCurrent && (
                        <div className="inline-flex items-center gap-1 rounded-full bg-[var(--dt-accent)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--dt-text-on-accent)] shadow-xs">
                          <Sun className="h-2.5 w-2.5" aria-hidden="true" />
                          Abhi Chal Rahi Hai
                        </div>
                      )}
                      {isNext && (
                        <div className="inline-flex items-center gap-1 rounded-full border border-[#e5c158]/70 bg-[#e5c158]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#f8e196] shadow-xs">
                          <Clock className="h-2.5 w-2.5 text-[#f4d474]" aria-hidden="true" />
                          Agli Namaz
                        </div>
                      )}
                    </div>

                    <p className="mt-1 text-[11px] font-medium leading-snug text-[var(--dt-text-muted)] sm:text-xs">
                      {meta.rakatLine}
                    </p>
                  </div>
                </div>

                {/* Right Time & Ghanti Toggle Button */}
                <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
                  <span
                    className={`whitespace-nowrap text-base font-bold tabular-nums sm:text-lg ${
                      isNext ? 'text-[#f4d474]' : 'text-[var(--dt-accent-bright)]'
                    }`}
                  >
                    {formatPrayerTime(schedule[key])}
                  </span>

                  <button
                    type="button"
                    onClick={() => onToggleAlarm(key)}
                    aria-label={`${info.name} Ghanti ${bellOn ? 'ON' : 'OFF'}`}
                    aria-pressed={bellOn}
                    className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all active:scale-95 cursor-pointer sm:h-11 sm:w-11 ${
                      bellOn
                        ? 'border-[var(--dt-accent-bright)] bg-[var(--dt-accent)] text-[var(--dt-text-on-accent)] shadow-[0_3px_10px_rgba(0,0,0,0.28)]'
                        : 'border-[var(--dt-border)] bg-[var(--dt-card-alt)] text-[var(--dt-text-muted)] hover:bg-[var(--dt-card-elevated)]'
                    }`}
                  >
                    {bellOn ? (
                      <Bell className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <BellOff className="h-5 w-5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {key === 'fajr' && (
                <div
                  aria-label="Sunrise (Tulu-e-Aftab)"
                  className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-[var(--dt-border)] bg-[var(--dt-card-alt)]/75 px-3.5 py-2.5 sm:px-4"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#ffefc2] to-[#ffd27f] ring-1 ring-[#e5b342]/45">
                      <Sunrise className="h-5 w-5 text-[#b86d00]" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-base font-bold leading-tight text-[var(--dt-text)]">
                          Sunrise
                        </span>
                        <span
                          dir="rtl"
                          lang="ar"
                          className="font-arabic text-sm leading-none text-[var(--dt-accent-bright)]/85"
                        >
                          شروق
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] font-medium leading-snug text-[var(--dt-text-muted)]">
                        Tulu-e-Aftab (Namaz nahi)
                      </p>
                    </div>
                  </div>
                  <span className="whitespace-nowrap text-sm font-bold text-[var(--dt-text)] tabular-nums sm:text-base">
                    {formatPrayerTime(schedule.sunrise)}
                  </span>
                </div>
              )}
            </div>
          );
        })}

        {/* ---------- JUMA SPECIAL DARK GREEN & GOLD CARD ---------- */}
        <div className="relative overflow-hidden rounded-2xl border border-[var(--dt-accent-border)] dt-player-bar px-3.5 py-3.5 text-[var(--dt-text-strong)] shadow-[0_8px_22px_rgba(0,0,0,0.3)] sm:px-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[var(--dt-accent-border)] bg-[var(--dt-card-alt)] text-[var(--dt-accent-bright)] shadow-inner sm:h-13 sm:w-13">
                <Landmark className="h-6 w-6" aria-hidden="true" />
              </div>

              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-bold leading-tight text-[var(--dt-text-strong)] sm:text-xl">
                    Juma
                  </span>
                  <span
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-base leading-none text-[var(--dt-accent-bright)] sm:text-lg"
                  >
                    جمعة
                  </span>
                </div>
                <div className="mt-0.5 text-xs font-semibold text-[var(--dt-text)]">
                  Jummah Ki Namaz
                </div>
                <div className="text-[11px] font-medium text-[var(--dt-text-muted)] tabular-nums">
                  {JUMA_DISPLAY_TIME} · After Dhuhr
                </div>
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <span className="rounded-full border border-[var(--dt-accent-border)] bg-[var(--dt-accent-soft)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--dt-accent-bright)]">
                Special
              </span>
              <div className="flex items-center gap-2.5">
                <span className="whitespace-nowrap text-base font-bold text-[var(--dt-accent-bright)] tabular-nums sm:text-lg">
                  {JUMA_DISPLAY_TIME}
                </span>
                <button
                  type="button"
                  onClick={onToggleJumaAlarm}
                  aria-label={`Juma Ghanti ${jumaAlarmEnabled ? 'ON' : 'OFF'}`}
                  aria-pressed={jumaAlarmEnabled}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border transition-all active:scale-95 cursor-pointer sm:h-11 sm:w-11 ${
                    jumaAlarmEnabled
                      ? 'border-[var(--dt-accent-bright)] bg-[var(--dt-accent)] text-[var(--dt-text-on-accent)] shadow-[0_3px_10px_rgba(0,0,0,0.28)]'
                      : 'border-[var(--dt-border)] bg-[var(--dt-card-alt)] text-[var(--dt-text-muted)]'
                  }`}
                >
                  {jumaAlarmEnabled ? (
                    <Bell className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <BellOff className="h-5 w-5" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ---------- ALERT MODE CHOICE (Azan+Notification / Sirf Notification / Sirf Azan) ---------- */}
        <div className="rounded-2xl border border-[var(--dt-border)] bg-[var(--dt-card)] p-3.5 shadow-sm">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--dt-text-strong)]">
              Namaz Alert Choice
            </span>
            <span className="text-[11px] font-medium text-[var(--dt-text-muted)]">
              Offline Azan tayyar hai
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'both' as const, label: 'Azan + Notification' },
                { id: 'notification' as const, label: 'Sirf Notification' },
                { id: 'azan' as const, label: 'Sirf Azan' },
              ] as const
            ).map((opt) => {
              const selected = alertMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChangeAlertMode(opt.id)}
                  className={`min-h-[38px] rounded-xl px-1.5 py-1.5 text-[11px] font-bold leading-tight transition-all cursor-pointer ${
                    selected
                      ? 'border border-[var(--dt-accent-bright)] bg-[var(--dt-accent)] text-[var(--dt-text-on-accent)] shadow-xs'
                      : 'border border-[var(--dt-border)] bg-[var(--dt-card-alt)] text-[var(--dt-text-muted)] hover:bg-[var(--dt-card-elevated)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ---------- QUICK ACTIONS ROW (City / Qibla / Test Azan) ---------- */}
        <div className="grid grid-cols-3 gap-2 pb-2">
          <button
            type="button"
            onClick={onOpenLocationPicker}
            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[var(--dt-border)] bg-[var(--dt-card)] px-2 text-[11px] font-bold text-[var(--dt-text-strong)] shadow-xs hover:bg-[var(--dt-card-elevated)] cursor-pointer"
          >
            <MapPin className="h-3.5 w-3.5 text-[var(--dt-accent-bright)]" aria-hidden="true" />
            <span className="truncate">{location.name}</span>
          </button>

          <button
            type="button"
            onClick={onOpenQibla}
            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[var(--dt-border)] bg-[var(--dt-card)] px-2 text-[11px] font-bold text-[var(--dt-text-strong)] shadow-xs hover:bg-[var(--dt-card-elevated)] cursor-pointer"
          >
            <Compass className="h-3.5 w-3.5 text-[var(--dt-accent-bright)]" aria-hidden="true" />
            <span>
              Qibla {Math.round(calculateQiblaBearing(location.lat, location.lng))}°
            </span>
          </button>

          <button
            type="button"
            onClick={onTestAzanNow}
            className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[var(--dt-accent-bright)] bg-[var(--dt-accent)] px-2 text-[11px] font-bold text-[var(--dt-text-on-accent)] shadow-xs hover:brightness-105 cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Test Azan</span>
          </button>
        </div>

      </section>
    </div>
  );
}
