import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, MoonStar } from 'lucide-react';
import { getOrdinalSuffix, RAMZAN_DAILY_DUAS } from '../data/ramzanDailyDuas';
import { getHijriDateParts } from '../utils/hijri';

const DAYS = Array.from({ length: 30 }, (_, idx) => idx + 1);

export function RamzanDuaOfTheDay() {
  const todayHijri = useMemo(() => getHijriDateParts(new Date()), []);
  const defaultDay = Math.min(30, Math.max(1, todayHijri.day));

  const [selectedDay, setSelectedDay] = useState<number>(defaultDay);
  const activeDua = RAMZAN_DAILY_DUAS[selectedDay] ?? RAMZAN_DAILY_DUAS[1];
  const isTodayDay = selectedDay === defaultDay;

  const handlePrev = () => {
    setSelectedDay((prev) => (prev > 1 ? prev - 1 : 1));
  };

  const handleNext = () => {
    setSelectedDay((prev) => (prev < 30 ? prev + 1 : 30));
  };

  return (
    <section
      aria-label="Aaj Ki Dua / Dua of the Day"
      className="overflow-hidden rounded-2xl border border-[#d4af37]/45 bg-gradient-to-b from-[#0b3325] to-[#062118] p-5 text-[#f7f4eb] shadow-lg sm:p-6"
    >
      {/* Top Title Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#d4af37]/25 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#d4af37]/40 bg-[#d4af37]/15 text-[#f0cf6e]">
            <MoonStar className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-[#f0cf6e] sm:text-xl">
              Aaj Ki Dua / Dua of the Day
            </h2>
            <p className="text-xs font-medium text-emerald-100/80">
              {getOrdinalSuffix(selectedDay)} Ramzan
              {isTodayDay
                ? todayHijri.month === 9
                  ? ' • Aaj'
                  : ` • Aaj ki Islamic tareekh: ${todayHijri.day} ${todayHijri.monthName}`
                : ''}
            </p>
          </div>
        </div>

        {!isTodayDay && (
          <button
            type="button"
            onClick={() => setSelectedDay(defaultDay)}
            className="rounded-lg border border-[#d4af37]/45 bg-[#d4af37]/15 px-3 py-1.5 text-xs font-semibold text-[#f0cf6e] transition-colors hover:bg-[#d4af37]/25 cursor-pointer"
          >
            Aaj par jayein
          </button>
        )}
      </div>

      {/* Big Arabic Dua */}
      <div className="mt-5 rounded-xl border border-[#d4af37]/20 bg-[#07261b]/80 p-4 sm:p-5">
        <p
          dir="rtl"
          className="font-arabic text-right text-[26px] leading-[2.15] text-[#faf7ee] sm:text-3xl sm:leading-[2.2]"
        >
          {activeDua.arabic}
        </p>

        {/* Divider */}
        <div
          aria-hidden="true"
          className="my-4 h-px w-full bg-gradient-to-r from-transparent via-[#d4af37]/45 to-transparent"
        />

        {/* Urdu Translation */}
        <div className="space-y-1">
          <p className="text-right text-[11px] font-semibold uppercase tracking-wider text-[#d4af37]/85">
            Urdu Tarjuma
          </p>
          <p
            dir="rtl"
            className="font-urdu text-right text-lg leading-[2.1] text-[#f0cf6e] sm:text-xl"
          >
            {activeDua.urdu}
          </p>
        </div>

        {/* English Translation */}
        <div className="mt-4 space-y-1 border-t border-[#d4af37]/15 pt-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#d4af37]/85">
            English Translation
          </p>
          <p className="text-sm leading-relaxed text-emerald-50/90">
            {activeDua.english}
          </p>
        </div>
      </div>

      {/* Previous Day / Next Day Buttons */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handlePrev}
          disabled={selectedDay <= 1}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#d4af37]/40 bg-[#0f3d2c] px-4 text-xs font-bold text-[#f7f4eb] transition-colors hover:bg-[#15513b] disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4 text-[#f0cf6e]" aria-hidden="true" />
          Previous Day
        </button>

        <button
          type="button"
          onClick={handleNext}
          disabled={selectedDay >= 30}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#d4af37]/40 bg-[#0f3d2c] px-4 text-xs font-bold text-[#f7f4eb] transition-colors hover:bg-[#15513b] disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm cursor-pointer"
        >
          Next Day
          <ChevronRight className="h-4 w-4 text-[#f0cf6e]" aria-hidden="true" />
        </button>
      </div>

      {/* 1 to 30 Circular Day Selector Buttons */}
      <div className="mt-5 border-t border-[#d4af37]/20 pt-4">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-xs font-semibold text-emerald-100/85">
            Ramzan Din Select Karein (1 – 30)
          </span>
          <span className="text-xs font-bold text-[#f0cf6e]">
            Day {selectedDay} / 30
          </span>
        </div>

        <div className="grid grid-cols-6 gap-2 sm:grid-cols-10">
          {DAYS.map((day) => {
            const isSelected = day === selectedDay;
            const isToday = day === defaultDay;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                aria-label={`${getOrdinalSuffix(day)} Ramzan ki dua`}
                aria-pressed={isSelected}
                className={`relative mx-auto flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#d4af37] text-[#062118] shadow-md ring-2 ring-[#f0cf6e]/70 scale-105'
                    : isToday
                      ? 'border-2 border-[#f0cf6e] bg-[#144d39] text-[#f0cf6e] hover:bg-[#1b6249]'
                      : 'border border-[#d4af37]/30 bg-white/5 text-emerald-50 hover:border-[#d4af37]/70 hover:bg-[#144d39]'
                }`}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
