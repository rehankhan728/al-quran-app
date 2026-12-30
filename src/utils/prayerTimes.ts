import {
  CalculationMethod,
  Coordinates,
  Madhab,
  PrayerTimes,
} from 'adhan';
import type { AzanTradition, CityLocation, PrayerKey } from '../types';

export interface ComputedPrayerSchedule {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
  juma: Date; // Friday congregational time (aligns with Dhuhr)
  currentPrayer: PrayerKey | null;
  nextPrayer: PrayerKey;
  nextPrayerTime: Date;
  countdownText: string;
  countdownHM: string;
  progressRatio: number; // 0..1 progress elapsed between current prayer and next prayer
}

export function computePrayerTimes(
  location: CityLocation,
  tradition: AzanTradition,
  now: Date = new Date()
): ComputedPrayerSchedule {
  const coordinates = new Coordinates(location.lat, location.lng);

  let params = CalculationMethod.Karachi();
  if (tradition === 'shia') {
    params = CalculationMethod.Tehran();
  } else if (location.defaultMethod === 'UmmAlQura') {
    params = CalculationMethod.UmmAlQura();
  } else if (location.defaultMethod === 'ISNA') {
    params = CalculationMethod.NorthAmerica();
  } else if (location.defaultMethod === 'MWL') {
    params = CalculationMethod.MuslimWorldLeague();
  } else if (location.defaultMethod === 'Tehran') {
    params = CalculationMethod.Karachi();
  }

  // Hanafi Asr for South Asia Karachi default, Shafi otherwise
  params.madhab =
    tradition === 'sunni' && (!location.defaultMethod || location.defaultMethod === 'Karachi')
      ? Madhab.Hanafi
      : Madhab.Shafi;

  const todayTimes = new PrayerTimes(coordinates, now, params);

  const ordered: { key: PrayerKey; time: Date }[] = [
    { key: 'fajr', time: todayTimes.fajr },
    { key: 'dhuhr', time: todayTimes.dhuhr },
    { key: 'asr', time: todayTimes.asr },
    { key: 'maghrib', time: todayTimes.maghrib },
    { key: 'isha', time: todayTimes.isha },
  ];

  // Determine current active prayer, previous start time, and next upcoming prayer
  let currentPrayer: PrayerKey | null = null;
  let currentPrayerTime: Date;
  let nextPrayer: PrayerKey = 'fajr';
  let nextPrayerTime: Date;

  const nowMs = now.getTime();
  const upcoming = ordered.find((p) => p.time.getTime() > nowMs);

  if (upcoming) {
    nextPrayer = upcoming.key;
    nextPrayerTime = upcoming.time;
    const idx = ordered.findIndex((p) => p.key === upcoming.key);
    if (idx > 0) {
      currentPrayer = ordered[idx - 1].key;
      currentPrayerTime = ordered[idx - 1].time;
    } else {
      currentPrayer = 'isha';
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayTimes = new PrayerTimes(coordinates, yesterday, params);
      currentPrayerTime = yesterdayTimes.isha;
    }
  } else {
    // Past Isha -> next is tomorrow's Fajr
    currentPrayer = 'isha';
    currentPrayerTime = todayTimes.isha;
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowTimes = new PrayerTimes(coordinates, tomorrow, params);
    nextPrayer = 'fajr';
    nextPrayerTime = tomorrowTimes.fajr;
  }

  const totalSpan = Math.max(1, nextPrayerTime.getTime() - currentPrayerTime.getTime());
  const elapsed = Math.min(totalSpan, Math.max(0, nowMs - currentPrayerTime.getTime()));
  const progressRatio = Math.min(1, Math.max(0, elapsed / totalSpan));

  const remainingMs = Math.max(0, nextPrayerTime.getTime() - nowMs);
  const diffSec = remainingMs > 0 ? Math.ceil(remainingMs / 1000) : 0;
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  const countdownText = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const countdownHM = `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;

  return {
    fajr: todayTimes.fajr,
    sunrise: todayTimes.sunrise,
    dhuhr: todayTimes.dhuhr,
    asr: todayTimes.asr,
    maghrib: todayTimes.maghrib,
    isha: todayTimes.isha,
    juma: todayTimes.dhuhr,
    currentPrayer,
    nextPrayer,
    nextPrayerTime,
    countdownText,
    countdownHM,
    progressRatio,
  };
}

export function formatPrayerTime(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export const PRAYER_ORDER: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
