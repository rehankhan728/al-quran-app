import { useMemo, useState } from 'react';
import {
  Bell,
  BellOff,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  Download,
  Loader2,
  LocateFixed,
  MapPin,
  Pause,
  Play,
  Search,
  Square,
  WifiOff,
  X,
} from 'lucide-react';
import { getAzanLines, PRAYER_RAKATS } from '../data/azanTexts';
import { CITIES_LIST } from '../data/cities';
import {
  AZAN_SAVED_TEXT,
  downloadAzanVariant,
  type AzanVariant,
} from '../services/azanAudio';
import type {
  AzanTradition,
  CityLocation,
  PrayerAlarmSettings,
  PrayerKey,
} from '../types';
import { formatPrayerTime, PRAYER_ORDER, type ComputedPrayerSchedule } from '../utils/prayerTimes';
import { calculateQiblaBearing, getDirectionName } from '../utils/qibla';

interface PrayerViewProps {
  location: CityLocation;
  onChangeLocation: (city: CityLocation) => void;
  schedule: ComputedPrayerSchedule;
  tradition: AzanTradition;
  onChangeTradition: (t: AzanTradition) => void;
  azanAlarmEnabled: boolean;
  onOpenSettings: () => void;
  onOpenQibla: () => void;
  alarms: PrayerAlarmSettings;
  onToggleAlarm: (prayer: PrayerKey) => void;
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

export function PrayerView({
  location,
  onChangeLocation,
  schedule,
  tradition,
  onChangeTradition,
  azanAlarmEnabled,
  onOpenSettings,
  onOpenQibla,
  alarms,
  onToggleAlarm,
  previewTradition,
  previewSunniMode,
  onChangePreviewSunniMode,
  previewPaused,
  previewLineIndex,
  azanLoading,
  azanStatus,
  azanCacheStatus,
  onAzanCachedChange,
  onPreviewPlay,
  onPreviewPause,
  onPreviewStop,
}: PrayerViewProps) {
  const [cityPickerOpen, setCityPickerOpen] = useState(false);
  const [citySearch, setCitySearch] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsMessage, setGpsMessage] = useState<string | null>(null);

  // Explicit offline MP3 download progress state per variant
  const [downloadProgress, setDownloadProgress] = useState<Partial<Record<AzanVariant, number>>>({});
  const [downloadError, setDownloadError] = useState<Partial<Record<AzanVariant, string>>>({});
  const [downloadingVariant, setDownloadingVariant] = useState<AzanVariant | null>(null);

  const handleDownloadAzan = async (variant: AzanVariant) => {
    if (downloadingVariant) return;
    setDownloadError((prev) => ({ ...prev, [variant]: undefined }));
    setDownloadingVariant(variant);
    setDownloadProgress((prev) => ({ ...prev, [variant]: 5 }));

    const result = await downloadAzanVariant(variant, (pct) => {
      setDownloadProgress((prev) => ({ ...prev, [variant]: pct }));
    });

    setDownloadingVariant(null);
    if (result.ok) {
      onAzanCachedChange(variant, true);
      setDownloadProgress((prev) => ({ ...prev, [variant]: 100 }));
    } else {
      setDownloadProgress((prev) => ({ ...prev, [variant]: undefined }));
      setDownloadError((prev) => ({ ...prev, [variant]: result.message }));
    }
  };

