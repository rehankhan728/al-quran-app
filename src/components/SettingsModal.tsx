import { type MutableRefObject, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Bell,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  Heart,
  Loader2,
  MapPin,
  Mic,
  Moon,
  Pause,
  Play,
  Search,
  Share2,
  Square,
  Trash2,
  Type,
  Vibrate,
  Volume2,
  X,
} from 'lucide-react';
import { PRAYER_RAKATS } from '../data/azanTexts';
import { CITIES_LIST } from '../data/cities';
import { DUAS_LIST } from '../data/duas';
import { getMoazanById, MOAZANS_LIST } from '../data/moazans';
import { getQariById, QARIS_LIST } from '../data/qaris';
import { SURAH_URDU_NAMES } from '../data/surahUrduNames';
import {
  azanPlayer,
  downloadAzanVariant,
  type AzanVariant,
} from '../services/azanAudio';
import { registerAudioStopHook } from '../services/globalBack';
import type {
  AzanTradition,
  CityLocation,
  MoazanId,
  PrayerAlarmSettings,
  PrayerKey,
  QariId,
  ReminderMinutes,
  SurahMeta,
  TarjumaMode,
  ThemeMode,
} from '../types';
import { PRAYER_ORDER } from '../utils/prayerTimes';

const PRIORITY_CITIES = [
  'Lahore',
  'Karachi',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
];

const TARJUMA_LABELS: Record<TarjumaMode, string> = {
  roman: 'Roman Urdu',
  urdu: 'Urdu',
  english: 'English',
};

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  location: CityLocation;
  onChangeLocation: (city: CityLocation) => void;
  namazMethod: AzanTradition;
  onChangeNamazMethod: (m: AzanTradition) => void;
  azanAlarmEnabled: boolean;
  onToggleAzanAlarm: (enabled: boolean) => void;
  tradition: AzanTradition;
  onChangeTradition: (t: AzanTradition) => void;
  moazanId: MoazanId;
  onChangeMoazan: (id: MoazanId) => void;
  azanCacheStatus: Record<AzanVariant, boolean>;
  onAzanCachedChange: (variant: AzanVariant, cached: boolean) => void;
  qariId: QariId;
  onChangeQari: (id: QariId) => void;
  tarjumaMode: TarjumaMode;
  onChangeTarjumaMode: (mode: TarjumaMode) => void;
  theme: ThemeMode;
  onToggleTheme: (mode: ThemeMode) => void;
  textScale: number;
  onChangeTextScale: (scale: number) => void;
  tasbeehVibration: boolean;
  onToggleTasbeehVibration: (enabled: boolean) => void;
  reminderMinutes: ReminderMinutes;
  onChangeReminderMinutes: (m: ReminderMinutes) => void;
  favoriteSurahs: number[];
  onToggleFavoriteSurah: (surahNumber: number) => void;
  favoriteDuas: string[];
  onToggleFavoriteDua: (duaId: string) => void;
  onOpenSurahFromSettings: (surahNumber: number) => void;
  onOpenDuasFromSettings: () => void;
  savedAzanCount: number;
  savedSurahCount: number;
  savedDuaCount: number;
  onDeleteAllSavedAudio: () => Promise<void>;
  alarms: PrayerAlarmSettings;
  onToggleAlarm: (prayer: PrayerKey) => void;
  notifPermission: 'default' | 'granted' | 'denied' | 'unsupported';
  exactAlarmAllowed?: boolean;
  batteryUnrestricted?: boolean;
  isAndroidNative?: boolean;
  onRequestNotifPermission: () => Promise<void>;
  onRequestBatteryUnrestricted?: () => Promise<void>;
  onOpenBackgroundSettings?: () => Promise<void>;
  onTestAzanNow: () => void;
  onScheduleTestAlarm2Min: () => void;
  testAlarmRemainingSec: number | null;
  onCancelTestAlarm: () => void;
  backHandlerRef?: MutableRefObject<(() => boolean) | null>;
}

type SubPanel =
  | 'none'
  | 'city'
  | 'qari'
  | 'reminder'
  | 'favorites'
  | 'method'
  | 'azan'
  | 'moazan'
  | 'azanPrayers'
  | 'tarjuma';

function GoldSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
        checked
          ? 'border-[#e5c158] bg-[#e5c158]'
          : 'border-emerald-300/30 bg-[#062017]'
      }`}
    >
      <span
        className={`inline-block h-5 w-5 transform rounded-full shadow transition-transform ${
          checked ? 'translate-x-7 bg-[#062319]' : 'translate-x-1 bg-emerald-100/70'
        }`}
      />
    </button>
  );
}

export function SettingsModal({
  open,
  onClose,
  location,
  onChangeLocation,
  namazMethod,
  onChangeNamazMethod,
  azanAlarmEnabled,
  onToggleAzanAlarm,
  tradition,
  onChangeTradition,
  moazanId,
  onChangeMoazan,
  azanCacheStatus,
  onAzanCachedChange,
  qariId,
  onChangeQari,
  tarjumaMode,
  onChangeTarjumaMode,
  theme,
  onToggleTheme,
  textScale,
  onChangeTextScale,
  tasbeehVibration,
  onToggleTasbeehVibration,
  reminderMinutes,
  onChangeReminderMinutes,
  favoriteSurahs,
  onToggleFavoriteSurah,
  favoriteDuas,
  onToggleFavoriteDua,
  onOpenSurahFromSettings,
  onOpenDuasFromSettings,
  savedAzanCount,
  savedSurahCount,
  savedDuaCount,
  onDeleteAllSavedAudio,
  alarms,
  onToggleAlarm,
  notifPermission,
  exactAlarmAllowed = true,
  batteryUnrestricted = true,
  isAndroidNative = false,
  onRequestNotifPermission,
  onRequestBatteryUnrestricted,
  onOpenBackgroundSettings,
  onTestAzanNow,
  onScheduleTestAlarm2Min,
  testAlarmRemainingSec,
  onCancelTestAlarm,
  backHandlerRef,
}: SettingsModalProps) {
  const [panel, setPanel] = useState<SubPanel>('none');
  const [citySearch, setCitySearch] = useState('');
  const [surahsMeta, setSurahsMeta] = useState<SurahMeta[]>([]);

  // Dual Azan download progress state
  const [dlActive, setDlActive] = useState(false);
  const [dlPercent, setDlPercent] = useState(0);
  const [dlStatus, setDlStatus] = useState<string | null>(null);

  // Qari real audio preview player
  const qariAudioRef = useRef<HTMLAudioElement | null>(null);
  const [playingQariId, setPlayingQariId] = useState<QariId | null>(null);
  const [qariPaused, setQariPaused] = useState(false);
  const [qariError, setQariError] = useState<string | null>(null);

  // Moazan offline audio preview state
  const [playingMoazanId, setPlayingMoazanId] = useState<MoazanId | null>(null);
  const [moazanError, setMoazanError] = useState<string | null>(null);
  const playingMoazanRef = useRef<MoazanId | null>(null);

  // Delete saved audio confirmation
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deletedMsg, setDeletedMsg] = useState<string | null>(null);

  const stopQariPreview = () => {
    if (qariAudioRef.current) {
      qariAudioRef.current.pause();
      qariAudioRef.current.currentTime = 0;
      qariAudioRef.current = null;
    }
    setPlayingQariId(null);
    setQariPaused(false);
  };

  const stopMoazanPreview = () => {
    if (playingMoazanRef.current !== null) {
      azanPlayer.stop();
      playingMoazanRef.current = null;
    }
    setPlayingMoazanId(null);
    setMoazanError(null);
  };

  useEffect(() => {
    if (!open) {
      stopQariPreview();
      stopMoazanPreview();
      setPanel('none');
      setConfirmDelete(false);
      setDeletedMsg(null);
    }
  }, [open]);

  useEffect(() => {
    if (open && surahsMeta.length === 0) {
      fetch('/data/surahs-meta.json')
        .then((r) => (r.ok ? r.json() : []))
        .then((data: SurahMeta[]) => setSurahsMeta(data))
        .catch(() => {});
    }
  }, [open, surahsMeta.length]);

  useEffect(() => {
    const unregister = registerAudioStopHook(() => {
      if (playingMoazanRef.current !== null) {
        stopMoazanPreview();
        return true;
      }
      if (qariAudioRef.current && !qariAudioRef.current.paused) {
        stopQariPreview();
        return true;
      }
      return false;
    });
    return () => {
      unregister();
      stopQariPreview();
      stopMoazanPreview();
    };
  }, []);

  useEffect(() => {
    if (!backHandlerRef) return;
    backHandlerRef.current = () => {
      if (!open) return false;
      if (playingMoazanRef.current !== null) {
        stopMoazanPreview();
        return true;
      }
      if (panel !== 'none') {
        stopQariPreview();
        setPanel('none');
        return true;
      }
      onClose();
      return true;
    };
    return () => {
      backHandlerRef.current = null;
    };
  }, [backHandlerRef, onClose, open, panel]);

  const orderedCities = useMemo(() => {
    const priority = PRIORITY_CITIES.map((name) =>
      CITIES_LIST.find((c) => c.name.toLowerCase() === name.toLowerCase())
    ).filter(Boolean) as CityLocation[];
    const rest = CITIES_LIST.filter(
      (c) => !PRIORITY_CITIES.some((p) => p.toLowerCase() === c.name.toLowerCase())
    );
    const all = [...priority, ...rest];
    const q = citySearch.trim().toLowerCase();
    if (!q) return all;
    return all.filter(
      (c) => c.name.toLowerCase().includes(q) || c.country.toLowerCase().includes(q)
    );
  }, [citySearch]);

  if (!open) return null;

  const activeQari = getQariById(qariId);
  const activeMoazan = getMoazanById(moazanId);
  const bothAzanDownloaded = azanCacheStatus['sunni-regular'] && azanCacheStatus.shia;
  const decrease = () => onChangeTextScale(Math.max(0.85, Number((textScale - 0.1).toFixed(2))));
  const increase = () => onChangeTextScale(Math.min(1.45, Number((textScale + 0.1).toFixed(2))));
  const percent = Math.round(textScale * 100);
  const hasAnySaved = savedAzanCount > 0 || savedSurahCount > 0 || savedDuaCount > 0;

  const handleDownloadBothAzans = async () => {
    if (dlActive) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setDlStatus('Pehle net on karke Azan download karo');
      return;
    }
    setDlActive(true);
    setDlStatus(null);
    setDlPercent(2);

    const r1 = await downloadAzanVariant('sunni-regular', (p) => {
      setDlPercent(Math.round(p * 0.5));
    });
    if (r1.ok) onAzanCachedChange('sunni-regular', true);

    const r2 = await downloadAzanVariant('shia', (p) => {
      setDlPercent(Math.round(50 + p * 0.5));
    });
    if (r2.ok) onAzanCachedChange('shia', true);

    setDlActive(false);
    if (r1.ok && r2.ok) {
      setDlPercent(100);
      setDlStatus('Dono Azan save ho gayi, ab net off par bhi bajengi');
    } else if (r1.ok || r2.ok) {
      setDlStatus('Ek Azan save ho gayi. Dobara dabain taake dono save ho jayein.');
    } else {
      setDlStatus(r1.message || r2.message || 'Azan download nahi ho saki.');
    }
  };

  const handlePlayQariSample = async (id: QariId) => {
    setQariError(null);
    if (playingQariId === id && qariPaused && qariAudioRef.current) {
      try {
        await qariAudioRef.current.play();
        setQariPaused(false);
      } catch {
        setQariError('Awaz chalane ke liye internet check karein.');
      }
      return;
    }
    stopQariPreview();
    const q = getQariById(id);
    const audio = new Audio(q.sampleUrl);
    qariAudioRef.current = audio;
    setPlayingQariId(id);
    setQariPaused(false);
    audio.onended = () => stopQariPreview();
    audio.onerror = () => {
      stopQariPreview();
      setQariError(`${q.name} ki sample recording load nahi hui.`);
    };
    try {
      await audio.play();
    } catch {
      stopQariPreview();
      setQariError('Internet check karke Play dobara dabayein.');
    }
  };

  const handlePauseQariSample = () => {
    if (qariAudioRef.current && !qariAudioRef.current.paused) {
      qariAudioRef.current.pause();
      setQariPaused(true);
    }
  };

  const handleToggleMoazanPreview = (id: MoazanId) => {
    setMoazanError(null);
    if (playingMoazanRef.current === id) {
      stopMoazanPreview();
      return;
    }
    stopQariPreview();
    playingMoazanRef.current = id;
    setPlayingMoazanId(id);
    void azanPlayer.playMoazan(id, {
      onComplete: () => {
        if (playingMoazanRef.current === id) {
          playingMoazanRef.current = null;
          setPlayingMoazanId(null);
        }
      },
      onError: (msg) => {
        if (playingMoazanRef.current === id) {
          playingMoazanRef.current = null;
          setPlayingMoazanId(null);
          setMoazanError(msg);
        }
      },
    });
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    await onDeleteAllSavedAudio();
    setDeleting(false);
    setConfirmDelete(false);
    setDlPercent(0);
    setDlStatus(null);
    setDeletedMsg('Save ki hui tamam awaz delete ho gayi.');
  };

  const shareText = encodeURIComponent(
    `Al-Quran Kareem — Islamic App (Quran, Roman Urdu/Urdu/English Tarjuma, 7 Qaris, Duas, Tasbeeh, Namaz timings & Asli Azan Alarm)\n${window.location.origin}`
  );
  const whatsappUrl = `https://wa.me/?text=${shareText}`;

  const rowCls =
    'flex w-full items-center justify-between gap-3 rounded-2xl border border-[#e5c158]/18 bg-[#0b3124] px-4 py-3.5 text-left transition-colors hover:border-[#e5c158]/40 hover:bg-[#0e3a2b]';

  const iconBoxCls =
    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#07241a] text-[#e5c158] border border-[#e5c158]/20';

  const favSurahItems = favoriteSurahs
    .map((n) => surahsMeta.find((s) => s.number === n))
    .filter(Boolean) as SurahMeta[];
  const favDuaItems = favoriteDuas
    .map((id) => DUAS_LIST.find((d) => d.id === id))
    .filter(Boolean) as typeof DUAS_LIST;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Setting"
      className="fixed inset-0 z-50 overflow-y-auto bg-[#062319] text-[#f3f6f4]"
    >
      <div className="mx-auto flex min-h-screen max-w-lg flex-col px-4 py-6 pb-12">
        {/* Big Top Header */}
        <header className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (panel !== 'none') {
                  stopQariPreview();
                  stopMoazanPreview();
                  setPanel('none');
                } else {
                  stopMoazanPreview();
                  onClose();
                }
              }}
              aria-label={panel !== 'none' ? 'Back to settings' : 'Back'}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#e5c158]/30 bg-[#0b3124] text-[#e5c158] hover:bg-[#114231] cursor-pointer"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-3xl font-bold tracking-tight text-white">Setting</h1>
              <p className="mt-0.5 text-xs text-[#e5c158]/90">
                {panel === 'none'
                  ? 'Apni pasand ke mutabiq App set karein'
                  : 'Wapas jaane ke liye arrow dabayein'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#e5c158]/30 bg-[#0b3124] text-[#e5c158] hover:bg-[#114231] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* ---------- MAIN 13-ITEM LIST ---------- */}
        {panel === 'none' && (
          <div className="space-y-3 flex-1">
            {/* 1. Sheher Select Karo */}
            <button
              type="button"
              onClick={() => setPanel('city')}
              className={`${rowCls} cursor-pointer`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className={iconBoxCls}>
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-white">Sheher Select Karo</div>
                  <div className="text-xs font-medium text-[#e5c158] truncate">{location.name}</div>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#e5c158]/70" />
            </button>

            {/* 2. Namaz ka Tareeqa */}
            <button
              type="button"
              onClick={() => setPanel('method')}
              className={`${rowCls} cursor-pointer`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className={iconBoxCls}>
                  <Clock className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-white">Namaz ka Tareeqa</div>
                  <div className="text-xs font-medium text-[#e5c158]">
                    {namazMethod === 'shia' ? 'Ahl-e-Tashayyu' : 'Ahl-e-Sunnat'}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#e5c158]/70" />
            </button>

            {/* 3. Azan Alarm + Red Permission Warning + Har Namaz & Test Azan */}
            <div className="rounded-2xl border border-[#e5c158]/18 bg-[#0b3124] p-4 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className={iconBoxCls}>
                    <Bell className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[15px] font-bold text-white">Azan Alarm</div>
                    <div className="text-xs text-emerald-200/75">
                      {azanAlarmEnabled ? 'ON — Namaz ke waqt bajega' : 'OFF — Band hai'}
                    </div>
                  </div>
                </div>
                <GoldSwitch
                  checked={azanAlarmEnabled}
                  onChange={() => onToggleAzanAlarm(!azanAlarmEnabled)}
                  label="Azan Alarm ON ya OFF"
                />
              </div>

              {(notifPermission !== 'granted' || !exactAlarmAllowed || !batteryUnrestricted) && (
                <div className="rounded-xl border border-rose-500/60 bg-rose-950/65 p-3">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-rose-200">
                        Azan ke liye permission on karein
                      </p>
                      <p className="mt-0.5 text-[11px] text-rose-100/80">
                        {!exactAlarmAllowed
                          ? 'Alarms & reminders permission allow karein taake Namaz ka alarm band app me bhi exact waqt par baje.'
                          : !batteryUnrestricted
                            ? 'Battery Unrestricted allow karein taake phone app ko background mein band na kare.'
                            : notifPermission === 'denied'
                              ? 'Notification settings se allow karein taake Azan aur reminder waqt par mil sakein.'
                              : 'Azan aur namaz reminder ke liye notification permission allow karein.'}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {((notifPermission !== 'granted' && notifPermission !== 'denied' && notifPermission !== 'unsupported') || !exactAlarmAllowed) && (
                          <button
                            type="button"
                            onClick={() => void onRequestNotifPermission()}
                            className="rounded-lg bg-rose-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-rose-500 cursor-pointer"
                          >
                            {notifPermission !== 'granted'
                              ? 'Notifications Allow'
                              : 'Alarms & Reminders On'}
                          </button>
                        )}
                        {isAndroidNative && !batteryUnrestricted && onRequestBatteryUnrestricted && (
                          <button
                            type="button"
                            onClick={() => void onRequestBatteryUnrestricted()}
                            className="rounded-lg border border-amber-400/50 bg-amber-500/20 px-3 py-1.5 text-[11px] font-bold text-amber-200 hover:bg-amber-500/30 cursor-pointer"
                          >
                            Battery Unrestricted
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {isAndroidNative && onOpenBackgroundSettings && (
                <button
                  type="button"
                  onClick={() => void onOpenBackgroundSettings()}
                  className="flex w-full items-center justify-between rounded-xl border border-[#e5c158]/20 bg-[#07241a] px-3.5 py-2.5 text-left hover:border-[#e5c158]/45 cursor-pointer"
                >
                  <div>
                    <div className="text-xs font-bold text-white">Background / Auto-Start Settings</div>
                    <div className="text-[11px] text-emerald-200/75">
                      Infinix XOS mein app background mein zinda rakhne ke liye ON karein
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#e5c158]/70" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setPanel('azanPrayers')}
                className="flex w-full items-center justify-between rounded-xl border border-[#e5c158]/20 bg-[#07241a] px-3.5 py-2.5 text-left hover:border-[#e5c158]/45 cursor-pointer"
              >
                <div>
                  <div className="text-xs font-bold text-white">Har Namaz ka Alarm (Fajr–Isha)</div>
                  <div className="text-[11px] text-[#e5c158] tabular-nums">
                    {PRAYER_ORDER.filter((k) => alarms[k]).length} / 5 ON
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-[#e5c158]/70" />
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onTestAzanNow();
                    onClose();
                  }}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-[#e5c158] px-3 text-xs font-bold text-[#062319] hover:bg-[#f0cd6e] cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Test Azan
                </button>
                {testAlarmRemainingSec !== null ? (
                  <button
                    type="button"
                    onClick={onCancelTestAlarm}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl border border-amber-400/50 bg-amber-950/50 px-2.5 text-xs font-bold text-amber-200 tabular-nums cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                    {Math.floor(testAlarmRemainingSec / 60)}:
                    {String(testAlarmRemainingSec % 60).padStart(2, '0')} Band
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onScheduleTestAlarm2Min}
                    className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-[#e5c158]/35 bg-[#07241a] px-2.5 text-xs font-semibold text-[#e5c158] hover:bg-[#114231] cursor-pointer"
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    2 Min Test
                  </button>
                )}
              </div>
            </div>

            {/* 4. Azan Select */}
            <button
              type="button"
              onClick={() => setPanel('azan')}
              className={`${rowCls} cursor-pointer`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className={iconBoxCls}>
                  <Volume2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-white">Azan Select</div>
                  <div className="text-xs font-medium text-[#e5c158]">
                    {tradition === 'shia' ? 'Ahl-e-Tashayyu' : 'Ahl-e-Sunnat'}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#e5c158]/70" />
            </button>

            {/* 4B. Moazan Select Karein (6 Offline Bundled Moazans) */}
            <button
              type="button"
              onClick={() => setPanel('moazan')}
              className={`${rowCls} cursor-pointer`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className={iconBoxCls}>
                  <Mic className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-white">Moazan Select Karein</div>
                  <div className="text-xs font-medium text-[#e5c158] truncate">
                    {activeMoazan.name}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#e5c158]/70" />
            </button>

            {/* 5. Azan Download */}
            <div className="rounded-2xl border border-[#e5c158]/18 bg-[#0b3124] px-4 py-3.5">
              <button
                type="button"
                onClick={() => void handleDownloadBothAzans()}
                disabled={dlActive}
                className="flex w-full items-center justify-between gap-3 text-left cursor-pointer disabled:opacity-80"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className={iconBoxCls}>
                    {dlActive ? (
                      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    ) : bothAzanDownloaded ? (
                      <CheckCircle2 className="h-5 w-5 text-[#e5c158]" aria-hidden="true" />
                    ) : (
                      <Download className="h-5 w-5" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[15px] font-bold text-white">Azan Download</div>
                    <div className="text-xs text-emerald-200/75">
                      {bothAzanDownloaded ? 'Save ho gayi · Net off par bhi bajegi' : 'Net off par bhi bajegi'}
                    </div>
                  </div>
                </div>
                {dlActive ? (
                  <span className="text-sm font-bold text-[#e5c158] tabular-nums">{dlPercent}%</span>
                ) : bothAzanDownloaded ? (
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-[#e5c158]" aria-hidden="true" />
                ) : (
                  <Download className="h-5 w-5 shrink-0 text-[#e5c158]" aria-hidden="true" />
                )}
              </button>

              {dlActive && (
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#062017]">
                  <div
                    className="h-full rounded-full bg-[#e5c158] transition-all duration-150"
                    style={{ width: `${dlPercent}%` }}
                  />
                </div>
              )}

              {dlStatus && (
                <p className="mt-2 pl-13 text-xs font-medium text-[#e5c158]">{dlStatus}</p>
              )}
            </div>

            {/* 6. Qari Select Karo */}
            <button
              type="button"
              onClick={() => setPanel('qari')}
              className={`${rowCls} cursor-pointer`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className={iconBoxCls}>
                  <Mic className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-white">Qari Select Karo</div>
                  <div className="text-xs font-semibold text-[#e5c158] truncate">
                    {activeQari.name}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#e5c158]/70" />
            </button>

            {/* 7. Tarjuma */}
            <button
              type="button"
              onClick={() => setPanel('tarjuma')}
              className={`${rowCls} cursor-pointer`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className={iconBoxCls}>
                  <BookOpen className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-white">Tarjuma</div>
                  <div className="text-xs font-medium text-[#e5c158]">
                    {TARJUMA_LABELS[tarjumaMode]}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#e5c158]/70" />
            </button>

            {/* 8. Dark Mode / White Mode */}
            <div className={rowCls}>
              <div className="flex items-center gap-3.5 min-w-0">
                <span className={iconBoxCls}>
                  <Moon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-white">Dark Mode / White Mode</div>
                  <div className="text-xs text-[#e5c158]">Dark Green</div>
                </div>
              </div>
              <GoldSwitch
                checked={theme === 'dark'}
                onChange={() => onToggleTheme(theme === 'dark' ? 'light' : 'dark')}
                label="Dark Mode ya White Mode"
              />
            </div>

            {/* 9. Text Size */}
            <div className={rowCls}>
              <div className="flex items-center gap-3.5 min-w-0">
                <span className={iconBoxCls}>
                  <Type className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-white">Text Size</div>
                  <div className="text-xs text-emerald-200/75 tabular-nums">{percent}%</div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={decrease}
                  disabled={textScale <= 0.85}
                  className="min-h-[38px] min-w-[46px] rounded-xl border border-[#e5c158]/35 bg-[#07241a] px-2.5 text-sm font-bold text-[#e5c158] hover:bg-[#114231] disabled:opacity-40 cursor-pointer"
                >
                  A-
                </button>
                <button
                  type="button"
                  onClick={increase}
                  disabled={textScale >= 1.45}
                  className="min-h-[38px] min-w-[46px] rounded-xl bg-[#e5c158] px-2.5 text-sm font-bold text-[#062319] hover:bg-[#f0cd6e] disabled:opacity-40 cursor-pointer"
                >
                  A+
                </button>
              </div>
            </div>

            {/* 10. Tasbeeh Vibration */}
            <div className={rowCls}>
              <div className="flex items-center gap-3.5 min-w-0">
                <span className={iconBoxCls}>
                  <Vibrate className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-white">Tasbeeh Vibration</div>
                  <div className="text-xs text-emerald-200/75">
                    {tasbeehVibration ? 'ON — Tap aur 33/100 par vibrate' : 'OFF — Vibration band'}
                  </div>
                </div>
              </div>
              <GoldSwitch
                checked={tasbeehVibration}
                onChange={() => onToggleTasbeehVibration(!tasbeehVibration)}
                label="Tasbeeh Vibration ON ya OFF"
              />
            </div>

            {/* 11. Namaz Reminder */}
            <button
              type="button"
              onClick={() => setPanel('reminder')}
              className={`${rowCls} cursor-pointer`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className={iconBoxCls}>
                  <Bell className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-white">Namaz Reminder</div>
                  <div className="text-xs font-medium text-[#e5c158]">
                    {reminderMinutes === 0 ? 'Band (sirf Azan ke waqt)' : `${reminderMinutes} minute pehle`}
                  </div>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#e5c158]/70" />
            </button>

            {/* 12. Meri Pasand */}
            <button
              type="button"
              onClick={() => setPanel('favorites')}
              className={`${rowCls} cursor-pointer`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className={iconBoxCls}>
                  <Heart className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-white">Meri Pasand</div>
                  <div className="text-xs text-emerald-200/75">
                    {favoriteSurahs.length} Surah · {favoriteDuas.length} Dua save
                  </div>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#e5c158]/70" />
            </button>

            {/* 13. App Share Karo (WhatsApp) */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`${rowCls} cursor-pointer`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className={iconBoxCls}>
                  <Share2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-white">App Share Karo</div>
                  <div className="text-xs font-medium text-[#e5c158]">WhatsApp</div>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 shrink-0 text-[#e5c158]/70" />
            </a>

            {/* Offline Saved Audio Summary + Delete */}
            <div className="mt-4 rounded-2xl border border-[#e5c158]/15 bg-[#08291e] p-4">
              <div className="flex items-center justify-between text-xs text-emerald-100/85">
                <span>Save ki hui Awaz (Offline):</span>
                <span className="font-semibold text-[#e5c158] tabular-nums">
                  {savedAzanCount} Azan · {savedSurahCount} Surah
                </span>
              </div>
              {deletedMsg && (
                <p className="mt-2 text-center text-xs font-semibold text-[#e5c158]">{deletedMsg}</p>
              )}
              {!confirmDelete ? (
                <button
                  type="button"
                  disabled={!hasAnySaved || deleting}
                  onClick={() => {
                    setDeletedMsg(null);
                    setConfirmDelete(true);
                  }}
                  className="mt-3 flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border border-rose-400/35 bg-rose-950/40 text-xs font-semibold text-rose-200 hover:bg-rose-900/50 disabled:opacity-40 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Save ki hui awaz delete karo
                </button>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[38px] rounded-xl border border-[#e5c158]/30 bg-[#0b3124] text-xs font-semibold text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() => void handleConfirmDelete()}
                    className="min-h-[38px] rounded-xl bg-rose-700 text-xs font-bold text-white cursor-pointer"
                  >
                    {deleting ? 'Deleting...' : 'Delete Karein'}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ---------- SUB PANEL: 1. SHEHER SELECT KARO ---------- */}
        {panel === 'city' && (
          <div className="flex-1 space-y-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#e5c158]" />
              <input
                type="search"
                value={citySearch}
                onChange={(e) => setCitySearch(e.target.value)}
                placeholder="Sheher search karein (Lahore, Karachi...)"
                autoFocus
                className="h-12 w-full rounded-2xl border border-[#e5c158]/30 bg-[#0b3124] pl-10 pr-4 text-sm text-white placeholder:text-emerald-200/50 focus:border-[#e5c158] focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              {orderedCities.map((city) => {
                const selected = city.id === location.id;
                return (
                  <button
                    key={city.id}
                    type="button"
                    onClick={() => {
                      onChangeLocation(city);
                      setCitySearch('');
                      setPanel('none');
                    }}
                    className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left cursor-pointer transition-colors ${
                      selected
                        ? 'border-[#e5c158] bg-[#124534]'
                        : 'border-[#e5c158]/15 bg-[#0b3124] hover:border-[#e5c158]/40'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-white">{city.name}</div>
                      <div className="text-xs text-emerald-200/75">{city.country}</div>
                    </div>
                    {selected && <Check className="h-5 w-5 text-[#e5c158]" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ---------- SUB PANEL: 2. NAMAZ KA TAREEQA ---------- */}
        {panel === 'method' && (
          <div className="flex-1 space-y-3">
            {([
              { id: 'shia' as const, title: 'Ahl-e-Tashayyu', desc: 'Ja\'fari / Tehran calculation method ke auqaat' },
              { id: 'sunni' as const, title: 'Ahl-e-Sunnat', desc: 'Karachi / Hanafi standard calculation ke auqaat' },
            ]).map((item) => {
              const selected = namazMethod === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onChangeNamazMethod(item.id);
                    setPanel('none');
                  }}
                  className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left cursor-pointer ${
                    selected
                      ? 'border-[#e5c158] bg-[#124534]'
                      : 'border-[#e5c158]/15 bg-[#0b3124] hover:border-[#e5c158]/40'
                  }`}
                >
                  <div>
                    <div className="text-base font-bold text-white">{item.title}</div>
                    <div className="mt-0.5 text-xs text-emerald-200/75">{item.desc}</div>
                  </div>
                  {selected && <Check className="h-5 w-5 text-[#e5c158]" />}
                </button>
              );
            })}
          </div>
        )}

        {/* ---------- SUB PANEL: 4. AZAN SELECT ---------- */}
        {panel === 'azan' && (
          <div className="flex-1 space-y-3">
            {([
              { id: 'sunni' as const, title: 'Ahl-e-Sunnat', desc: 'Asli Sunni Muazzin Azan (Fajr me nawm shamil)' },
              { id: 'shia' as const, title: 'Ahl-e-Tashayyu', desc: 'Rahim Moazenzadeh Ardebili (Aliyyan Waliyyullah)' },
            ]).map((item) => {
              const selected = tradition === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onChangeTradition(item.id);
                    setPanel('none');
                  }}
                  className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left cursor-pointer ${
                    selected
                      ? 'border-[#e5c158] bg-[#124534]'
                      : 'border-[#e5c158]/15 bg-[#0b3124] hover:border-[#e5c158]/40'
                  }`}
                >
                  <div>
                    <div className="text-base font-bold text-white">{item.title}</div>
                    <div className="mt-0.5 text-xs text-emerald-200/75">{item.desc}</div>
                  </div>
                  {selected && <Check className="h-5 w-5 text-[#e5c158]" />}
                </button>
              );
            })}
          </div>
        )}

        {/* ---------- SUB PANEL: 4B. MOAZAN SELECT KAREIN (6 OFFLINE BUNDLED MOAZANS) ---------- */}
        {panel === 'moazan' && (
          <div className="flex-1 space-y-4">
            <p className="text-xs text-emerald-200/80">
              Tamam 6 Moazans ki asli Azan app ke andar offline save hai — bina internet ke bajegi. Play daba kar sunein aur apna pasandida Moazan select karein.
            </p>
            {moazanError && (
              <p className="rounded-xl border border-amber-400/30 bg-amber-950/50 px-3 py-2 text-xs text-amber-200">
                {moazanError}
              </p>
            )}

            {([
              { key: 'shia' as const, heading: 'Ahl-e-Tashayyu Moazan (3)' },
              { key: 'sunni' as const, heading: 'Ahl-e-Sunnat Moazan (3)' },
            ]).map((group) => (
              <div key={group.key} className="space-y-2.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#e5c158]">
                  {group.heading}
                </h2>
                {MOAZANS_LIST.filter((m) => m.tradition === group.key).map((m) => {
                  const selected = moazanId === m.id;
                  const isPlayingThis = playingMoazanId === m.id;
                  return (
                    <div
                      key={m.id}
                      className={`rounded-2xl border p-4 transition-colors ${
                        selected
                          ? 'border-[#e5c158] bg-[#124534]'
                          : 'border-[#e5c158]/15 bg-[#0b3124]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => onChangeMoazan(m.id)}
                        className="flex w-full items-center justify-between gap-3 text-left cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-white">{m.name}</div>
                          <div className="mt-0.5 text-xs text-emerald-200/75">{m.subtitle}</div>
                        </div>
                        {selected && (
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e5c158] text-[#062319]">
                            <Check className="h-4 w-4" />
                          </span>
                        )}
                      </button>

                      <div className="mt-3 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleMoazanPreview(m.id)}
                          className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold cursor-pointer ${
                            isPlayingThis
                              ? 'border border-[#e5c158]/50 bg-[#07241a] text-[#e5c158]'
                              : 'bg-[#e5c158] text-[#062319] hover:bg-[#f0cd6e]'
                          }`}
                        >
                          {isPlayingThis ? (
                            <>
                              <Square className="h-3.5 w-3.5 fill-current" />
                              Stop
                            </>
                          ) : (
                            <>
                              <Play className="h-3.5 w-3.5 fill-current" />
                              Play
                            </>
                          )}
                        </button>
                        {!selected && (
                          <button
                            type="button"
                            onClick={() => onChangeMoazan(m.id)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#e5c158]/30 bg-[#07241a] px-3 text-xs font-semibold text-white hover:bg-[#114231] cursor-pointer"
                          >
                            Select Karein
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {/* ---------- SUB PANEL: 3B. HAR NAMAZ KA ALARM ---------- */}
        {panel === 'azanPrayers' && (
          <div className="flex-1 space-y-3">
            <p className="text-xs text-emerald-200/80">
              Har namaz ka Azan alarm alag ON ya OFF karein. Jo OFF hoga uski Azan nahi bajegi.
            </p>
            {PRAYER_ORDER.map((key) => {
              const info = PRAYER_RAKATS[key];
              const isOn = azanAlarmEnabled && alarms[key];
              return (
                <div
                  key={key}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-[#e5c158]/18 bg-[#0b3124] px-4 py-3.5"
                >
                  <div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-bold text-white">{info.name}</span>
                      <span className="font-urdu text-sm text-[#e5c158]">{info.urduName}</span>
                    </div>
                    <div className="text-xs text-emerald-200/75">
                      {isOn ? 'Alarm ON' : 'Alarm OFF'}
                    </div>
                  </div>
                  <GoldSwitch
                    checked={alarms[key]}
                    onChange={() => onToggleAlarm(key)}
                    label={`${info.name} Azan Alarm`}
                  />
                </div>
              );
            })}
            <p className="rounded-xl border border-[#e5c158]/20 bg-[#08291e] p-3 text-[11px] leading-relaxed text-emerald-100/80">
              Note: Ye web/PWA app hai — jab app/browser khula ho tabhi Azan alarm aur reminders exact time par bajte hain aur roz raat 12 baje agle din ke times auto update hote hain. Native Android AlarmManager, Boot Receiver, ya poora app band/lock hone par background audio browser se possible nahi hota.
            </p>
          </div>
        )}

        {/* ---------- SUB PANEL: 6. QARI SELECT KARO (4 REAL QARIS) ---------- */}
        {panel === 'qari' && (
          <div className="flex-1 space-y-3">
            <p className="text-xs text-emerald-200/80">
              Awaz sunne ke liye Play dabayein, phir pasand ke Qari ko select karein. Poora Quran aur har lafz usi Qari ki asli recording me bajega.
            </p>
            {qariError && (
              <p className="rounded-xl border border-amber-400/30 bg-amber-950/50 px-3 py-2 text-xs text-amber-200">
                {qariError}
              </p>
            )}
            {QARIS_LIST.map((q) => {
              const selected = qariId === q.id;
              const isPlayingThis = playingQariId === q.id;
              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border p-4 transition-colors ${
                    selected
                      ? 'border-[#e5c158] bg-[#124534]'
                      : 'border-[#e5c158]/15 bg-[#0b3124]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onChangeQari(q.id)}
                    className="flex w-full items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <div>
                      <div className="text-sm font-bold text-white">{q.name}</div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-[#e5c158]">
                        <span className="font-arabic text-sm">{q.arabicName}</span>
                        <span>· {q.style}</span>
                      </div>
                    </div>
                    {selected && (
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#e5c158] text-[#062319]">
                        <Check className="h-4 w-4" />
                      </span>
                    )}
                  </button>

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handlePlayQariSample(q.id)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#e5c158] px-3.5 text-xs font-bold text-[#062319] hover:bg-[#f0cd6e] cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      {isPlayingThis && qariPaused ? 'Resume' : 'Play'}
                    </button>
                    <button
                      type="button"
                      disabled={!isPlayingThis || qariPaused}
                      onClick={handlePauseQariSample}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#e5c158]/30 bg-[#07241a] px-3 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
                    >
                      <Pause className="h-3.5 w-3.5" />
                      Pause
                    </button>
                    <button
                      type="button"
                      disabled={!isPlayingThis}
                      onClick={stopQariPreview}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#e5c158]/30 bg-[#07241a] px-3 text-xs font-semibold text-white disabled:opacity-40 cursor-pointer"
                    >
                      <Square className="h-3.5 w-3.5 fill-current" />
                      Stop
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ---------- SUB PANEL: 7. TARJUMA ---------- */}
        {panel === 'tarjuma' && (
          <div className="flex-1 space-y-3">
            {([
              { id: 'roman' as const, title: 'Roman Urdu', desc: 'Arabic ke saath Roman Urdu talafuz' },
              { id: 'urdu' as const, title: 'Urdu', desc: 'Asaan Urdu tarjuma' },
              { id: 'english' as const, title: 'English', desc: 'Sahih International English translation' },
            ]).map((item) => {
              const selected = tarjumaMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onChangeTarjumaMode(item.id);
                    setPanel('none');
                  }}
                  className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left cursor-pointer ${
                    selected
                      ? 'border-[#e5c158] bg-[#124534]'
                      : 'border-[#e5c158]/15 bg-[#0b3124] hover:border-[#e5c158]/40'
                  }`}
                >
                  <div>
                    <div className="text-base font-bold text-white">{item.title}</div>
                    <div className="mt-0.5 text-xs text-emerald-200/75">{item.desc}</div>
                  </div>
                  {selected && <Check className="h-5 w-5 text-[#e5c158]" />}
                </button>
              );
            })}
          </div>
        )}

        {/* ---------- SUB PANEL: 11. NAMAZ REMINDER ---------- */}
        {panel === 'reminder' && (
          <div className="flex-1 space-y-3">
            {([0, 5, 10, 15] as const).map((min) => {
              const selected = reminderMinutes === min;
              return (
                <button
                  key={min}
                  type="button"
                  onClick={() => {
                    onChangeReminderMinutes(min);
                    setPanel('none');
                  }}
                  className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left cursor-pointer ${
                    selected
                      ? 'border-[#e5c158] bg-[#124534]'
                      : 'border-[#e5c158]/15 bg-[#0b3124] hover:border-[#e5c158]/40'
                  }`}
                >
                  <div>
                    <div className="text-base font-bold text-white">
                      {min === 0 ? '0 minute (Reminder band)' : `${min} minute pehle`}
                    </div>
                    <div className="mt-0.5 text-xs text-emerald-200/75">
                      {min === 0
                        ? 'Koi pehle reminder nahi — sirf Azan ke waqt bajega'
                        : `Namaz se ${min} minute pehle choti reminder aayegi`}
                    </div>
                  </div>
                  {selected && <Check className="h-5 w-5 text-[#e5c158]" />}
                </button>
              );
            })}
          </div>
        )}

        {/* ---------- SUB PANEL: 12. MERI PASAND (FAVORITES) ---------- */}
        {panel === 'favorites' && (
          <div className="flex-1 space-y-4">
            <div>
              <h2 className="mb-2 text-sm font-bold text-[#e5c158]">
                Pasand ki hui Surah ({favSurahItems.length})
              </h2>
              {favSurahItems.length === 0 ? (
                <p className="rounded-2xl border border-[#e5c158]/15 bg-[#0b3124] p-4 text-xs text-emerald-200/75">
                  Abhi koi Surah pasand me save nahi hai. Quran me Surah ke samne dil (Heart) button dabayein.
                </p>
              ) : (
                <div className="space-y-2">
                  {favSurahItems.map((s) => (
                    <div
                      key={s.number}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-[#e5c158]/20 bg-[#0b3124] px-4 py-3"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onOpenSurahFromSettings(s.number);
                          onClose();
                        }}
                        className="flex-1 text-left cursor-pointer"
                      >
                        <div className="text-sm font-bold text-white">
                          {s.number}. {s.englishName}
                        </div>
                        <div className="font-urdu text-xs text-[#e5c158]">
                          {SURAH_URDU_NAMES[s.number]}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleFavoriteSurah(s.number)}
                        aria-label="Remove favorite Surah"
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-[#e5c158] hover:bg-[#124534] cursor-pointer"
                      >
                        <Heart className="h-4 w-4 fill-[#e5c158]" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h2 className="mb-2 text-sm font-bold text-[#e5c158]">
                Pasand ki hui Duayein ({favDuaItems.length})
              </h2>
              {favDuaItems.length === 0 ? (
                <p className="rounded-2xl border border-[#e5c158]/15 bg-[#0b3124] p-4 text-xs text-emerald-200/75">
                  Abhi koi Dua pasand me save nahi hai. Duas page par Dua ke samne dil (Heart) button dabayein.
                </p>
              ) : (
                <div className="space-y-2">
                  {favDuaItems.map((d) => (
                    <div
                      key={d.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-[#e5c158]/20 bg-[#0b3124] px-4 py-3"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onOpenDuasFromSettings();
                          onClose();
                        }}
                        className="flex-1 text-left cursor-pointer"
                      >
                        <div className="text-sm font-bold text-white">{d.title}</div>
                        <div className="font-urdu text-xs text-[#e5c158]">{d.titleUrdu}</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleFavoriteDua(d.id)}
                        aria-label="Remove favorite Dua"
                        className="flex h-9 w-9 items-center justify-center rounded-xl text-[#e5c158] hover:bg-[#124534] cursor-pointer"
                      >
                        <Heart className="h-4 w-4 fill-[#e5c158]" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Bottom Footer: Islamic App + Version */}
        <footer className="mt-8 pt-4 text-center border-t border-[#e5c158]/15">
          <div className="text-sm font-bold tracking-wide text-[#e5c158]">Islamic App</div>
          <div className="mt-0.5 text-xs text-emerald-200/65">Version 1.2.0</div>
        </footer>
      </div>
    </div>
  );
}
