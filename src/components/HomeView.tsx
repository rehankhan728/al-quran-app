import { ArrowRight, BookOpen, ChevronRight, CircleDot, Clock, HeartHandshake, Star, X } from 'lucide-react';
import { getHomeLocationLabel } from '../data/cities';
import { getTodayAyat, getTodayHadees } from '../data/dailyContent';
import {
  getKhaasDinDaysLabel,
  getKhaasDinIcon,
  type UpcomingKhaasDin,
} from '../data/khaasDin';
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
  showFeedbackCard?: boolean;
  onOpenFeedback?: () => void;
  onDismissFeedbackCard?: () => void;
  upcomingKhaasDin?: UpcomingKhaasDin;
  onOpenKhaasDin?: () => void;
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
  showFeedbackCard = false,
  onOpenFeedback,
  onDismissFeedbackCard,
  upcomingKhaasDin,
  onOpenKhaasDin,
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
      {/* Hero Section: Theme-aware Mosque Archway, Hanging Lanterns, Bismillah + Dates + Next Prayer */}
      <section className="relative overflow-hidden rounded-2xl border-2 dt-hero-surface shadow-[0_12px_36px_rgba(0,0,0,0.36)] ring-1 ring-inset ring-[var(--dt-border)] transition-colors">
        <img
          src={HERO_IMG}
          alt="Mosque archway with hanging golden lanterns and Islamic geometric pattern"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-40 mix-blend-luminosity"
        />
        {/* Theme-tinted scrim keeping golden lanterns subtle while ensuring crisp readability in all 5 themes */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, color-mix(in srgb, var(--dt-hero-from) 82%, transparent), color-mix(in srgb, var(--dt-hero-via) 68%, transparent), color-mix(in srgb, var(--dt-hero-to) 92%, transparent))',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[6px] rounded-xl border border-[var(--dt-accent-border)]"
        />

        <div className="relative z-10 p-5 sm:p-8 lg:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-3 text-center sm:text-left">
              <p className="font-arabic text-3xl sm:text-4xl lg:text-[42px] leading-relaxed text-[var(--dt-accent-bright)] drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)] text-center sm:text-left">
                بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
              </p>
              <div className="mx-auto max-w-[260px] sm:mx-0">
                <GoldSectionDivider />
              </div>
              <p className="text-sm font-medium tracking-wide text-[var(--dt-text)] drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]">
                Bismillaahir Rahmaanir Raheem
              </p>
              <div className="flex flex-col gap-0.5 pt-1">
                <p className="flex items-center justify-center sm:justify-start gap-2 text-lg sm:text-xl font-bold tracking-wide text-[var(--dt-accent-bright)] drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]">
                  <span aria-hidden="true">🌙</span>
                  <span>{hijriDate}</span>
                </p>
                <p className="text-xs sm:text-sm font-normal text-[var(--dt-text-muted)] drop-shadow-[0_1px_4px_rgba(0,0,0,0.65)]">
                  {englishDate}
                </p>
                {upcomingKhaasDin && onOpenKhaasDin && (
                  <button
                    type="button"
                    onClick={onOpenKhaasDin}
                    className="mt-1.5 inline-flex max-w-full items-center justify-between gap-1.5 self-center sm:self-start rounded-md border border-[var(--dt-accent-border)]/75 bg-black/25 px-2.5 py-1 text-left text-[11px] font-medium leading-tight text-[var(--dt-text)] transition-colors hover:border-[var(--dt-accent-bright)] hover:bg-black/35 cursor-pointer"
                  >
                    <span className="truncate">
                      <span aria-hidden="true" className="mr-1">
                        {getKhaasDinIcon(upcomingKhaasDin.occasion.type)}
                      </span>
                      {upcomingKhaasDin.occasion.hijriLabel}{' '}
                      {upcomingKhaasDin.occasion.title} -{' '}
                      <span className="text-[var(--dt-accent-bright)] font-semibold">
                        {getKhaasDinDaysLabel(upcomingKhaasDin.daysLeft)}
                      </span>
                    </span>
                    <ChevronRight
                      className="h-3 w-3 shrink-0 text-[var(--dt-accent-bright)]"
                      aria-hidden="true"
                    />
                  </button>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('prayer')}
              className="relative flex flex-col items-start overflow-hidden rounded-xl border border-[var(--dt-accent-border)] bg-[var(--dt-card-alt)]/92 px-5 py-4 text-left shadow-[0_8px_24px_rgba(0,0,0,0.4)] ring-1 ring-inset ring-[var(--dt-border)] backdrop-blur-md transition-all hover:border-[var(--dt-accent-bright)] hover:bg-[var(--dt-card-elevated)]/95 sm:min-w-[270px] cursor-pointer"
            >
              <GoldCornerOrnament className="absolute top-1.5 left-1.5 h-3.5 w-3.5 text-[var(--dt-accent-bright)]/65" />
              <GoldCornerOrnament className="absolute bottom-1.5 right-1.5 h-3.5 w-3.5 rotate-180 text-[var(--dt-accent-bright)]/65" />

              <div className="text-xs font-medium tracking-wide text-[var(--dt-text-muted)]">
                Agli Namaz · {getHomeLocationLabel(location)}
              </div>
              <div className="mt-1 flex w-full items-baseline justify-between gap-4">
                <span className="text-2xl font-bold text-[var(--dt-text-strong)] drop-shadow-sm">
                  {nextInfo.name}
                </span>
                <span className="text-lg font-bold text-[var(--dt-accent-bright)] tabular-nums">
                  {formatPrayerTime(schedule.nextPrayerTime)}
                </span>
              </div>
              <div className="mt-2.5 flex w-full items-center justify-between gap-2 border-t border-[var(--dt-border)] pt-2 text-xs text-[var(--dt-text-muted)]">
                <span>Baqi waqt:</span>
                <span className="font-bold text-[var(--dt-accent-bright)] tabular-nums">{schedule.countdownText}</span>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Theme-aware Quick Navigation Cards */}
      <section aria-label="Main sections">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {quickActions.map(({ id, title, subtitle, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              className="group relative flex min-h-[116px] flex-col items-start justify-between overflow-hidden rounded-2xl border border-[var(--dt-border)] bg-[var(--dt-card)] p-5 text-left shadow-[0_6px_18px_rgba(0,0,0,0.22)] ring-1 ring-inset ring-[var(--dt-border)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--dt-accent-border)] hover:bg-[var(--dt-card-elevated)] active:scale-[0.98] cursor-pointer"
            >
              <GoldCornerOrnament className="absolute top-1.5 right-1.5 h-4 w-4 rotate-90 text-[var(--dt-accent)]/60" />
              <GoldCornerOrnament className="absolute bottom-1.5 left-1.5 h-4 w-4 -rotate-90 text-[var(--dt-accent)]/45" />

              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--dt-accent-border)] bg-[var(--dt-card-alt)] text-[var(--dt-accent-bright)] shadow-sm transition-transform duration-200 group-hover:scale-105">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="mt-3">
                <div className="text-lg font-bold leading-tight text-[var(--dt-text-strong)]">
                  {title}
                </div>
                <div className="mt-0.5 text-xs font-medium text-[var(--dt-text-muted)]">
                  {subtitle}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Dismissible Rating aur Feedback Card */}
      {showFeedbackCard && onOpenFeedback && (
        <section aria-label="Rating aur Feedback">
          <div className="relative">
            <button
              type="button"
              onClick={onOpenFeedback}
              className="group relative flex w-full items-center justify-between gap-3 overflow-hidden rounded-2xl border border-[var(--dt-accent-border)] dt-player-bar px-4 py-3.5 text-left shadow-[0_8px_22px_rgba(0,0,0,0.28)] ring-1 ring-inset ring-[var(--dt-border)] transition-all hover:border-[var(--dt-accent-bright)] active:scale-[0.99] cursor-pointer"
            >
              <GoldCornerOrnament className="absolute top-1 left-1 h-3 w-3 text-[var(--dt-accent-bright)]/45" />
              <GoldCornerOrnament className="absolute bottom-1 right-1 h-3 w-3 rotate-180 text-[var(--dt-accent-bright)]/45" />

              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--dt-accent-border)] bg-[var(--dt-card-alt)] text-[var(--dt-accent-bright)] shadow-sm transition-transform group-hover:scale-105">
                  <Star className="h-5 w-5 fill-current" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="truncate text-[15px] font-bold leading-tight text-[var(--dt-text-strong)] sm:text-base">
                    Rating aur Feedback
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-[var(--dt-accent-bright)]">
                    Apni raaye dein
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-0.5 pr-3 text-[var(--dt-accent-bright)]" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className="h-3.5 w-3.5 fill-current"
                  />
                ))}
              </div>
            </button>

            {onDismissFeedbackCard && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDismissFeedbackCard();
                }}
                aria-label="Rating card band karein"
                className="absolute -right-1.5 -top-2.5 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-[var(--dt-accent-border)] bg-[var(--dt-card-alt)] text-[var(--dt-accent-bright)] shadow-md transition-colors hover:bg-[var(--dt-card-elevated)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </section>
      )}

      {/* Continue Reading Shortcut */}
      {lastRead && (
        <section>
          <button
            type="button"
            onClick={() => onContinueReading(lastRead.surahNumber, lastRead.ayahNumber)}
            className="group relative flex w-full items-center justify-between gap-4 overflow-hidden rounded-2xl border border-[var(--dt-accent-border)] dt-player-bar px-5 py-4 text-left text-[var(--dt-text-strong)] shadow-[0_8px_22px_rgba(0,0,0,0.26)] ring-1 ring-inset ring-[var(--dt-border)] transition-all hover:border-[var(--dt-accent-bright)] cursor-pointer"
          >
            <div className="min-w-0">
              <div className="text-xs font-semibold tracking-wide text-[var(--dt-accent-bright)]">
                Continue Reading
              </div>
              <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-base font-bold text-[var(--dt-text-strong)]">
                <span>{lastRead.surahName}</span>
                <span aria-hidden="true" className="text-[var(--dt-accent)]/75">·</span>
                <span className="text-sm font-medium text-[var(--dt-text-muted)] tabular-nums">
                  Ayah {lastRead.ayahNumber}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="hidden font-arabic text-xl text-[var(--dt-accent-bright)] sm:inline">
                {lastRead.surahArabicName}
              </span>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--dt-accent-border)] bg-[var(--dt-accent)] text-[var(--dt-text-on-accent)] shadow-sm transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </button>
        </section>
      )}

      {/* Daily Ayat & Daily Hadees */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2 items-stretch">
        <article className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--dt-border)] bg-[var(--dt-card)] p-6 shadow-[0_6px_20px_rgba(0,0,0,0.22)] ring-1 ring-inset ring-[var(--dt-border)]">
          <GoldCornerOrnament className="absolute top-2 left-2 text-[var(--dt-accent)]/60" />
          <GoldCornerOrnament className="absolute top-2 right-2 rotate-90 text-[var(--dt-accent)]/60" />

          <div className="relative z-10">
            <div className="flex items-baseline justify-between gap-3 px-2">
              <h2 className="text-base font-bold text-[var(--dt-accent-bright)]">
                Roz ki Ayat
              </h2>
              <span className="text-xs font-medium text-[var(--dt-text-muted)]">
                {todayAyat.reference}
              </span>
            </div>

            <div className="my-3">
              <GoldSectionDivider />
            </div>

            <p className="font-arabic scalable-arabic mt-3 text-[var(--dt-text-strong)]">
              {todayAyat.arabic}
            </p>
            <p className="scalable-roman mt-3 font-semibold text-[var(--dt-accent-bright)]">
              {todayAyat.roman}
            </p>
            <p className="font-urdu scalable-urdu mt-3 text-[var(--dt-text)]">
              {todayAyat.urdu}
            </p>
          </div>

          <div className="relative z-10 mt-5 border-t border-[var(--dt-border)] pt-4">
            <button
              type="button"
              onClick={() => onContinueReading(todayAyat.surahNumber, todayAyat.ayahNumber)}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-bold text-[var(--dt-accent-bright)] transition-colors hover:opacity-85 cursor-pointer"
            >
              Poori Surah parhein
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </article>

        <article className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[var(--dt-border)] bg-[var(--dt-card)] p-6 shadow-[0_6px_20px_rgba(0,0,0,0.22)] ring-1 ring-inset ring-[var(--dt-border)]">
          <GoldCornerOrnament className="absolute top-2 left-2 text-[var(--dt-accent)]/60" />
          <GoldCornerOrnament className="absolute top-2 right-2 rotate-90 text-[var(--dt-accent)]/60" />

          <div className="relative z-10">
            <div className="flex items-baseline justify-between gap-3 px-2">
              <h2 className="text-base font-bold text-[var(--dt-accent-bright)]">
                Roz ki Hadees
              </h2>
              <span className="text-xs font-medium text-[var(--dt-text-muted)]">
                {todayHadees.reference}
              </span>
            </div>

            <div className="my-3">
              <GoldSectionDivider />
            </div>

            <p className="font-arabic scalable-arabic mt-3 text-[var(--dt-text-strong)]">
              {todayHadees.arabic}
            </p>
            <p className="scalable-roman mt-3 font-semibold text-[var(--dt-accent-bright)]">
              {todayHadees.roman}
            </p>
            <p className="font-urdu scalable-urdu mt-3 text-[var(--dt-text)]">
              {todayHadees.urdu}
            </p>
          </div>

          <div className="relative z-10 mt-5 border-t border-[var(--dt-border)] pt-4 text-xs font-medium text-[var(--dt-text-muted)]">
            Rozana nai Ayat aur Hadees offline dastiyab
          </div>
        </article>
      </section>
    </div>
  );
}
