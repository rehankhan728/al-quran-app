import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bell, Moon, Settings, Sun, X } from 'lucide-react';
import { AzanAlarmOverlay } from './components/AzanAlarmOverlay';
import { BottomNav } from './components/BottomNav';
import { DuasView } from './components/DuasView';
import { HomeView } from './components/HomeView';
import { KhaasDinView, type KhaasDinActionTarget } from './components/KhaasDinView';
import { LocationSelectorScreen } from './components/LocationSelectorScreen';
import { PrayerView } from './components/PrayerView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { QiblaView } from './components/QiblaView';
import { QuranView } from './components/QuranView';
import { RamzanView } from './components/RamzanView';
import { RatingFeedbackView } from './components/RatingFeedbackView';
import { SettingsModal } from './components/SettingsModal';
import { SplashScreen } from './components/SplashScreen';
import { TasbeehView } from './components/TasbeehView';
import { PRAYER_RAKATS } from './data/azanTexts';
import { CITIES_LIST, findCityById } from './data/cities';
import {
  applyDesignTheme,
  type DesignCardId,
  loadSavedDesignCardId,
  saveDesignCardId,
} from './data/designThemes';
import { getDefaultMoazanForTradition, getMoazanById } from './data/moazans';
import { getUpcomingKhaasDin } from './data/khaasDin';
import {
  deleteAllSavedQuranDuaAudio,
  getSavedQuranDuaStats,
} from './services/audioEngine';
import {
  azanPlayer,
  deleteSavedAzanCache,
  getAllAzanCacheStatus,
  type AzanVariant,
} from './services/azanAudio';
import {
  dismissFeedbackCardForever,
  isFeedbackCardDismissed,
} from './services/feedbackService';
import { stopAnyActiveAudio } from './services/globalBack';
import {
  getNativeAlarmStatus,
  isNativeAndroidApp,
  openNativeAppBackgroundSettings,
  requestNativeBatteryUnrestricted,
  requestNativeExactAlarmPermission,
  requestNativeNotificationPermission,
  scheduleNativeTestAlarm,
  stopNativeAzan,
  syncNativePrayerAlarms,
} from './services/nativeAzanAlarm';
import type {
  AzanTradition,
  CityLocation,
  LastRead,
  MoazanId,
  PrayerAlarmSettings,
  PrayerAlertMode,
  PrayerKey,
  QariId,
  RamzanAlarmSettings,
  ReminderMinutes,
  TabId,
  TarjumaMode,
  ThemeMode,
} from './types';
import { computePrayerTimes, formatPrayerTime, PRAYER_ORDER } from './utils/prayerTimes';
import { parseTimeInputToDate } from './utils/ramzan';

declare global {
  interface Window {
    __aqkHandleAndroidBack?: () => 'handled' | 'exit';
  }
}

const KEY_LOCATION = 'aqk_location_v1';
const KEY_LOCATION_ID = 'aqk_location_id_v1';
const KEY_TRADITION = 'aqk_azan_tradition_v1';
const KEY_MOAZAN = 'aqk_moazan_id_v1';
const KEY_NAMAZ_METHOD = 'aqk_namaz_method_v1';
const KEY_ALARMS = 'aqk_alarms_v2';
const KEY_JUMA_ALARM = 'aqk_juma_alarm_v1';
const KEY_ALERT_MODE = 'aqk_prayer_alert_mode_v1';
const KEY_RAMZAN_ALARMS = 'aqk_ramzan_alarms_v1';
const KEY_ALARM_MASTER = 'aqk_azan_alarm_enabled_v1';
const KEY_LAST_READ = 'aqk_last_read_v1';
const KEY_THEME = 'aqk_theme_v1';
const KEY_TEXT_SCALE = 'aqk_text_scale_v1';
const KEY_QARI = 'aqk_qari_v1';
const KEY_TARJUMA = 'aqk_tarjuma_v1';
const KEY_TASBEEH_VIBRATION = 'aqk_tasbeeh_vibration_v1';
const KEY_REMINDER_MINUTES = 'aqk_reminder_minutes_v1';
const KEY_FAV_SURAHS = 'aqk_fav_surahs_v1';
const KEY_FAV_DUAS = 'aqk_fav_duas_v1';

const DEFAULT_CITY =
  CITIES_LIST.find((c) => c.id === 'lahore') ?? CITIES_LIST[0];

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // ignore storage errors
  }
  return fallback;
}

