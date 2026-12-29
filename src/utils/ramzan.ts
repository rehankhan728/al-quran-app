import type { AzanTradition, CityLocation } from '../types';
import { getHijriDateParts } from './hijri';
import { computePrayerTimes, formatPrayerTime } from './prayerTimes';

export interface RamadanTimetableRow {
  day: number;
  date: Date;
  dateLabel: string;
  weekdayShort: string;
  sehriEnd: Date;
  sehriLabel: string;
  iftari: Date;
  iftariLabel: string;
  isToday: boolean;
}

export interface RamadanCountdownInfo {
  label: string;
  sublabel: string;
  targetTime: Date;
  remainingMs: number;
  formattedHMS: string;
  isFastingNow: boolean;
  fastingRemainingHMS: string;
}

export function formatCountdownHMS(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function toTimeInputValue(date: Date): string {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

export function parseTimeInputToDate(baseDate: Date, hhmm: string): Date | null {
  const match = hhmm.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  if (!Number.isFinite(h) || !Number.isFinite(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return null;
  }
  const d = new Date(baseDate);
  d.setHours(h, m, 0, 0);
  return d;
}

// Pakistan expected Ramadan 1448 AH start: 9 February 2027 (Tuesday) -> 30 Ramzan: 10 March 2027 (Wednesday)
const PAKISTAN_RAMADAN_1448_START = { year: 2027, monthIndex: 1, day: 9 }; // Feb = 1
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function findRamadanStartDate(now: Date = new Date()): {
  startDate: Date;
  isCurrentlyRamadan: boolean;
  currentRamadanDay: number;
  daysUntilRamadan: number;
  ramadanYearAH: number;
} {
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
  const ramadan1448Start = new Date(
    PAKISTAN_RAMADAN_1448_START.year,
    PAKISTAN_RAMADAN_1448_START.monthIndex,
    PAKISTAN_RAMADAN_1448_START.day,
    12,
    0,
    0
  );
  const ramadan1448End = new Date(
    PAKISTAN_RAMADAN_1448_START.year,
    PAKISTAN_RAMADAN_1448_START.monthIndex,
    PAKISTAN_RAMADAN_1448_START.day + 29,
    12,
    0,
    0
  );

  // Use Pakistan expected Ramadan 1448 AH window (until 30 Ramzan / 10 March 2027)
  if (todayMidnight.getTime() <= ramadan1448End.getTime()) {
    const utcToday = Date.UTC(todayMidnight.getFullYear(), todayMidnight.getMonth(), todayMidnight.getDate());
    const utcStart = Date.UTC(ramadan1448Start.getFullYear(), ramadan1448Start.getMonth(), ramadan1448Start.getDate());
    const diffDays = Math.round((utcToday - utcStart) / MS_PER_DAY);

    if (diffDays >= 0 && diffDays < 30) {
      return {
        startDate: ramadan1448Start,
        isCurrentlyRamadan: true,
        currentRamadanDay: diffDays + 1,
        daysUntilRamadan: 0,
        ramadanYearAH: 1448,
      };
    }

    return {
      startDate: ramadan1448Start,
      isCurrentlyRamadan: false,
      currentRamadanDay: 1,
      daysUntilRamadan: Math.max(0, -diffDays),
      ramadanYearAH: 1448,
    };
  }

  // Dynamic fallback for years after Ramadan 1448 AH
  const todayHijri = getHijriDateParts(todayMidnight);

  if (todayHijri.month === 9) {
    const start = new Date(todayMidnight);
    start.setDate(start.getDate() - (todayHijri.day - 1));
    return {
      startDate: start,
      isCurrentlyRamadan: true,
      currentRamadanDay: todayHijri.day,
      daysUntilRamadan: 0,
      ramadanYearAH: todayHijri.year,
    };
  }

  // Scan forward day-by-day (up to 370 days) to find the real upcoming 1st Ramadan
  for (let offset = 1; offset <= 370; offset++) {
    const candidate = new Date(todayMidnight);
    candidate.setDate(candidate.getDate() + offset);
    const parts = getHijriDateParts(candidate);
    if (parts.month === 9 && parts.day === 1) {
      return {
        startDate: candidate,
        isCurrentlyRamadan: false,
        currentRamadanDay: 1,
        daysUntilRamadan: offset,
        ramadanYearAH: parts.year,
      };
    }
  }

  return {
    startDate: todayMidnight,
    isCurrentlyRamadan: false,
    currentRamadanDay: Math.min(30, Math.max(1, todayHijri.day)),
    daysUntilRamadan: 0,
    ramadanYearAH: todayHijri.year,
  };
}

export function buildRamadanTimetable(
  location: CityLocation,
  namazMethod: AzanTradition,
  now: Date = new Date()
): {
  rows: RamadanTimetableRow[];
  isCurrentlyRamadan: boolean;
  currentRamadanDay: number;
  daysUntilRamadan: number;
  ramadanYearAH: number;
} {
  const { startDate, isCurrentlyRamadan, currentRamadanDay, daysUntilRamadan, ramadanYearAH } =
    findRamadanStartDate(now);

  const dateFmt = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
  });
  const weekdayFmt = new Intl.DateTimeFormat('en-GB', { weekday: 'short' });

  const todayY = now.getFullYear();
  const todayM = now.getMonth();
  const todayD = now.getDate();

  const rows: RamadanTimetableRow[] = [];
  for (let day = 1; day <= 30; day++) {
    const date = new Date(
      startDate.getFullYear(),
      startDate.getMonth(),
      startDate.getDate() + (day - 1),
      12,
      0,
      0
    );
    const times = computePrayerTimes(location, namazMethod, date);

    const isToday =
      isCurrentlyRamadan &&
      date.getFullYear() === todayY &&
      date.getMonth() === todayM &&
      date.getDate() === todayD;

    rows.push({
      day,
      date,
      dateLabel: dateFmt.format(date),
      weekdayShort: weekdayFmt.format(date),
      sehriEnd: times.fajr,
      sehriLabel: formatPrayerTime(times.fajr),
      iftari: times.maghrib,
      iftariLabel: formatPrayerTime(times.maghrib),
      isToday,
    });
  }

  return {
    rows,
    isCurrentlyRamadan,
    currentRamadanDay,
    daysUntilRamadan,
    ramadanYearAH,
  };
}

export function computeRamadanCountdown(
  location: CityLocation,
  namazMethod: AzanTradition,
  now: Date
): RamadanCountdownInfo {
  const todaySchedule = computePrayerTimes(location, namazMethod, now);
  const nowMs = now.getTime();
  const sehriMs = todaySchedule.fajr.getTime();
  const iftariMs = todaySchedule.maghrib.getTime();

  if (nowMs < sehriMs) {
    const diff = sehriMs - nowMs;
    const totalFastMs = Math.max(0, iftariMs - sehriMs);
    return {
      label: 'Sehri End in',
      sublabel: 'Aaj ka roza shuru hone wala hai',
      targetTime: todaySchedule.fajr,
      remainingMs: diff,
      formattedHMS: formatCountdownHMS(diff),
      isFastingNow: false,
      fastingRemainingHMS: formatCountdownHMS(totalFastMs),
    };
  }

  if (nowMs >= sehriMs && nowMs < iftariMs) {
    const diff = iftariMs - nowMs;
    return {
      label: 'Iftari in',
      sublabel: 'Roza baqi waqt (Fasting remaining)',
      targetTime: todaySchedule.maghrib,
      remainingMs: diff,
      formattedHMS: formatCountdownHMS(diff),
      isFastingNow: true,
      fastingRemainingHMS: formatCountdownHMS(diff),
    };
  }

  // After Iftari -> count down to tomorrow's Sehri End (Fajr)
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowSchedule = computePrayerTimes(location, namazMethod, tomorrow);
  const diff = Math.max(0, tomorrowSchedule.fajr.getTime() - nowMs);
  return {
    label: 'Agli Sehri in',
    sublabel: 'Kal ke roze ki tayyari',
    targetTime: tomorrowSchedule.fajr,
    remainingMs: diff,
    formattedHMS: formatCountdownHMS(diff),
    isFastingNow: false,
    fastingRemainingHMS: '00:00:00',
  };
}
