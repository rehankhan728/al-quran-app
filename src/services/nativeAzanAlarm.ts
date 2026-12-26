import { Capacitor, registerPlugin } from '@capacitor/core';
import { PRAYER_RAKATS } from '../data/azanTexts';
import { getDefaultMoazanForTradition, getMoazanById } from '../data/moazans';
import type {
  AzanTradition,
  MoazanId,
  PrayerAlarmSettings,
  PrayerKey,
  RamzanAlarmSettings,
} from '../types';
import { type ComputedPrayerSchedule, PRAYER_ORDER } from '../utils/prayerTimes';
import { parseTimeInputToDate } from '../utils/ramzan';

export interface NativeAlarmItemPayload {
  key: PrayerKey | 'sehri' | 'iftari';
  name: string;
  hour: number;
  minute: number;
  triggerAtMs: number;
  enabled: boolean;
  tradition: AzanTradition;
  azanUrl: string;
  fallbackUrl: string;
  assetFileName?: string;
}

export interface NativeAlarmStatus {
  canScheduleExactAlarms: boolean;
  notificationsGranted: boolean;
  ignoringBatteryOptimizations?: boolean;
  isRinging: boolean;
  ringingPrayer: string | null;
}

interface AzanAlarmPluginInterface {
  canScheduleExactAlarms(): Promise<{ granted: boolean }>;
  getAlarmStatus(): Promise<NativeAlarmStatus>;
  requestExactAlarmPermission(): Promise<{ granted: boolean }>;
  requestIgnoreBatteryOptimizations(): Promise<{ granted: boolean }>;
  openAppBackgroundSettings(): Promise<void>;
  requestNotificationPermission(): Promise<{ granted: boolean }>;
  schedulePrayerAlarms(options: {
    alarms: NativeAlarmItemPayload[];
  }): Promise<{ scheduled: number; canScheduleExactAlarms: boolean }>;
  scheduleTestAlarm(options: {
    delaySeconds: number;
    prayerKey: string;
    prayerName: string;
    tradition: AzanTradition;
    azanUrl: string;
    fallbackUrl: string;
    assetFileName?: string;
  }): Promise<{ scheduled: boolean; delaySeconds: number; canScheduleExactAlarms: boolean }>;
  cancelAllAlarms(): Promise<void>;
  stopAzan(): Promise<void>;
}

const AzanAlarm = registerPlugin<AzanAlarmPluginInterface>('AzanAlarm');

// Verified direct MP3 links (HTTP 206, audio/mpeg, valid ID3 MP3)
const NATIVE_SUNNI_AZAN =
  'https://archive.org/download/adhan.notifications/Nasser_al_Qatami_Adhan.mp3';
const NATIVE_FAJR_AZAN =
  'https://archive.org/download/adhan.notifications/Mishary_Rashid_al_Afasy_Fajr_Adhan.mp3';
const NATIVE_SHIA_AZAN =
  'https://archive.org/download/azan_shia/Azan/azan_moazenzadeh.mp3';
const NATIVE_SHIA_FALLBACK =
  'https://praytimes.org/audio/adhan/Shia/Kazem-Zadeh.mp3';

function getUrlsFor(tradition: AzanTradition, prayer: PrayerKey) {
  if (tradition === 'shia') {
    return { azanUrl: NATIVE_SHIA_AZAN, fallbackUrl: NATIVE_SHIA_FALLBACK };
  }
  if (prayer === 'fajr') {
    return { azanUrl: NATIVE_FAJR_AZAN, fallbackUrl: NATIVE_SUNNI_AZAN };
  }
  return { azanUrl: NATIVE_SUNNI_AZAN, fallbackUrl: NATIVE_FAJR_AZAN };
}

export function isNativeAndroidApp(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';
}

export async function getNativeAlarmStatus(): Promise<NativeAlarmStatus | null> {
  if (!isNativeAndroidApp()) return null;
  try {
    return await AzanAlarm.getAlarmStatus();
  } catch {
    return null;
  }
}

export async function requestNativeExactAlarmPermission(): Promise<boolean> {
  if (!isNativeAndroidApp()) return true;
  try {
    const res = await AzanAlarm.requestExactAlarmPermission();
    return Boolean(res.granted);
  } catch {
    return false;
  }
}

export async function requestNativeNotificationPermission(): Promise<boolean> {
  if (!isNativeAndroidApp()) return true;
  try {
    const res = await AzanAlarm.requestNotificationPermission();
    return Boolean(res.granted);
  } catch {
    return false;
  }
}

export async function requestNativeBatteryUnrestricted(): Promise<boolean> {
  if (!isNativeAndroidApp()) return true;
  try {
    const res = await AzanAlarm.requestIgnoreBatteryOptimizations();
    return Boolean(res.granted);
  } catch {
    return false;
  }
}

export async function openNativeAppBackgroundSettings(): Promise<void> {
  if (!isNativeAndroidApp()) return;
  try {
    await AzanAlarm.openAppBackgroundSettings();
  } catch {
    // ignore
  }
}

