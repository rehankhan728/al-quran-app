import { ArrowRight, BookOpen, CircleDot, Clock, HeartHandshake } from 'lucide-react';
import { getTodayAyat, getTodayHadees } from '../data/dailyContent';
import { PRAYER_RAKATS } from '../data/azanTexts';
import type { CityLocation, LastRead, TabId } from '../types';
import { formatEnglishDate, formatHijriDate } from '../utils/hijri';
import { formatPrayerTime, type ComputedPrayerSchedule } from '../utils/prayerTimes';

interface HomeViewProps {
  now: Date;
  location: CityLocation;
  schedule: ComputedPrayerSchedule;
  lastRead: LastRead | null;
  onNavigate: (tab: TabId) => void;
  onContinueReading: (surahNumber: number, ayahNumber?: number) => void;
}

const HERO_IMG = '/src/assets/images/royal_emerald_mosque_hero_1798068534058.jpg';

function GoldCornerOrnament({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 28 28"
      className={`pointer-events-none h-5 w-5 text-[#c89d2c]/65 dark:text-[#d4af37]/55 ${className}`}
      fill="none"
    >
      <path d="M2 2H18M2 2V18" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6 6H13M6 6V13" stroke="currentColor" strokeWidth="1" />
      <circle cx="6" cy="6" r="1.4" fill="currentColor" />
    </svg>
  );
}