  const filteredCities = useMemo(() => {
    const q = citySearch.trim().toLowerCase();
    if (!q) return CITIES_LIST;
    return CITIES_LIST.filter(
      (c) => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q)
    );
  }, [citySearch]);

  const handleUseGPS = () => {
    if (!('geolocation' in navigator)) {
      setGpsMessage('Is device par GPS available nahi hai. List se city select karein.');
      return;
    }
    setGpsLoading(true);
    setGpsMessage(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        onChangeLocation({
          id: 'gps-current',
          name: `GPS (${lat.toFixed(2)}, ${lng.toFixed(2)})`,
          country: 'Current Location',
          lat,
          lng,
          defaultMethod: tradition === 'shia' ? 'Tehran' : 'Karachi',
        });
        setGpsLoading(false);
        setGpsMessage('Aapki maujooda location set ho gayi — offline calculations active.');
      },
      () => {
        setGpsLoading(false);
        setGpsMessage('Location permission nahi mili. Neeche se apna shehar select karein.');
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  // Azan lines shown below the selector (follows selected tradition)
  const displayedAzanLines = useMemo(
    () => getAzanLines(tradition, tradition === 'sunni' && previewSunniMode === 'fajr' ? 'fajr' : undefined),
    [tradition, previewSunniMode]
  );

  const prayerRows: { key: PrayerKey | 'juma'; time: Date; isCurrent: boolean }[] = [
    ...PRAYER_ORDER.map((key) => ({
      key,
      time: schedule[key],
      isCurrent: schedule.currentPrayer === key,
    })),
    {
      key: 'juma' as const,
      time: schedule.juma,
      isCurrent: false,
    },
  ];

  const isOfflineStatus =
    azanStatus?.toLowerCase().includes('internet') ||
    azanStatus?.toLowerCase().includes('download');

  return (
    <div className="space-y-6 pb-10">
      {/* Header & Location Controls */}
      <div className="flex flex-col gap-4 rounded-2xl border border-emerald-900/10 bg-white p-5 sm:flex-row sm:items-center sm:justify-between dark:border-emerald-400/15 dark:bg-[#0d2219]">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0f2419] dark:text-[#eaf3ee]">Namaz ke Auqaat</h1>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-[#4b6657] dark:text-emerald-200/75">
            <MapPin className="h-4 w-4 text-emerald-800 dark:text-emerald-300" aria-hidden="true" />
            <span className="font-semibold text-[#0f2419] dark:text-[#eaf3ee]">{location.name}</span>
            <span aria-hidden="true">·</span>
            <span>{location.country}</span>
          </div>
          {gpsMessage && <p className="mt-1.5 text-xs text-emerald-800 dark:text-emerald-300">{gpsMessage}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCityPickerOpen(true)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-emerald-900/15 bg-white px-4 text-xs font-semibold text-[#0f2419] hover:bg-emerald-50 dark:border-emerald-400/20 dark:bg-[#0a1b14] dark:text-emerald-100 dark:hover:bg-emerald-900/40 cursor-pointer whitespace-nowrap"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            City Select Karein
          </button>

          <button
            type="button"
            onClick={handleUseGPS}
            disabled={gpsLoading}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-800 px-4 text-xs font-semibold text-white hover:bg-emerald-900 disabled:opacity-60 dark:bg-emerald-700 dark:hover:bg-emerald-600 cursor-pointer whitespace-nowrap"
          >
            <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
            {gpsLoading ? 'Dhoond raha hai...' : 'Meri Location Use Karo'}
          </button>
        </div>
      </div>

      {/* Qibla Direction Quick Card */}
      <button
        type="button"
        onClick={onOpenQibla}
        className="flex w-full items-center justify-between gap-4 rounded-2xl border border-[#e5c158]/55 bg-gradient-to-r from-[#062017] via-[#0b3124] to-[#08291e] px-5 py-4 text-left text-white shadow-sm transition-all hover:border-[#f0cd6e] active:scale-[0.99] cursor-pointer"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#e5c158]/50 bg-[#062017] text-[#f0cd6e]">
            <Compass className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-lg font-bold text-white">Qibla Direction</span>
              <span className="font-urdu text-base text-[#f0cd6e]">قبلہ کی سمت</span>
            </div>
            <p className="text-xs font-medium text-[#f0cd6e]/90 tabular-nums">
              {location.name}: {Math.round(calculateQiblaBearing(location.lat, location.lng))}° (
              {getDirectionName(calculateQiblaBearing(location.lat, location.lng))})
            </p>
          </div>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e5c158]/45 bg-[#062017]/80 text-[#f0cd6e]">
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </span>
      </button>

      {/* Main 2-Column Split on Desktop */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left: Prayer Times Schedule */}
        <section className="space-y-3 lg:col-span-6">
          <div className="flex items-baseline justify-between px-1">
            <h2 className="text-base font-bold text-[#0f2419] dark:text-[#eaf3ee]">Aaj ke Timings</h2>
            <span className="text-xs text-[#4b6657] tabular-nums dark:text-emerald-200/75">
              Agli: {PRAYER_RAKATS[schedule.nextPrayer].name} ({schedule.countdownText})
            </span>
          </div>

          <div className="space-y-2.5">
            {prayerRows.map(({ key, time, isCurrent }) => {
              const info = PRAYER_RAKATS[key];
              const hasAlarm = key !== 'juma' && azanAlarmEnabled && alarms[key];

              return (
                <div
                  key={key}
                  className={`rounded-2xl border p-4 transition-colors ${
                    isCurrent
                      ? 'border-emerald-800 bg-emerald-800 text-white dark:border-emerald-400 dark:bg-emerald-700'
                      : 'border-emerald-900/10 bg-white text-[#0f2419] dark:border-emerald-400/15 dark:bg-[#0d2219] dark:text-[#eaf3ee]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-lg font-bold">{info.name}</span>
                        <span
                          className={`font-urdu text-base ${
                            isCurrent ? 'text-emerald-100' : 'text-emerald-800 dark:text-emerald-300'
                          }`}
                        >
                          {info.urduName}
                        </span>
                        {isCurrent && (
                          <span className="text-xs font-semibold text-emerald-100">
                            · Abhi Chal Rahi Hai
                          </span>
                        )}
                      </div>
                      <p
                        className={`mt-1 text-xs ${
                          isCurrent ? 'text-emerald-100/90' : 'text-[#4b6657] dark:text-emerald-200/75'
                        }`}
                      >
                        {info.sunnatNafl}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-lg font-bold tabular-nums">
                        {formatPrayerTime(time)}
                      </span>

                      {key !== 'juma' && (
                        <button
                          type="button"
                          onClick={() => onToggleAlarm(key)}
                          aria-label={`${info.name} Azan Alarm ${hasAlarm ? 'ON' : 'OFF'}`}
                          aria-pressed={hasAlarm}
                          className={`flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl transition-colors cursor-pointer ${
                            isCurrent
                              ? hasAlarm
                                ? 'bg-white text-emerald-900'
                                : 'bg-white/15 text-emerald-100 hover:bg-white/25'
                              : hasAlarm
                                ? 'bg-emerald-800 text-white hover:bg-emerald-900 dark:bg-emerald-600'
                                : 'border border-emerald-900/15 bg-emerald-50/50 text-[#556f61] hover:bg-emerald-50 dark:border-emerald-400/20 dark:bg-[#0a1b14] dark:text-emerald-200/70'
                          }`}
                        >
                          {hasAlarm ? (
                            <Bell className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <BellOff className="h-4 w-4" aria-hidden="true" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="px-1 text-xs text-[#4b6657] dark:text-emerald-200/70">
            {azanAlarmEnabled ? (
              'Ghanti ON karne par 5 minute pehle reminder aayegi aur Namaz ke waqt Stop dabane tak asli Muazzin ki Azan bajti rahegi.'
            ) : (
              <>
                Azan Alarm abhi OFF hai.{' '}
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="font-semibold text-emerald-800 underline dark:text-emerald-300 cursor-pointer"
                >
                  Settings se ON karein
                </button>
                .
              </>
            )}
          </p>
        </section>

        {/* Right: Azan Selection (Sunni & Ahl-e-Tashayyu) + Status + Exact Lyrics */}
        <section className="space-y-4 lg:col-span-6">
          <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 dark:border-emerald-400/15 dark:bg-[#0d2219]">
            <h2 className="text-base font-bold text-[#0f2419] dark:text-[#eaf3ee]">Azan Select Karein</h2>
            <p className="mt-0.5 text-xs text-[#4b6657] dark:text-emerald-200/75">
              Asli Muazzin ki MP3 recording — ek dafa load hone par offline save ho jati hai.
            </p>

            {/* Honest Loading / Offline Status Banner */}
            {(azanLoading || azanStatus) && (
              <div
                role="status"
                className={`mt-3 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                  isOfflineStatus
                    ? 'border-amber-500/40 bg-amber-50 text-amber-900 dark:border-amber-400/30 dark:bg-amber-950/40 dark:text-amber-200'
                    : azanLoading
                      ? 'border-emerald-800/20 bg-emerald-50 text-emerald-900 dark:border-emerald-400/25 dark:bg-emerald-900/35 dark:text-emerald-100'
                      : 'border-rose-500/30 bg-rose-50 text-rose-800 dark:border-rose-400/30 dark:bg-rose-950/40 dark:text-rose-200'
                }`}
              >
                {azanLoading ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
                ) : isOfflineStatus ? (
                  <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : null}
                <span>{azanStatus || 'Azan load ho rahi hai...'}</span>
              </div>
            )}

            <div className="mt-4 space-y-3">
              {(['sunni', 'shia'] as const).map((opt) => {
                const isSelected = tradition === opt;
                const isThisPlaying = previewTradition === opt;
                const isCached =
                  opt === 'shia'
                    ? azanCacheStatus.shia
                    : previewSunniMode === 'fajr'
                      ? azanCacheStatus['sunni-fajr']
                      : azanCacheStatus['sunni-regular'];
                const label = opt === 'sunni' ? 'Sunni Azan' : 'Ahl-e-Tashayyu Azan';
                const sub =
                  opt === 'sunni'
                    ? previewSunniMode === 'fajr'
                      ? 'Asli Fajr Azan — Mishary Alafasy (As-salaatu khayrun minan nawm)'
                      : 'Asli Sunni Azan MP3 (Regular)'
                    : 'Rahim Moazenzadeh Ardebili (Aliyyan Waliyyullah & Khayril Amal)';

                return (
                  <div
                    key={opt}
                    className={`rounded-xl border p-4 transition-colors ${
                      isSelected
                        ? 'border-emerald-800 bg-emerald-50/70 dark:border-emerald-400 dark:bg-emerald-900/30'
                        : 'border-emerald-900/10 bg-white dark:border-emerald-400/15 dark:bg-[#0a1b14]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onChangeTradition(opt)}
                        className="flex flex-1 items-start gap-3 text-left cursor-pointer"
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            isSelected
                              ? 'border-emerald-800 bg-emerald-800 text-white dark:border-emerald-400 dark:bg-emerald-500 dark:text-emerald-950'
                              : 'border-emerald-900/30 bg-white dark:border-emerald-400/40 dark:bg-transparent'
                          }`}
                        >
                          {isSelected && <Check className="h-3 w-3" aria-hidden="true" />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[#0f2419] dark:text-[#eaf3ee]">{label}</span>
                            {isCached && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                Saved
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-xs text-[#4b6657] dark:text-emerald-200/75">{sub}</div>
                        </div>
                      </button>
                    </div>

                    {/* Sunni Regular vs Fajr selector */}
                    {opt === 'sunni' && (
                      <div className="mt-3 flex items-center gap-1.5 pl-8">
                        <button
                          type="button"
                          onClick={() => {
                            onChangePreviewSunniMode('regular');
                            if (previewTradition === 'sunni') onPreviewStop();
                          }}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                            previewSunniMode === 'regular'
                              ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                              : 'border border-emerald-900/15 bg-white text-[#4b6657] dark:border-emerald-400/20 dark:bg-[#0d2219] dark:text-emerald-200/80'
                          }`}
                        >
                          Regular
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onChangePreviewSunniMode('fajr');
                            if (previewTradition === 'sunni') onPreviewStop();
                          }}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                            previewSunniMode === 'fajr'
                              ? 'bg-emerald-800 text-white dark:bg-emerald-600'
                              : 'border border-emerald-900/15 bg-white text-[#4b6657] dark:border-emerald-400/20 dark:bg-[#0d2219] dark:text-emerald-200/80'
                          }`}
                        >
                          Fajr (As-salaatu khayrun minan nawm)
                        </button>
                      </div>
                    )}

                    {/* Play / Pause / Stop & Download karo on BOTH options */}
                    <div className="mt-3 flex flex-wrap items-center gap-2 pl-8">
                      <button
                        type="button"
                        onClick={() => {
                          onChangeTradition(opt);
                          onPreviewPlay(opt, opt === 'sunni' ? previewSunniMode : undefined);
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-800 px-3.5 text-xs font-semibold text-white hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600 cursor-pointer whitespace-nowrap"
                      >
                        {isThisPlaying && azanLoading ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <Play className="h-3.5 w-3.5 fill-white" aria-hidden="true" />
                        )}
                        {isThisPlaying && previewPaused ? 'Resume' : 'Play'}
                      </button>
                      <button
                        type="button"
                        onClick={onPreviewPause}
                        disabled={!isThisPlaying || previewPaused || azanLoading}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-900/15 bg-white px-3 text-xs font-semibold text-[#0f2419] hover:bg-emerald-50 disabled:opacity-45 dark:border-emerald-400/20 dark:bg-[#0d2219] dark:text-emerald-100 cursor-pointer whitespace-nowrap"
                      >
                        <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                        Pause
                      </button>
                      <button
                        type="button"
                        onClick={onPreviewStop}
                        disabled={!isThisPlaying}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-900/15 bg-white px-3 text-xs font-semibold text-[#0f2419] hover:bg-emerald-50 disabled:opacity-45 dark:border-emerald-400/20 dark:bg-[#0d2219] dark:text-emerald-100 cursor-pointer whitespace-nowrap"
                      >
                        <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        Stop
                      </button>

                      {(() => {
                        const targetVariant: AzanVariant =
                          opt === 'shia'
                            ? 'shia'
                            : previewSunniMode === 'fajr'
                              ? 'sunni-fajr'
                              : 'sunni-regular';
                        const isDownloadingThis = downloadingVariant === targetVariant;
                        const pct = downloadProgress[targetVariant];
                        const dlLabel =
                          opt === 'shia'
                            ? 'Ahl-e-Tashayyu Azan Download'
                            : previewSunniMode === 'fajr'
                              ? 'Sunni Fajr Download'
                              : 'Sunni Azan Download';

                        return (
                          <button
                            type="button"
                            onClick={() => void handleDownloadAzan(targetVariant)}
                            disabled={isDownloadingThis || Boolean(downloadingVariant)}
                            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-70 ${
                              isCached
                                ? 'border border-emerald-700/30 bg-emerald-100/80 text-emerald-900 dark:border-emerald-400/40 dark:bg-emerald-900/50 dark:text-emerald-100'
                                : 'border border-emerald-800 bg-white text-emerald-900 hover:bg-emerald-50 dark:border-emerald-400/50 dark:bg-[#0d2219] dark:text-emerald-200 dark:hover:bg-emerald-900/40'
                            }`}
                          >
                            {isDownloadingThis ? (
                              <>
                                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                <span className="tabular-nums">{pct ?? 0}%</span>
                              </>
                            ) : isCached ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
                                <span>{dlLabel}</span>
                              </>
                            ) : (
                              <>
                                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{dlLabel}</span>
                              </>
                            )}
                          </button>
                        );
                      })()}
                    </div>

                    {/* Live Download Progress Bar / Saved Confirmation / Error */}
                    {(() => {
                      const targetVariant: AzanVariant =
                        opt === 'shia'
                          ? 'shia'
                          : previewSunniMode === 'fajr'
                            ? 'sunni-fajr'
                            : 'sunni-regular';
                      const isDownloadingThis = downloadingVariant === targetVariant;
                      const pct = downloadProgress[targetVariant] ?? 0;
                      const err = downloadError[targetVariant];

                      if (isDownloadingThis) {
                        return (
                          <div className="mt-2.5 pl-8">
                            <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                              <span>Download ho rahi hai...</span>
                              <span className="tabular-nums">{pct}%</span>
                            </div>
                            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-emerald-900/10 dark:bg-emerald-400/15">
                              <div
                                className="h-full rounded-full bg-emerald-700 transition-all duration-150 dark:bg-emerald-400"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      }

                      if (isCached) {
                        return (
                          <p className="mt-2 flex items-center gap-1.5 pl-8 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{AZAN_SAVED_TEXT}</span>
                          </p>
                        );
                      }

                      if (err) {
                        return (
                          <p className="mt-2 flex items-center gap-1.5 pl-8 text-xs font-semibold text-amber-800 dark:text-amber-300">
                            <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{err}</span>
                          </p>
                        );
                      }

                      return null;
                    })()}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Azan Words in Arabic & Roman Urdu */}
          <div className="rounded-2xl border border-emerald-900/10 bg-white p-5 dark:border-emerald-400/15 dark:bg-[#0d2219]">
            <div className="flex items-baseline justify-between gap-2 border-b border-emerald-900/8 pb-3 dark:border-emerald-400/15">
              <h3 className="text-base font-bold text-[#0f2419] dark:text-[#eaf3ee]">
                {tradition === 'shia' ? 'Ahl-e-Tashayyu Azan Alfaaz' : 'Sunni Azan Alfaaz'}
              </h3>
              <span className="text-xs text-[#4b6657] dark:text-emerald-200/75">Arabic &amp; Roman Urdu</span>
            </div>

            <div className="mt-3 divide-y divide-emerald-900/8 dark:divide-emerald-400/15">
              {displayedAzanLines.map((line, idx) => {
                const isLineActive = previewTradition === tradition && previewLineIndex === idx;
                return (
                  <div
                    key={line.id}
                    className={`rounded-lg px-2 py-3 transition-colors ${
                      isLineActive ? 'bg-emerald-800/10 dark:bg-emerald-500/20' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="text-xs font-semibold text-emerald-800 tabular-nums shrink-0 pt-1 dark:text-emerald-300">
                        {line.count}×
                      </div>
                      <div className="flex-1 text-right">
                        <p className="font-arabic text-2xl leading-relaxed text-[#0f2419] dark:text-[#eaf3ee]">
                          {line.arabic}
                        </p>
                      </div>
                    </div>
                    <div className="mt-1 pl-7">
                      <p className="text-sm font-medium text-emerald-900 dark:text-emerald-300">{line.roman}</p>
                      <p className="font-urdu text-sm text-[#4b6657] dark:text-emerald-200/80">{line.urduMeaning}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* City Picker Modal */}
      {cityPickerOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4 backdrop-blur-xs">
          <div className="flex max-h-[82vh] w-full max-w-md flex-col rounded-t-3xl bg-white sm:rounded-2xl shadow-xl border border-emerald-900/10 dark:border-emerald-400/15 dark:bg-[#0d2219]">
            <div className="flex items-center justify-between border-b border-emerald-900/8 px-5 py-4 dark:border-emerald-400/15">
              <h3 className="text-base font-bold text-[#0f2419] dark:text-[#eaf3ee]">Location Select Karein</h3>
              <button
                type="button"
                onClick={() => setCityPickerOpen(false)}
                aria-label="Close"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[#4b6657] hover:bg-emerald-50 dark:text-emerald-200/80 dark:hover:bg-emerald-900/40 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-4 border-b border-emerald-900/8 dark:border-emerald-400/15">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5b7768] dark:text-emerald-300/70" aria-hidden="true" />
                <input
                  type="search"
                  value={citySearch}
                  onChange={(e) => setCitySearch(e.target.value)}
                  placeholder="Shehar ya mulk search karein..."
                  autoFocus
                  className="h-11 w-full rounded-xl border border-emerald-900/15 bg-[#f6f9f7] pl-9 pr-4 text-sm text-[#0f2419] focus:border-emerald-700 focus:outline-none dark:border-emerald-400/20 dark:bg-[#0a1b14] dark:text-[#eaf3ee]"
                />
              </div>
            </div>

            <div className="overflow-y-auto divide-y divide-emerald-900/8 px-2 pb-4 dark:divide-emerald-400/15">
              {filteredCities.map((city) => {
                const isSelected = city.id === location.id;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => {
                      onChangeLocation(city);
                      setCityPickerOpen(false);
                      setCitySearch('');
                      setGpsMessage(null);
                    }}
                    className={`flex w-full min-h-[52px] items-center justify-between px-3 py-2.5 text-left rounded-xl transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-900/45 dark:text-emerald-200'
                        : 'hover:bg-emerald-50/60 dark:hover:bg-emerald-900/30'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#0f2419] dark:text-[#eaf3ee]">{city.name}</div>
                      <div className="text-xs text-[#4b6657] dark:text-emerald-200/70">{city.country}</div>
                    </div>
                    {isSelected && <Check className="h-4 w-4 text-emerald-800 dark:text-emerald-300" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