export async function syncNativePrayerAlarms(params: {
  schedule: ComputedPrayerSchedule;
  alarms: PrayerAlarmSettings;
  masterEnabled: boolean;
  tradition: AzanTradition;
  ramzanAlarms?: RamzanAlarmSettings;
  moazanId?: MoazanId;
}): Promise<{ scheduled: number; canScheduleExactAlarms: boolean } | null> {
  if (!isNativeAndroidApp()) return null;
  const { schedule, alarms, masterEnabled, tradition, ramzanAlarms, moazanId } = params;
  const selectedMoazan = getMoazanById(moazanId ?? getDefaultMoazanForTradition(tradition));
  const now = new Date();
  const nowMs = now.getTime();

  const items: NativeAlarmItemPayload[] = PRAYER_ORDER.map((key) => {
    const t = schedule[key];
    const nextTrigger = new Date(t);
    if (nextTrigger.getTime() <= nowMs + 1000) {
      nextTrigger.setDate(nextTrigger.getDate() + 1);
    }
    const { azanUrl, fallbackUrl } = getUrlsFor(tradition, key);
    return {
      key,
      name: PRAYER_RAKATS[key].name,
      hour: nextTrigger.getHours(),
      minute: nextTrigger.getMinutes(),
      triggerAtMs: nextTrigger.getTime(),
      enabled: masterEnabled && Boolean(alarms[key]),
      tradition,
      azanUrl,
      fallbackUrl,
      assetFileName: selectedMoazan.assetFileName,
    };
  });

  if (ramzanAlarms) {
    const sehriBase =
      (ramzanAlarms.sehriCustomTime
        ? parseTimeInputToDate(now, ramzanAlarms.sehriCustomTime)
        : null) ?? schedule.fajr;
    const sehriNext = new Date(sehriBase);
    if (sehriNext.getTime() <= nowMs + 1000) {
      sehriNext.setDate(sehriNext.getDate() + 1);
    }
    const sehriUrls = getUrlsFor(tradition, 'fajr');
    items.push({
      key: 'sehri',
      name: 'Sehri',
      hour: sehriNext.getHours(),
      minute: sehriNext.getMinutes(),
      triggerAtMs: sehriNext.getTime(),
      enabled: Boolean(ramzanAlarms.sehriEnabled),
      tradition,
      azanUrl: sehriUrls.azanUrl,
      fallbackUrl: sehriUrls.fallbackUrl,
      assetFileName: selectedMoazan.assetFileName,
    });

    const iftariBase =
      (ramzanAlarms.iftariCustomTime
        ? parseTimeInputToDate(now, ramzanAlarms.iftariCustomTime)
        : null) ?? schedule.maghrib;
    const iftariNext = new Date(iftariBase);
    if (iftariNext.getTime() <= nowMs + 1000) {
      iftariNext.setDate(iftariNext.getDate() + 1);
    }
    const iftariUrls = getUrlsFor(tradition, 'maghrib');
    items.push({
      key: 'iftari',
      name: 'Iftari',
      hour: iftariNext.getHours(),
      minute: iftariNext.getMinutes(),
      triggerAtMs: iftariNext.getTime(),
      enabled: Boolean(ramzanAlarms.iftariEnabled),
      tradition,
      azanUrl: iftariUrls.azanUrl,
      fallbackUrl: iftariUrls.fallbackUrl,
      assetFileName: selectedMoazan.assetFileName,
    });
  }

  try {
    return await AzanAlarm.schedulePrayerAlarms({ alarms: items });
  } catch {
    return null;
  }
}

export async function scheduleNativeTestAlarm(params: {
  delaySeconds: number;
  prayerKey: PrayerKey;
  tradition: AzanTradition;
  moazanId?: MoazanId;
}): Promise<boolean> {
  if (!isNativeAndroidApp()) return false;
  const { delaySeconds, prayerKey, tradition, moazanId } = params;
  const selectedMoazan = getMoazanById(moazanId ?? getDefaultMoazanForTradition(tradition));
  const { azanUrl, fallbackUrl } = getUrlsFor(tradition, prayerKey);
  try {
    await AzanAlarm.scheduleTestAlarm({
      delaySeconds,
      prayerKey,
      prayerName: `${PRAYER_RAKATS[prayerKey].name} (Test)`,
      tradition,
      azanUrl,
      fallbackUrl,
      assetFileName: selectedMoazan.assetFileName,
    });
    return true;
  } catch {
    return false;
  }
}

export async function stopNativeAzan(): Promise<void> {
  if (!isNativeAndroidApp()) return;
  try {
    await AzanAlarm.stopAzan();
  } catch {
    // ignore
  }
}

export async function cancelAllNativeAlarms(): Promise<void> {
  if (!isNativeAndroidApp()) return;
  try {
    await AzanAlarm.cancelAllAlarms();
  } catch {
    // ignore
  }
}