function loadSavedLocation(): CityLocation {
  try {
    const raw = localStorage.getItem(KEY_LOCATION);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CityLocation> | string | null;
      if (typeof parsed === 'string') {
        const byId = findCityById(parsed);
        if (byId) return byId;
      } else if (parsed && typeof parsed === 'object') {
        const byId = findCityById(parsed.id);
        if (byId) return byId;
        if (typeof parsed.name === 'string' && parsed.name.trim()) {
          const nameLower = parsed.name.trim().toLowerCase();
          const byName = CITIES_LIST.find(
            (c) => c.name.toLowerCase() === nameLower
          );
          if (byName) return byName;
          if (
            typeof parsed.lat === 'number' &&
            typeof parsed.lng === 'number' &&
            Number.isFinite(parsed.lat) &&
            Number.isFinite(parsed.lng)
          ) {
            return {
              id: parsed.id || `custom-${nameLower}`,
              name: parsed.name,
              province: parsed.province,
              parentRegion: parsed.parentRegion,
              country: parsed.country || 'Pakistan',
              lat: parsed.lat,
              lng: parsed.lng,
              tzOffset: parsed.tzOffset ?? 5,
              defaultMethod: parsed.defaultMethod || 'Karachi',
            };
          }
        }
      }
    }
    const backupId = localStorage.getItem(KEY_LOCATION_ID);
    if (backupId) {
      const byBackupId = findCityById(backupId);
      if (byBackupId) return byBackupId;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_CITY;
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [now, setNow] = useState(() => new Date());
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [khaasDinOpen, setKhaasDinOpen] = useState(false);
  const [locationPickerOpen, setLocationPickerOpen] = useState(false);
  const [qiblaOpen, setQiblaOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackCardDismissed, setFeedbackCardDismissed] = useState<boolean>(() =>
    isFeedbackCardDismissed()
  );
  const [exitConfirmOpen, setExitConfirmOpen] = useState(false);

  const [notifPermission, setNotifPermission] = useState<
    'default' | 'granted' | 'denied' | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });
  const [exactAlarmAllowed, setExactAlarmAllowed] = useState<boolean>(true);
  const [batteryUnrestricted, setBatteryUnrestricted] = useState<boolean>(true);

  const [testAlarmTargetMs, setTestAlarmTargetMs] = useState<number | null>(null);
  const testAlarmRemainingSec =
    testAlarmTargetMs !== null
      ? Math.max(0, Math.ceil((testAlarmTargetMs - now.getTime()) / 1000))
      : null;

  const tabHistoryRef = useRef<TabId[]>([]);
  const quranBackRef = useRef<(() => boolean) | null>(null);
  const duasBackRef = useRef<(() => boolean) | null>(null);
  const settingsBackRef = useRef<(() => boolean) | null>(null);
  const locationBackRef = useRef<(() => boolean) | null>(null);
  const allowExitRef = useRef(false);

  const [designCardId, setDesignCardId] = useState<DesignCardId>(() =>
    loadSavedDesignCardId()
  );
  const [theme, setTheme] = useState<ThemeMode>(() =>
    loadJSON<ThemeMode>(KEY_THEME, 'dark')
  );
  const [textScale, setTextScale] = useState<number>(() =>
    loadJSON<number>(KEY_TEXT_SCALE, 1)
  );

  const [location, setLocation] = useState<CityLocation>(() => loadSavedLocation());

  const handleSelectLocation = useCallback((next: CityLocation) => {
    const resolved = findCityById(next.id) ?? next;
    try {
      localStorage.setItem(KEY_LOCATION, JSON.stringify(resolved));
      localStorage.setItem(KEY_LOCATION_ID, resolved.id);
    } catch {
      // ignore storage errors
    }
    setLocation(resolved);
    setNow(new Date());
  }, []);
  const [tradition, setTradition] = useState<AzanTradition>(() =>
    loadJSON<AzanTradition>(KEY_TRADITION, 'sunni')
  );
  const [moazanId, setMoazanId] = useState<MoazanId>(() => {
    const savedTradition = loadJSON<AzanTradition>(KEY_TRADITION, 'sunni');
    return loadJSON<MoazanId>(KEY_MOAZAN, getDefaultMoazanForTradition(savedTradition));
  });
  const [namazMethod, setNamazMethod] = useState<AzanTradition>(() =>
    loadJSON<AzanTradition>(KEY_NAMAZ_METHOD, loadJSON<AzanTradition>(KEY_TRADITION, 'sunni'))
  );
  const [azanAlarmEnabled, setAzanAlarmEnabled] = useState<boolean>(() =>
    loadJSON<boolean>(KEY_ALARM_MASTER, true)
  );
  const [alarms, setAlarms] = useState<PrayerAlarmSettings>(() =>
    loadJSON<PrayerAlarmSettings>(KEY_ALARMS, {
      fajr: true,
      dhuhr: true,
      asr: true,
      maghrib: true,
      isha: true,
    })
  );
  const [jumaAlarmEnabled, setJumaAlarmEnabled] = useState<boolean>(() =>
    loadJSON<boolean>(KEY_JUMA_ALARM, true)
  );
  const [alertMode, setAlertMode] = useState<PrayerAlertMode>(() =>
    loadJSON<PrayerAlertMode>(KEY_ALERT_MODE, 'both')
  );
  const [ramzanAlarms, setRamzanAlarms] = useState<RamzanAlarmSettings>(() =>
    loadJSON<RamzanAlarmSettings>(KEY_RAMZAN_ALARMS, {
      sehriEnabled: false,
      sehriCustomTime: '',
      iftariEnabled: false,
      iftariCustomTime: '',
    })
  );
  const [qariId, setQariId] = useState<QariId>(() =>
    loadJSON<QariId>(KEY_QARI, 'alafasy')
  );
  const [tarjumaMode, setTarjumaMode] = useState<TarjumaMode>(() =>
    loadJSON<TarjumaMode>(KEY_TARJUMA, 'urdu')
  );
  const [tasbeehVibration, setTasbeehVibration] = useState<boolean>(() =>
    loadJSON<boolean>(KEY_TASBEEH_VIBRATION, true)
  );
  const [reminderMinutes, setReminderMinutes] = useState<ReminderMinutes>(() =>
    loadJSON<ReminderMinutes>(KEY_REMINDER_MINUTES, 10)
  );
  const [favoriteSurahs, setFavoriteSurahs] = useState<number[]>(() =>
    loadJSON<number[]>(KEY_FAV_SURAHS, [])
  );
  const [favoriteDuas, setFavoriteDuas] = useState<string[]>(() =>
    loadJSON<string[]>(KEY_FAV_DUAS, [])
  );

  const [lastRead, setLastRead] = useState<LastRead | null>(() =>
    loadJSON<LastRead | null>(KEY_LAST_READ, null)
  );

  const [openSurahRequest, setOpenSurahRequest] = useState<{
    surahNumber: number;
    ayahNumber?: number;
    nonce: number;
  } | null>(null);

  const [openDuaTarget, setOpenDuaTarget] = useState<{
    type: 'dua' | 'namaz';
    id: string;
    nonce: number;
  } | null>(null);

  // Real Muazzin Azan preview & cache state
  const [previewTradition, setPreviewTradition] = useState<AzanTradition | null>(null);
  const [previewSunniMode, setPreviewSunniMode] = useState<'regular' | 'fajr'>('regular');
  const [previewPaused, setPreviewPaused] = useState(false);
  const [previewLineIndex, setPreviewLineIndex] = useState(0);
  const [azanLoading, setAzanLoading] = useState(false);
  const [azanStatus, setAzanStatus] = useState<string | null>(null);
  const [azanCacheStatus, setAzanCacheStatus] = useState<Record<AzanVariant, boolean>>({
    'sunni-regular': false,
    'sunni-fajr': false,
    shia: false,
  });

  // Active Alarm ringing overlay state
  const [ringingPrayer, setRingingPrayer] = useState<PrayerKey | null>(null);
  const [ringingCustomTitle, setRingingCustomTitle] = useState<string | null>(null);
  const [ringingCustomUrdu, setRingingCustomUrdu] = useState<string | null>(null);
  const [ringingLineIndex, setRingingLineIndex] = useState(0);
  const [alarmLoading, setAlarmLoading] = useState(false);
  const [alarmStatus, setAlarmStatus] = useState<string | null>(null);
  const lastTriggeredRef = useRef<string>('');
  const lastRamzanTriggeredRef = useRef<string>('');

  // Pre-alarm reminder banner state
  const [preReminder, setPreReminder] = useState<{
    prayer: PrayerKey;
    timeLabel: string;
    minutesLeft: number;
  } | null>(null);
  const lastReminderRef = useRef<string>('');

  // Saved offline Quran & Dua audio stats for SettingsModal
  const [savedAudioStats, setSavedAudioStats] = useState({
    surahCount: 0,
    ayahCount: 0,
    duaCount: 0,
  });

  const refreshSavedStats = useCallback(async () => {
    const [azanMap, quranDua] = await Promise.all([
      getAllAzanCacheStatus(),
      getSavedQuranDuaStats(),
    ]);
    setAzanCacheStatus(azanMap);
    setSavedAudioStats(quranDua);
  }, []);

  useEffect(() => {
    void refreshSavedStats();
  }, [refreshSavedStats]);

  useEffect(() => {
    if (settingsOpen) {
      void refreshSavedStats();
    }
  }, [settingsOpen, refreshSavedStats]);

  const handleAzanCachedChange = useCallback((variant: AzanVariant, cached: boolean) => {
    setAzanCacheStatus((prev) => ({ ...prev, [variant]: cached }));
  }, []);

  const handleDeleteAllSavedAudio = useCallback(async () => {
    azanPlayer.stop();
    setPreviewTradition(null);
    setPreviewPaused(false);
    setAzanLoading(false);
    setAzanStatus(null);
    await Promise.all([deleteSavedAzanCache(), deleteAllSavedQuranDuaAudio()]);
    await refreshSavedStats();
  }, [refreshSavedStats]);

  const savedAzanCount = useMemo(
    () => Object.values(azanCacheStatus).filter(Boolean).length,
    [azanCacheStatus]
  );

  // Apply Design Chunein theme immediately and persist in localStorage
  useEffect(() => {
    applyDesignTheme(designCardId);
    saveDesignCardId(designCardId);
  }, [designCardId]);

  // Apply White / Dark mode synchronously so every open screen (including Settings) updates instantly
  const applyThemeClasses = useCallback((mode: ThemeMode) => {
    const root = document.documentElement;
    if (mode === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light-mode');
    } else {
      root.classList.remove('dark');
      root.classList.add('light-mode');
    }
    try {
      localStorage.setItem(KEY_THEME, JSON.stringify(mode));
    } catch { /* ignore */ }
  }, []);

  const handleSetTheme = useCallback(
    (mode: ThemeMode) => {
      applyThemeClasses(mode);
      setTheme(mode);
    },
    [applyThemeClasses]
  );

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      applyThemeClasses(next);
      return next;
    });
  }, [applyThemeClasses]);

  // Sync theme class on <html> on mount and any state update
  useEffect(() => {
    applyThemeClasses(theme);
  }, [theme, applyThemeClasses]);

  useEffect(() => {
    document.documentElement.style.setProperty('--aqk-scale', String(textScale));
    try { localStorage.setItem(KEY_TEXT_SCALE, JSON.stringify(textScale)); } catch { /* ignore */ }
  }, [textScale]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY_LOCATION, JSON.stringify(location));
      localStorage.setItem(KEY_LOCATION_ID, location.id);
    } catch { /* ignore */ }
  }, [location]);

  useEffect(() => {
    try { localStorage.setItem(KEY_TRADITION, JSON.stringify(tradition)); } catch { /* ignore */ }
  }, [tradition]);

  useEffect(() => {
    try { localStorage.setItem(KEY_MOAZAN, JSON.stringify(moazanId)); } catch { /* ignore */ }
  }, [moazanId]);

  useEffect(() => {
    try { localStorage.setItem(KEY_NAMAZ_METHOD, JSON.stringify(namazMethod)); } catch { /* ignore */ }
  }, [namazMethod]);

  useEffect(() => {
    try { localStorage.setItem(KEY_ALARM_MASTER, JSON.stringify(azanAlarmEnabled)); } catch { /* ignore */ }
  }, [azanAlarmEnabled]);

  useEffect(() => {
    try { localStorage.setItem(KEY_ALARMS, JSON.stringify(alarms)); } catch { /* ignore */ }
  }, [alarms]);

  useEffect(() => {
    try { localStorage.setItem(KEY_JUMA_ALARM, JSON.stringify(jumaAlarmEnabled)); } catch { /* ignore */ }
  }, [jumaAlarmEnabled]);

  useEffect(() => {
    try { localStorage.setItem(KEY_ALERT_MODE, JSON.stringify(alertMode)); } catch { /* ignore */ }
  }, [alertMode]);

  useEffect(() => {
    try { localStorage.setItem(KEY_RAMZAN_ALARMS, JSON.stringify(ramzanAlarms)); } catch { /* ignore */ }
  }, [ramzanAlarms]);

  useEffect(() => {
    try { localStorage.setItem(KEY_QARI, JSON.stringify(qariId)); } catch { /* ignore */ }
  }, [qariId]);

  useEffect(() => {
    try { localStorage.setItem(KEY_TARJUMA, JSON.stringify(tarjumaMode)); } catch { /* ignore */ }
  }, [tarjumaMode]);

  useEffect(() => {
    try { localStorage.setItem(KEY_TASBEEH_VIBRATION, JSON.stringify(tasbeehVibration)); } catch { /* ignore */ }
  }, [tasbeehVibration]);

  useEffect(() => {
    try { localStorage.setItem(KEY_REMINDER_MINUTES, JSON.stringify(reminderMinutes)); } catch { /* ignore */ }
  }, [reminderMinutes]);

  useEffect(() => {
    try { localStorage.setItem(KEY_FAV_SURAHS, JSON.stringify(favoriteSurahs)); } catch { /* ignore */ }
  }, [favoriteSurahs]);

  useEffect(() => {
    try { localStorage.setItem(KEY_FAV_DUAS, JSON.stringify(favoriteDuas)); } catch { /* ignore */ }
  }, [favoriteDuas]);

  useEffect(() => {
    try {
      if (lastRead) {
        localStorage.setItem(KEY_LAST_READ, JSON.stringify(lastRead));
      }
    } catch { /* ignore */ }
  }, [lastRead]);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = window.setInterval(tick, 1000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        tick();
      }
    };
    window.addEventListener('focus', tick);
    window.addEventListener('pageshow', tick);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('focus', tick);
      window.removeEventListener('pageshow', tick);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  useEffect(() => {
    if (activeTab === 'prayer' || activeTab === 'home' || activeTab === 'ramzan') {
      setNow(new Date());
    }
  }, [activeTab]);

  const schedule = useMemo(
    () => computePrayerTimes(location, namazMethod, now),
    [location, namazMethod, now]
  );

  const hijriDayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  const upcomingKhaasDin = useMemo(
    () => getUpcomingKhaasDin(now),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [hijriDayKey]
  );

  const syncNotifPermission = useCallback(() => {
    if (isNativeAndroidApp()) {
      void getNativeAlarmStatus().then((st) => {
        if (!st) return;
        setExactAlarmAllowed(st.canScheduleExactAlarms);
        setBatteryUnrestricted(st.ignoringBatteryOptimizations ?? true);
        setNotifPermission(st.notificationsGranted ? 'granted' : 'default');
      });
      return;
    }
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifPermission('unsupported');
      return;
    }
    setNotifPermission(Notification.permission);
  }, []);

  const handleRequestNotifPermission = useCallback(async () => {
    if (isNativeAndroidApp()) {
      const st = await getNativeAlarmStatus();
      if (st && !st.notificationsGranted) {
        const notifOk = await requestNativeNotificationPermission();
        setNotifPermission(notifOk ? 'granted' : 'default');
        return;
      }
      if (!st || !st.canScheduleExactAlarms) {
        const exactOk = await requestNativeExactAlarmPermission();
        setExactAlarmAllowed(exactOk);
        return;
      }
      const batteryOk = await requestNativeBatteryUnrestricted();
      setBatteryUnrestricted(batteryOk);
      return;
    }
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifPermission('unsupported');
      return;
    }
    try {
      const res = await Notification.requestPermission();
      setNotifPermission(res);
    } catch {
      syncNotifPermission();
    }
  }, [syncNotifPermission]);

  const handleRequestBatteryUnrestricted = useCallback(async () => {
    const ok = await requestNativeBatteryUnrestricted();
    setBatteryUnrestricted(ok);
  }, []);

  const handleOpenBackgroundSettings = useCallback(async () => {
    await openNativeAppBackgroundSettings();
  }, []);

  // Check native AlarmManager exact-alarm & notification permissions on initial mount
  useEffect(() => {
    if (isNativeAndroidApp()) {
      syncNotifPermission();
    }
  }, [syncNotifPermission]);

  // Keep prayer times & notification permission fresh on tab focus / visibility return
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        setNow(new Date());
        syncNotifPermission();
      }
    };
    window.addEventListener('focus', onVisible);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('focus', onVisible);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [syncNotifPermission]);

  // Auto-recalculate next day's prayer schedule at local midnight (12:00 AM)
  useEffect(() => {
    let timerId: number | null = null;
    const scheduleMidnightRefresh = () => {
      const current = new Date();
      const nextMidnight = new Date(
        current.getFullYear(),
        current.getMonth(),
        current.getDate() + 1,
        0,
        0,
        1
      );
      const delayMs = Math.max(1000, nextMidnight.getTime() - current.getTime());
      timerId = window.setTimeout(() => {
        lastTriggeredRef.current = '';
        lastRamzanTriggeredRef.current = '';
        lastReminderRef.current = '';
        setNow(new Date());
        scheduleMidnightRefresh();
      }, delayMs);
    };
    scheduleMidnightRefresh();
    return () => {
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, []);

  const triggerAzanRinging = useCallback(
    (key: PrayerKey, customTitle?: string, customUrdu?: string) => {
      setPreReminder(null);
      setPreviewTradition(null);
      setPreviewPaused(false);
      setAzanLoading(false);
      setAzanStatus(null);

      const shouldNotify = alertMode === 'both' || alertMode === 'notification';
      const shouldPlayAzan = alertMode === 'both' || alertMode === 'azan';

      if (shouldNotify && 'Notification' in window && Notification.permission === 'granted') {
        try {
          new Notification(customTitle ?? `${PRAYER_RAKATS[key].name} ka waqt ho gaya`, {
            body: tradition === 'shia' ? 'Ahl-e-Tashayyu Azan' : 'Sunni Azan',
            requireInteraction: true,
            tag: customTitle ? `ramzan-${key}` : `azan-${key}`,
          });
        } catch {
          // ignore notification constructor errors in restricted webviews
        }
      }

      if (!shouldPlayAzan) {
        return;
      }

      setRingingPrayer(key);
      setRingingCustomTitle(customTitle ?? null);
      setRingingCustomUrdu(customUrdu ?? null);
      setRingingLineIndex(0);
      setAlarmLoading(true);
      setAlarmStatus('Azan load ho rahi hai...');

      void azanPlayer.play(
        tradition,
        key,
        {
          loop: true,
          onLineChange: (idx) => setRingingLineIndex(idx),
          onLoadingChange: (loading) => setAlarmLoading(loading),
          onStatus: (msg) => setAlarmStatus(msg),
          onCachedChange: (variant, cached) => {
            setAzanCacheStatus((prev) => ({ ...prev, [variant]: cached }));
          },
          onError: (msg) => {
            setAlarmLoading(false);
            setAlarmStatus(msg);
          },
        },
        moazanId
      );
    },
    [alertMode, moazanId, tradition]
  );

  const handleChangeMoazan = useCallback((id: MoazanId) => {
    setMoazanId(id);
    setTradition(getMoazanById(id).tradition);
  }, []);

  const handleChangeNamazMethod = useCallback((method: AzanTradition) => {
    setNamazMethod(method);
    setTradition(method);
    lastTriggeredRef.current = '';
    lastRamzanTriggeredRef.current = '';
    lastReminderRef.current = '';
    setPreReminder(null);
    setNow(new Date());
  }, []);

  const handleTestAzanNow = useCallback(() => {
    setSettingsOpen(false);
    triggerAzanRinging(schedule.nextPrayer);
  }, [schedule.nextPrayer, triggerAzanRinging]);

  // Keep native Android AlarmManager.setExactAndAllowWhileIdle() synced whenever prayer times/settings change
  const scheduleDayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  useEffect(() => {
    if (!isNativeAndroidApp()) return;
    const nativeMasterEnabled = azanAlarmEnabled && alertMode !== 'notification';
    void syncNativePrayerAlarms({
      schedule,
      alarms,
      masterEnabled: nativeMasterEnabled,
      tradition,
      ramzanAlarms,
      moazanId,
    }).then((res) => {
      if (res) {
        setExactAlarmAllowed(res.canScheduleExactAlarms);
      }
    });
    // Re-sync on city/method/day/toggle/tradition/moazan/ramzan/alertMode changes (not every 1s tick)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location, namazMethod, scheduleDayKey, alarms, azanAlarmEnabled, alertMode, tradition, moazanId, ramzanAlarms]);

  const handleScheduleTestAlarm2Min = useCallback(() => {
    setTestAlarmTargetMs(Date.now() + 120_000);
    if (isNativeAndroidApp()) {
      void scheduleNativeTestAlarm({
        delaySeconds: 120,
        prayerKey: schedule.nextPrayer,
        tradition,
        moazanId,
      });
      return;
    }
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      void handleRequestNotifPermission();
    }
  }, [handleRequestNotifPermission, moazanId, schedule.nextPrayer, tradition]);

  const handleCancelTestAlarm = useCallback(() => {
    setTestAlarmTargetMs(null);
  }, []);

  // Fire 2-minute test alarm when countdown completes
  useEffect(() => {
    if (testAlarmTargetMs === null) return;
    if (now.getTime() >= testAlarmTargetMs) {
      setTestAlarmTargetMs(null);
      setSettingsOpen(false);
      triggerAzanRinging(schedule.nextPrayer);
    }
  }, [now, schedule.nextPrayer, testAlarmTargetMs, triggerAzanRinging]);

  // Trigger configurable pre-alarm reminder (0 = off, 5, 10, or 15 min) & real Muazzin Azan alarm at prayer time
  useEffect(() => {
    if (!azanAlarmEnabled) return;

    const dayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
    const hhmm = `${dayKey}-${now.getHours()}-${now.getMinutes()}`;
    const targetMs = reminderMinutes * 60_000;

    for (const key of PRAYER_ORDER) {
      if (!alarms[key]) continue;
      const t = schedule[key];
      const diffMs = t.getTime() - now.getTime();

      if (
        reminderMinutes > 0 &&
        diffMs > 60_000 &&
        diffMs <= targetMs &&
        lastReminderRef.current !== `rem-${key}-${reminderMinutes}-${dayKey}`
      ) {
        lastReminderRef.current = `rem-${key}-${reminderMinutes}-${dayKey}`;
        const actualMinutesLeft = Math.max(1, Math.ceil(diffMs / 60_000));
        const label = formatPrayerTime(t);
        setPreReminder({ prayer: key, timeLabel: label, minutesLeft: actualMinutesLeft });
        if ('Notification' in window && Notification.permission === 'granted') {
          try {
            new Notification(`${PRAYER_RAKATS[key].name} mein ${actualMinutesLeft} minute baqi`, {
              body: `${PRAYER_RAKATS[key].name} ka waqt ${label} par hai.`,
              tag: `rem-${key}-${dayKey}`,
            });
          } catch {
            // ignore
          }
        }
      }

      if (
        t.getHours() === now.getHours() &&
        t.getMinutes() === now.getMinutes() &&
        lastTriggeredRef.current !== `${key}-${hhmm}`
      ) {
        lastTriggeredRef.current = `${key}-${hhmm}`;
        triggerAzanRinging(key);
        break;
      }
    }

    // Juma Special alert on Fridays at 1:30 PM when enabled
    if (
      jumaAlarmEnabled &&
      now.getDay() === 5 &&
      now.getHours() === 13 &&
      now.getMinutes() === 30 &&
      lastTriggeredRef.current !== `juma-${hhmm}`
    ) {
      lastTriggeredRef.current = `juma-${hhmm}`;
      triggerAzanRinging('dhuhr', 'Jummah ki Namaz ka waqt ho gaya', 'جمعہ کی نماز کا وقت ہو گیا');
    }
  }, [alarms, azanAlarmEnabled, jumaAlarmEnabled, now, reminderMinutes, schedule, triggerAzanRinging]);

  // Trigger Ramzan Sehri & Iftari alarms (web/PWA fallback alongside native AlarmManager)
  useEffect(() => {
    if (!ramzanAlarms.sehriEnabled && !ramzanAlarms.iftariEnabled) return;
    const dayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
    const hhmm = `${dayKey}-${now.getHours()}-${now.getMinutes()}`;

    if (ramzanAlarms.sehriEnabled) {
      const target =
        (ramzanAlarms.sehriCustomTime
          ? parseTimeInputToDate(now, ramzanAlarms.sehriCustomTime)
          : null) ?? schedule.fajr;
      if (
        target.getHours() === now.getHours() &&
        target.getMinutes() === now.getMinutes() &&
        lastRamzanTriggeredRef.current !== `sehri-${hhmm}`
      ) {
        lastRamzanTriggeredRef.current = `sehri-${hhmm}`;
        triggerAzanRinging('fajr', 'Sehri ka waqt ho gaya', 'سحری کا وقت ہو گیا');
        return;
      }
    }

    if (ramzanAlarms.iftariEnabled) {
      const target =
        (ramzanAlarms.iftariCustomTime
          ? parseTimeInputToDate(now, ramzanAlarms.iftariCustomTime)
          : null) ?? schedule.maghrib;
      if (
        target.getHours() === now.getHours() &&
        target.getMinutes() === now.getMinutes() &&
        lastRamzanTriggeredRef.current !== `iftari-${hhmm}`
      ) {
        lastRamzanTriggeredRef.current = `iftari-${hhmm}`;
        triggerAzanRinging('maghrib', 'Iftari ka waqt ho gaya', 'افطاری کا وقت ہو گیا');
      }
    }
  }, [now, ramzanAlarms, schedule, triggerAzanRinging]);

  const handleToggleAlarm = useCallback((prayer: PrayerKey) => {
    setAlarms((prev) => {
      const next = !prev[prayer];
      if (next) {
        setAzanAlarmEnabled(true);
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
          void handleRequestNotifPermission();
        }
      }
      return { ...prev, [prayer]: next };
    });
  }, [handleRequestNotifPermission]);

  const handleToggleFavoriteSurah = useCallback((surahNumber: number) => {
    setFavoriteSurahs((prev) =>
      prev.includes(surahNumber) ? prev.filter((n) => n !== surahNumber) : [...prev, surahNumber]
    );
  }, []);

  const handleToggleFavoriteDua = useCallback((duaId: string) => {
    setFavoriteDuas((prev) =>
      prev.includes(duaId) ? prev.filter((id) => id !== duaId) : [...prev, duaId]
    );
  }, []);

  const handlePreviewPlay = useCallback(
    (t: AzanTradition, mode?: 'regular' | 'fajr') => {
      const effectiveMode = mode ?? previewSunniMode;
      const prayerForAudio: PrayerKey | undefined =
        t === 'sunni' && effectiveMode === 'fajr' ? 'fajr' : undefined;

      if (previewTradition === t && previewPaused && (t === 'shia' || mode === undefined)) {
        setPreviewPaused(false);
        azanPlayer.resume();
        return;
      }

      setPreviewTradition(t);
      setPreviewPaused(false);
      setPreviewLineIndex(0);
      setAzanLoading(true);
      setAzanStatus('Azan load ho rahi hai...');

      void azanPlayer.play(t, prayerForAudio, {
        onLineChange: (idx) => setPreviewLineIndex(idx),
        onLoadingChange: (loading) => setAzanLoading(loading),
        onStatus: (msg) => setAzanStatus(msg),
        onCachedChange: (variant, cached) => {
          setAzanCacheStatus((prev) => ({ ...prev, [variant]: cached }));
        },
        onComplete: () => {
          setPreviewTradition(null);
          setPreviewPaused(false);
          setPreviewLineIndex(0);
          setAzanLoading(false);
          setAzanStatus(null);
        },
        onError: (msg) => {
          setPreviewTradition(null);
          setPreviewPaused(false);
          setAzanLoading(false);
          setAzanStatus(msg);
        },
      });
    },
    [previewPaused, previewSunniMode, previewTradition]
  );

  const handlePreviewPause = useCallback(() => {
    setPreviewPaused(true);
    azanPlayer.pause();
  }, []);

  const handlePreviewStop = useCallback(() => {
    azanPlayer.stop();
    setPreviewTradition(null);
    setPreviewPaused(false);
    setPreviewLineIndex(0);
    setAzanLoading(false);
    setAzanStatus(null);
  }, []);

  const handleStopAlarm = useCallback(() => {
    azanPlayer.stop();
    void stopNativeAzan();
    setRingingPrayer(null);
    setRingingCustomTitle(null);
    setRingingCustomUrdu(null);
    setRingingLineIndex(0);
    setAlarmLoading(false);
    setAlarmStatus(null);
  }, []);

  const pushTabHistory = useCallback((fromTab: TabId, toTab: TabId) => {
    if (fromTab === toTab) return;
    const next = [...tabHistoryRef.current, fromTab];
    tabHistoryRef.current = next.length > 20 ? next.slice(next.length - 20) : next;
  }, []);

  const handleContinueReading = useCallback(
    (surahNumber: number, ayahNumber?: number) => {
      setSettingsOpen(false);
      setQiblaOpen(false);
      pushTabHistory(activeTab, 'quran');
      setOpenSurahRequest({ surahNumber, ayahNumber, nonce: Date.now() });
      setActiveTab('quran');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [activeTab, pushTabHistory]
  );

  const handleNavigate = useCallback(
    (tab: TabId) => {
      if (tab !== 'prayer' && !ringingPrayer && previewTradition) {
        azanPlayer.stop();
        setPreviewTradition(null);
        setPreviewPaused(false);
        setAzanLoading(false);
        setAzanStatus(null);
      }
      setSettingsOpen(false);
      setKhaasDinOpen(false);
      setQiblaOpen(false);
      pushTabHistory(activeTab, tab);
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [activeTab, previewTradition, pushTabHistory, ringingPrayer]
  );

  const handleOpenKhaasDinTarget = useCallback(
    (target: KhaasDinActionTarget) => {
      setKhaasDinOpen(false);
      setSettingsOpen(false);
      setQiblaOpen(false);
      pushTabHistory(activeTab, 'duas');
      setOpenDuaTarget({ ...target, nonce: Date.now() });
      setActiveTab('duas');
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [activeTab, pushTabHistory]
  );

  // Unified mobile/hardware back button handler:
  // Audio -> Settings sub-panel/close -> Qibla -> Surah reader -> Dua word/section -> Previous tab -> Home exit
  const handleGlobalBack = useCallback((): boolean => {
    if (exitConfirmOpen) {
      setExitConfirmOpen(false);
      return true;
    }
    if (ringingPrayer) {
      handleStopAlarm();
      return true;
    }
    if (previewTradition) {
      handlePreviewStop();
      return true;
    }
    if (stopAnyActiveAudio()) {
      return true;
    }
    if (feedbackOpen) {
      setFeedbackOpen(false);
      return true;
    }
    if (locationPickerOpen) {
      if (locationBackRef.current?.()) {
        return true;
      }
      setLocationPickerOpen(false);
      return true;
    }
    if (settingsOpen) {
      if (settingsBackRef.current?.()) {
        return true;
      }
      setSettingsOpen(false);
      return true;
    }
    if (khaasDinOpen) {
      setKhaasDinOpen(false);
      return true;
    }
    if (qiblaOpen) {
      setQiblaOpen(false);
      return true;
    }
    if (activeTab === 'quran' && quranBackRef.current?.()) {
      return true;
    }
    if (activeTab === 'duas' && duasBackRef.current?.()) {
      return true;
    }
    if (tabHistoryRef.current.length > 0) {
      const prevTab = tabHistoryRef.current.pop()!;
      setActiveTab(prevTab);
      window.scrollTo({ top: 0, behavior: 'auto' });
      return true;
    }
    if (activeTab !== 'home') {
      setActiveTab('home');
      window.scrollTo({ top: 0, behavior: 'auto' });
      return true;
    }
    return false;
  }, [
    activeTab,
    exitConfirmOpen,
    feedbackOpen,
    handlePreviewStop,
    handleStopAlarm,
    khaasDinOpen,
    locationPickerOpen,
    previewTradition,
    qiblaOpen,
    ringingPrayer,
    settingsOpen,
  ]);

  const handleGlobalBackRef = useRef(handleGlobalBack);
  useEffect(() => {
    handleGlobalBackRef.current = handleGlobalBack;
  }, [handleGlobalBack]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.__aqkHandleAndroidBack = () =>
      handleGlobalBackRef.current() ? 'handled' : 'exit';
    window.history.pushState({ aqkGuard: true }, '');
    const onPopState = () => {
      if (allowExitRef.current) return;
      const handled = handleGlobalBackRef.current();
      if (!handled) {
        setExitConfirmOpen(true);
      }
      window.history.pushState({ aqkGuard: true }, '');
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      delete window.__aqkHandleAndroidBack;
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  const handleConfirmExitApp = useCallback(() => {
    allowExitRef.current = true;
    setExitConfirmOpen(false);
    window.history.go(-2);
  }, []);

  const handleOpenFeedback = useCallback(() => {
    setSettingsOpen(false);
    setFeedbackOpen(true);
  }, []);

  const handleDismissFeedbackCard = useCallback(() => {
    dismissFeedbackCardForever();
    setFeedbackCardDismissed(true);
  }, []);

  const handleSplashFinish = useCallback(() => {
    setShowSplash(false);
  }, []);

  return (
    <div
      className={`transition-colors ${
        activeTab === 'tasbeeh'
          ? 'h-dvh overflow-hidden islamic-cream-pattern text-[var(--dt-text)]'
          : activeTab === 'home'
            ? 'min-h-screen islamic-cream-pattern text-[var(--dt-text)]'
            : 'min-h-screen dt-page text-[var(--dt-text)]'
      }`}
    >
      {showSplash && <SplashScreen onFinish={handleSplashFinish} />}

      {/* Compact Sticky Top Bar (hidden on Prayer, Duas & Quran tabs which use their own custom hero headers) */}
      {activeTab !== 'prayer' && activeTab !== 'duas' && activeTab !== 'quran' && (
      <header
        className="sticky top-0 z-30 border-b dt-header-bar shadow-[0_4px_16px_rgba(0,0,0,0.28)] backdrop-blur-md transition-colors"
      >
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src="/favicon.png"
              alt=""
              className="h-7 w-7 rounded-lg object-cover ring-1 ring-[var(--dt-accent-border)]"
              referrerPolicy="no-referrer"
            />
            <span className="text-lg font-bold tracking-tight text-[var(--dt-accent-bright)]">
              Al-Quran Kareem
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            <button
              type="button"
              onClick={handleToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to White Mode' : 'Switch to Dark Mode'}
              title={theme === 'dark' ? 'White Mode' : 'Dark Mode'}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--dt-accent-border)] bg-[var(--dt-card-alt)] text-[var(--dt-accent-bright)] cursor-pointer transition-colors hover:bg-[var(--dt-card-elevated)]"
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="Open Setting"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--dt-accent-border)] bg-[var(--dt-card-alt)] text-[var(--dt-accent-bright)] cursor-pointer transition-colors hover:bg-[var(--dt-card-elevated)]"
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>
      )}

      {/* Pre-Alarm Reminder Toast (5, 10, or 15 min) */}
      {preReminder && (
        <div
          role="status"
          className="fixed left-1/2 top-16 z-40 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center justify-between gap-3 rounded-2xl border border-emerald-700/25 bg-emerald-900 px-4 py-3 text-white shadow-lg"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Bell className="h-4 w-4 shrink-0 text-emerald-200" aria-hidden="true" />
            <p className="text-xs font-semibold leading-snug">
              {PRAYER_RAKATS[preReminder.prayer].name} mein {preReminder.minutesLeft} minute baqi hain ({preReminder.timeLabel})
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPreReminder(null)}
            aria-label="Dismiss reminder"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-emerald-200 hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Main Content Container */}
      <main
        className={
          activeTab === 'tasbeeh'
            ? 'mx-auto flex h-[calc(100dvh-3.5rem-1px)] max-w-6xl flex-col overflow-hidden px-3 pt-2 pb-[calc(68px+env(safe-area-inset-bottom,0px))] sm:px-6'
            : activeTab === 'prayer' || activeTab === 'duas' || activeTab === 'quran'
              ? 'w-full p-0'
              : 'mx-auto max-w-6xl px-4 pt-5 pb-24 sm:px-6 sm:pt-6'
        }
      >
        {activeTab === 'home' && (
          <HomeView
            now={now}
            location={location}
            schedule={schedule}
            lastRead={lastRead}
            onNavigate={handleNavigate}
            onContinueReading={handleContinueReading}
            showFeedbackCard={!feedbackCardDismissed}
            onOpenFeedback={handleOpenFeedback}
            onDismissFeedbackCard={handleDismissFeedbackCard}
            upcomingKhaasDin={upcomingKhaasDin}
            onOpenKhaasDin={() => setKhaasDinOpen(true)}
          />
        )}

        {activeTab === 'quran' && (
          <QuranView
            lastRead={lastRead}
            onUpdateLastRead={setLastRead}
            initialOpenSurah={openSurahRequest}
            qariId={qariId}
            tarjumaMode={tarjumaMode}
            textScale={textScale}
            onChangeTextScale={setTextScale}
            favoriteSurahs={favoriteSurahs}
            onToggleFavoriteSurah={handleToggleFavoriteSurah}
            theme={theme}
            onToggleTheme={handleToggleTheme}
            onOpenSettings={() => setSettingsOpen(true)}
            backHandlerRef={quranBackRef}
          />
        )}

        {activeTab === 'duas' && (
          <DuasView
            qariId={qariId}
            favoriteDuas={favoriteDuas}
            onToggleFavoriteDua={handleToggleFavoriteDua}
            onOpenSettings={() => setSettingsOpen(true)}
            backHandlerRef={duasBackRef}
            initialTarget={openDuaTarget}
          />
        )}

        {activeTab === 'tasbeeh' && (
          <TasbeehView vibrationEnabled={tasbeehVibration} />
        )}

        {activeTab === 'prayer' && (
          <PrayerView
            now={now}
            location={location}
            onOpenLocationPicker={() => setLocationPickerOpen(true)}
            schedule={schedule}
            tradition={tradition}
            onChangeTradition={(t) => {
              setTradition(t);
              setNamazMethod(t);
            }}
            azanAlarmEnabled={azanAlarmEnabled}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenQibla={() => setQiblaOpen(true)}
            alarms={alarms}
            onToggleAlarm={handleToggleAlarm}
            jumaAlarmEnabled={jumaAlarmEnabled}
            onToggleJumaAlarm={() => setJumaAlarmEnabled((prev) => !prev)}
            alertMode={alertMode}
            onChangeAlertMode={setAlertMode}
            onTestAzanNow={handleTestAzanNow}
            previewTradition={previewTradition}
            previewSunniMode={previewSunniMode}
            onChangePreviewSunniMode={setPreviewSunniMode}
            previewPaused={previewPaused}
            previewLineIndex={previewLineIndex}
            azanLoading={azanLoading}
            azanStatus={azanStatus}
            azanCacheStatus={azanCacheStatus}
            onAzanCachedChange={handleAzanCachedChange}
            onPreviewPlay={handlePreviewPlay}
            onPreviewPause={handlePreviewPause}
            onPreviewStop={handlePreviewStop}
          />
        )}

        {activeTab === 'ramzan' && (
          <RamzanView
            now={now}
            location={location}
            namazMethod={namazMethod}
            schedule={schedule}
            ramzanAlarms={ramzanAlarms}
            onChangeRamzanAlarms={setRamzanAlarms}
            notifPermission={notifPermission}
            exactAlarmAllowed={exactAlarmAllowed}
            onRequestPermission={handleRequestNotifPermission}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenLocationPicker={() => setLocationPickerOpen(true)}
          />
        )}
      </main>

      {/* Qibla Direction Full-Screen Overlay (keeps BottomNav visible) */}
      {qiblaOpen && <QiblaView onBack={() => setQiblaOpen(false)} />}

      {/* Khaas Din Full-Screen Overlay */}
      {khaasDinOpen && (
        <KhaasDinView
          upcoming={upcomingKhaasDin}
          onBack={() => setKhaasDinOpen(false)}
          onOpenTarget={handleOpenKhaasDinTarget}
        />
      )}

      {/* Fixed 6-Button Bottom Navigation */}
      <BottomNav activeTab={activeTab} onChange={handleNavigate} />

      {/* Full Dark Green & Gold Setting Page */}
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        designCardId={designCardId}
        onSelectDesignCard={setDesignCardId}
        location={location}
        onOpenLocationPicker={() => setLocationPickerOpen(true)}
        namazMethod={namazMethod}
        onChangeNamazMethod={handleChangeNamazMethod}
        azanAlarmEnabled={azanAlarmEnabled}
        onToggleAzanAlarm={setAzanAlarmEnabled}
        tradition={tradition}
        onChangeTradition={setTradition}
        moazanId={moazanId}
        onChangeMoazan={handleChangeMoazan}
        azanCacheStatus={azanCacheStatus}
        onAzanCachedChange={handleAzanCachedChange}
        qariId={qariId}
        onChangeQari={setQariId}
        tarjumaMode={tarjumaMode}
        onChangeTarjumaMode={setTarjumaMode}
        theme={theme}
        onToggleTheme={handleSetTheme}
        textScale={textScale}
        onChangeTextScale={setTextScale}
        tasbeehVibration={tasbeehVibration}
        onToggleTasbeehVibration={setTasbeehVibration}
        reminderMinutes={reminderMinutes}
        onChangeReminderMinutes={setReminderMinutes}
        favoriteSurahs={favoriteSurahs}
        onToggleFavoriteSurah={handleToggleFavoriteSurah}
        favoriteDuas={favoriteDuas}
        onToggleFavoriteDua={handleToggleFavoriteDua}
        onOpenSurahFromSettings={(num) => handleContinueReading(num)}
        onOpenDuasFromSettings={() => handleNavigate('duas')}
        savedAzanCount={savedAzanCount}
        savedSurahCount={savedAudioStats.surahCount}
        savedDuaCount={savedAudioStats.duaCount}
        onDeleteAllSavedAudio={handleDeleteAllSavedAudio}
        alarms={alarms}
        onToggleAlarm={handleToggleAlarm}
        notifPermission={notifPermission}
        exactAlarmAllowed={exactAlarmAllowed}
        batteryUnrestricted={batteryUnrestricted}
        isAndroidNative={isNativeAndroidApp()}
        onRequestNotifPermission={handleRequestNotifPermission}
        onRequestBatteryUnrestricted={handleRequestBatteryUnrestricted}
        onOpenBackgroundSettings={handleOpenBackgroundSettings}
        onTestAzanNow={handleTestAzanNow}
        onScheduleTestAlarm2Min={handleScheduleTestAlarm2Min}
        testAlarmRemainingSec={testAlarmRemainingSec}
        onCancelTestAlarm={handleCancelTestAlarm}
        onOpenFeedback={handleOpenFeedback}
        backHandlerRef={settingsBackRef}
      />

      {/* Shared Kala + Sunehra Location Selector (used by BOTH Settings & Prayer) */}
      <LocationSelectorScreen
        open={locationPickerOpen}
        location={location}
        activeTab={activeTab}
        tradition={tradition}
        onSelectLocation={handleSelectLocation}
        onClose={() => setLocationPickerOpen(false)}
        onNavigateTab={(tab) => {
          setLocationPickerOpen(false);
          setSettingsOpen(false);
          handleNavigate(tab);
        }}
        backHandlerRef={locationBackRef}
      />

      {/* Rating aur Feedback Full-Screen Page */}
      {feedbackOpen && (
        <RatingFeedbackView
          onClose={() => setFeedbackOpen(false)}
          onReviewSubmitted={handleDismissFeedbackCard}
        />
      )}

      {/* Full-Screen Alarm Ringing Overlay with BIG STOP Button */}
      {ringingPrayer && (
        <AzanAlarmOverlay
          prayer={ringingPrayer}
          tradition={tradition}
          activeLineIndex={ringingLineIndex}
          loading={alarmLoading}
          statusMessage={alarmStatus}
          customTitle={ringingCustomTitle}
          customSubtitleUrdu={ringingCustomUrdu}
          onStop={handleStopAlarm}
        />
      )}

      {/* Home Exit Confirmation Popup */}
      {exitConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="exit-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-5 backdrop-blur-xs"
        >
          <div className="w-full max-w-xs rounded-2xl border border-[#d4af37]/35 bg-[#0a2f22] p-6 text-center text-[#f7f4eb] shadow-2xl">
            <h2
              id="exit-confirm-title"
              className="text-xl font-bold tracking-tight text-[#f0cf6e]"
            >
              App band karein?
            </h2>
            <p className="mt-2 text-xs text-emerald-100/75">
              Kya aap Al-Quran Kareem se bahar nikalna chahte hain?
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setExitConfirmOpen(false)}
                className="rounded-xl border border-[#d4af37]/30 bg-white/10 px-4 py-2.5 text-sm font-semibold text-[#f7f4eb] hover:bg-white/15 cursor-pointer"
              >
                Nahi
              </button>
              <button
                type="button"
                onClick={handleConfirmExitApp}
                className="rounded-xl bg-[#d4af37] px-4 py-2.5 text-sm font-bold text-[#062118] hover:bg-[#e2c256] cursor-pointer"
              >
                Haan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