function GoldSectionDivider() {
  return (
    <div aria-hidden="true" className="flex items-center justify-center gap-2.5 py-1">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#d4af37]/65" />
      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5 text-[#d4af37]" fill="currentColor">
        <path d="M10 1l2.4 6.6L19 10l-6.6 2.4L10 19l-2.4-6.6L1 10l6.6-2.4L10 1z" />
      </svg>
      <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#d4af37]/65" />
    </div>
  );
}

export function HomeView({
  now,
  location,
  schedule,
  lastRead,
  onNavigate,
  onContinueReading,
}: HomeViewProps) {
  const hijriDate = formatHijriDate(now);
  const englishDate = formatEnglishDate(now);
  const todayAyat = getTodayAyat(now);
  const todayHadees = getTodayHadees(now);
  const nextInfo = PRAYER_RAKATS[schedule.nextPrayer];

  const quickActions: { id: TabId; title: string; subtitle: string; icon: typeof BookOpen }[] = [
    { id: 'quran', title: 'Quran', subtitle: '114 Surahs · Tarjuma', icon: BookOpen },
    { id: 'duas', title: 'Duas', subtitle: 'Daily & Dua-e-Faraj', icon: HeartHandshake },
    { id: 'tasbeeh', title: 'Tasbeeh', subtitle: '33 / 100 Counter', icon: CircleDot },
    { id: 'prayer', title: 'Prayer', subtitle: 'Times & Azan Alarm', icon: Clock },
  ];

  return (
    <div className="space-y-6 pb-8">
      {/* Hero Section: Royal Emerald, Hanging Lanterns, Mosque Silhouette, Bismillah + Dates + Next Prayer */}
      <section className="relative overflow-hidden rounded-2xl border-2 border-[#d4af37]/80 bg-[#042016] text-white shadow-[0_12px_36px_rgba(4,32,22,0.34)] ring-1 ring-inset ring-[#f5dc8b]/30">
        <img
          src={HERO_IMG}
          alt="Royal emerald mosque archway with hanging golden lanterns and Islamic geometric pattern"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-95"
        />
        {/* Subtle scrim to keep hanging lanterns & golden mosque domes bright while guaranteeing crisp text contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#031c13]/65 via-[#042016]/45 to-[#031911]/82"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[6px] rounded-xl border border-[#e7c765]/35"
        />

        <div className="relative z-10 p-5 sm:p-8 lg:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3 text-center sm:text-left">
              <p className="font-arabic text-3xl sm:text-4xl lg:text-[42px] leading-relaxed text-[#f7e2a0] drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)] text-center sm:text-left">
                بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
              </p>
              <div className="mx-auto max-w-[260px] sm:mx-0">
                <GoldSectionDivider />
              </div>
              <p className="text-sm font-medium tracking-wide text-[#f4ebd0] drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]">
                Bismillaahir Rahmaanir Raheem
              </p>
              <div className="flex flex-col gap-0.5 pt-1">
                <p className="flex items-center justify-center sm:justify-start gap-2 text-lg sm:text-xl font-bold tracking-wide text-[#f2cf66] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
                  <span aria-hidden="true">🌙</span>
                  <span>{hijriDate}</span>
                </p>
                <p className="text-xs sm:text-sm font-normal text-[#e9e0c6]/95 drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
                  {englishDate}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('prayer')}
              className="relative flex flex-col items-start overflow-hidden rounded-xl border border-[#d4af37]/75 bg-gradient-to-b from-[#073122]/90 to-[#041d14]/92 px-5 py-4 text-left shadow-[0_8px_24px_rgba(0,0,0,0.4)] ring-1 ring-inset ring-[#f3d982]/25 backdrop-blur-md transition-all hover:border-[#f0cf6e] hover:from-[#0a3c2b]/95 sm:min-w-[270px] cursor-pointer"
            >
              <GoldCornerOrnament className="absolute top-1.5 left-1.5 h-3.5 w-3.5 text-[#f0cf6e]/55" />
              <GoldCornerOrnament className="absolute bottom-1.5 right-1.5 h-3.5 w-3.5 rotate-180 text-[#f0cf6e]/55" />

              <div className="text-xs font-medium tracking-wide text-[#e8d59a]">
                Agli Namaz · {location.name}
              </div>
              <div className="mt-1 flex w-full items-baseline justify-between gap-4">
                <span className="text-2xl font-bold text-[#fff8e4] drop-shadow-sm">
                  {nextInfo.name}
                </span>
                <span className="text-lg font-bold text-[#f2cf66] tabular-nums">
                  {formatPrayerTime(schedule.nextPrayerTime)}
                </span>
              </div>
              <div className="mt-2.5 flex w-full items-center justify-between gap-2 border-t border-[#d4af37]/30 pt-2 text-xs text-[#e9dfc0]">
                <span>Baqi waqt:</span>
                <span className="font-bold text-[#f5da80] tabular-nums">{schedule.countdownText}</span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Royal Cream, Emerald & Gold Quick Navigation Cards */}
      <section aria-label="Main sections">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {quickActions.map(({ id, title, subtitle, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className="group relative flex min-h-[116px] flex-col items-start justify-between overflow-hidden rounded-2xl border border-[#c99e2e]/65 bg-gradient-to-b from-[#fffdf7] via-[#fbf5e6] to-[#f4ead0] p-5 text-left shadow-[0_6px_18px_rgba(7,46,32,0.08)] ring-1 ring-inset ring-[#d4af37]/20 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#b98a1c] hover:shadow-[0_10px_24px_rgba(12,68,48,0.16)] active:scale-[0.98] dark:border-[#d4af37]/45 dark:from-[#0b3526] dark:via-[#08291e] dark:to-[#062017] dark:hover:border-[#f0cf6e]/80 cursor-pointer"
            >
              <GoldCornerOrnament className="absolute top-1.5 right-1.5 h-4 w-4 rotate-90" />
              <GoldCornerOrnament className="absolute bottom-1.5 left-1.5 h-4 w-4 -rotate-90 opacity-60" />

              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#d4af37]/80 bg-gradient-to-br from-[#0e4a35] to-[#052419] text-[#f4d474] shadow-sm transition-transform duration-200 group-hover:scale-105 group-hover:shadow-[0_0_12px_rgba(212,175,55,0.4)]">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="mt-3">
                <div className="text-lg font-bold leading-tight text-[#073323] dark:text-[#f2cf66]">
                  {title}
                </div>
                <div className="mt-0.5 text-xs font-medium text-[#4c6152] dark:text-emerald-100/80">
                  {subtitle}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Continue Reading Shortcut */}
      {lastRead && (
        <section>
          <button
            type="button"
            onClick={() => onContinueReading(lastRead.surahNumber, lastRead.ayahNumber)}
            className="group relative flex w-full items-center justify-between gap-4 overflow-hidden rounded-2xl border border-[#d4af37]/75 bg-gradient-to-r from-[#06281c] via-[#0a3c2b] to-[#06281c] px-5 py-4 text-left text-[#faf3e1] shadow-[0_8px_22px_rgba(4,32,22,0.22)] ring-1 ring-inset ring-[#f3d982]/25 transition-all hover:border-[#f0cf6e] cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold tracking-wide text-[#f0cf6e]">
                Continue Reading
              </div>
              <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-base font-bold text-[#fff8e4]">
                <span>{lastRead.surahName}</span>
                <span aria-hidden="true" className="text-[#d4af37]/70">·</span>
                <span className="text-sm font-medium text-[#e9dfc0] tabular-nums">
                  Ayah {lastRead.ayahNumber}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="hidden font-arabic text-xl text-[#f2cf66] sm:inline">
                {lastRead.surahArabicName}
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#f5dc8b]/70 bg-gradient-to-br from-[#d4af37] to-[#b58a1c] text-[#052419] shadow-sm transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </button>
        </section>
      )}

      {/* Daily Ayat & Daily Hadees */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2 items-stretch">
        <article className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#c99e2e]/60 bg-gradient-to-b from-[#fffdf7] to-[#f7eed7] p-6 shadow-[0_6px_20px_rgba(7,46,32,0.08)] ring-1 ring-inset ring-[#d4af37]/18 dark:border-[#d4af37]/40 dark:from-[#0b3325] dark:to-[#062118]">
          <GoldCornerOrnament className="absolute top-2 left-2" />
          <GoldCornerOrnament className="absolute top-2 right-2 rotate-90" />

          <div className="relative z-10">
            <div className="flex items-baseline justify-between gap-3 px-2">
              <h2 className="text-base font-bold text-[#073323] dark:text-[#f2cf66]">
                Roz ki Ayat
              </h2>
              <span className="text-xs font-medium text-[#7b6226] dark:text-[#e6cf87]">
                {todayAyat.reference}
              </span>
            </div>

            <div className="my-3">
              <GoldSectionDivider />
            </div>

            <p className="font-arabic scalable-arabic mt-3 text-[#06261a] dark:text-[#faf5e6]">
              {todayAyat.arabic}
            </p>
            <p className="scalable-roman mt-3 font-semibold text-[#0b5239] dark:text-[#f0cf6e]">
              {todayAyat.roman}
            </p>
            <p className="font-urdu scalable-urdu mt-3 text-[#223c2f] dark:text-emerald-50/90">
              {todayAyat.urdu}
            </p>
          </div>

          <div className="relative z-10 mt-5 border-t border-[#d4af37]/30 pt-4">
            <button
              type="button"
              onClick={() => onContinueReading(todayAyat.surahNumber, todayAyat.ayahNumber)}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-bold text-[#0b4d36] transition-colors hover:text-[#8f6c16] dark:text-[#f0cf6e] dark:hover:text-[#f9e39d] cursor-pointer"
            >
              Poori Surah parhein
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </article>

        <article className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#c99e2e]/60 bg-gradient-to-b from-[#fffdf7] to-[#f7eed7] p-6 shadow-[0_6px_20px_rgba(7,46,32,0.08)] ring-1 ring-inset ring-[#d4af37]/18 dark:border-[#d4af37]/40 dark:from-[#0b3325] dark:to-[#062118]">
          <GoldCornerOrnament className="absolute top-2 left-2" />
          <GoldCornerOrnament className="absolute top-2 right-2 rotate-90" />

          <div className="relative z-10">
            <div className="flex items-baseline justify-between gap-3 px-2">
              <h2 className="text-base font-bold text-[#073323] dark:text-[#f2cf66]">
                Roz ki Hadees
              </h2>
              <span className="text-xs font-medium text-[#7b6226] dark:text-[#e6cf87]">
                {todayHadees.reference}
              </span>
            </div>

            <div className="my-3">
              <GoldSectionDivider />
            </div>

            <p className="font-arabic scalable-arabic mt-3 text-[#06261a] dark:text-[#faf5e6]">
              {todayHadees.arabic}
            </p>
            <p className="scalable-roman mt-3 font-semibold text-[#0b5239] dark:text-[#f0cf6e]">
              {todayHadees.roman}
            </p>
            <p className="font-urdu scalable-urdu mt-3 text-[#223c2f] dark:text-emerald-50/90">
              {todayHadees.urdu}
            </p>
          </div>

          <div className="relative z-10 mt-5 border-t border-[#d4af37]/30 pt-4 text-xs font-medium text-[#5c5338] dark:text-emerald-100/75">
            Rozana nai Ayat aur Hadees offline dastiyab
          </div>
        </article>
      </section>
    </div>
  );
}
