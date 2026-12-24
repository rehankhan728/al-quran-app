import { useEffect, useState } from 'react';
import { RotateCcw, Vibrate } from 'lucide-react';

interface ZikrOption {
  id: string;
  label: string;
  arabic: string;
  meaning: string;
}

const ZIKR_OPTIONS: ZikrOption[] = [
  { id: 'subhanallah', label: 'SubhanAllah', arabic: 'سُبْحَانَ اللَّهِ', meaning: 'اللہ پاک ہے' },
  { id: 'alhamdulillah', label: 'Alhamdulillah', arabic: 'الْحَمْدُ لِلَّهِ', meaning: 'تمام تعریفیں اللہ کے لیے ہیں' },
  { id: 'allahuakbar', label: 'Allahu Akbar', arabic: 'اللَّهُ أَكْبَرُ', meaning: 'اللہ سب سے بڑا ہے' },
  { id: 'astaghfirullah', label: 'Astaghfirullah', arabic: 'أَسْتَغْفِرُ اللَّهَ', meaning: 'میں اللہ سے معافی مانگتا ہوں' },
];

const STORAGE_KEY = 'aqk_tasbeeh_v1';

interface SavedTasbeeh {
  selectedId: string;
  target: 33 | 100;
  count: number;
  total: number;
}

function loadTasbeeh(): SavedTasbeeh {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedTasbeeh>;
      return {
        selectedId: parsed.selectedId || 'subhanallah',
        target: parsed.target === 100 ? 100 : 33,
        count: typeof parsed.count === 'number' ? parsed.count : 0,
        total: typeof parsed.total === 'number' ? parsed.total : 0,
      };
    }
  } catch {
    // ignore storage errors
  }
  return { selectedId: 'subhanallah', target: 33, count: 0, total: 0 };
}

function playMilestoneTone() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch {
    // ignore audio restrictions
  }
}

interface TasbeehViewProps {
  vibrationEnabled?: boolean;
}

export function TasbeehView({ vibrationEnabled = true }: TasbeehViewProps) {
  const [state, setState] = useState<SavedTasbeeh>(loadTasbeeh);
  const [milestoneMsg, setMilestoneMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const activeZikr = ZIKR_OPTIONS.find((z) => z.id === state.selectedId) || ZIKR_OPTIONS[0];
  const progress = Math.min(1, state.count / state.target);
  const radius = 114;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const handleTap = () => {
    setConfirmReset(false);
    const nextCount = state.count + 1;
    const nextTotal = state.total + 1;

    setState((prev) => ({
      ...prev,
      count: nextCount,
      total: nextTotal,
    }));

    if (nextCount === 33 || nextCount === 100) {
      if (vibrationEnabled && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate([180, 70, 180]);
      }
      playMilestoneTone();
      setMilestoneMsg(`MashaAllah! ${nextCount} mukammal ho gaye.`);
      setTimeout(() => setMilestoneMsg(null), 2600);
    } else if (vibrationEnabled && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(18);
    }
  };

  const handleSelectZikr = (id: string) => {
    setConfirmReset(false);
    setMilestoneMsg(null);
    setState((prev) => ({ ...prev, selectedId: id, count: 0 }));
  };

  const handleSelectTarget = (target: 33 | 100) => {
    setConfirmReset(false);
    setState((prev) => ({ ...prev, target }));
  };

  const handleReset = () => {
    if (!confirmReset && state.count > 0) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3500);
      return;
    }
    setConfirmReset(false);
    setMilestoneMsg(null);
    setState((prev) => ({ ...prev, count: 0 }));
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 pb-10">
      <div className="text-center">
        <h1 className="text-2xl font-bold tracking-tight text-[#0f2419] dark:text-[#eaf3ee]">Digital Tasbeeh</h1>
        <p className="mt-0.5 text-sm text-[#4b6657] dark:text-emerald-200/75">
          33 aur 100 par phone vibrate karega · offline mehfooz
        </p>
      </div>

      {/* Zikr Selector */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {ZIKR_OPTIONS.map((z) => {
          const isSelected = z.id === state.selectedId;
          return (
            <button
              key={z.id}
              type="button"
              onClick={() => handleSelectZikr(z.id)}
              className={`min-h-[48px] rounded-xl px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-emerald-800 text-white dark:bg-emerald-700'
                  : 'border border-emerald-900/10 bg-white text-[#233b2e] hover:bg-emerald-50 dark:border-emerald-400/15 dark:bg-[#0d2219] dark:text-emerald-100 dark:hover:bg-emerald-900/40'
              }`}
            >
              {z.label}
            </button>
          );
        })}
      </div>

      {/* Main Counter Card */}
      <div className="flex flex-col items-center rounded-3xl border border-emerald-900/10 bg-white px-6 py-8 sm:py-10 dark:border-emerald-400/15 dark:bg-[#0d2219]">
        <p className="font-arabic text-3xl sm:text-4xl text-emerald-950 dark:text-emerald-100">{activeZikr.arabic}</p>
        <p className="font-urdu mt-1 text-base text-[#4b6657] dark:text-emerald-200/80">{activeZikr.meaning}</p>

        {/* Target Switch */}
        <div className="mt-5 inline-flex items-center gap-1 rounded-xl bg-emerald-950/6 p-1 dark:bg-emerald-950/80">
          {([33, 100] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => handleSelectTarget(t)}
              className={`min-h-[36px] rounded-lg px-4 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                state.target === t
                  ? 'bg-white text-emerald-900 shadow-xs dark:bg-emerald-700 dark:text-white'
                  : 'text-[#4b6657] hover:text-emerald-900 dark:text-emerald-200/70'
              }`}
            >
              Target {t}
            </button>
          ))}
        </div>

        {/* Large Round Tap Button with SVG Progress Ring */}
        <div className="relative mt-7 flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
          <svg className="pointer-events-none absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 260 260">
            <circle
              cx="130"
              cy="130"
              r={radius}
              fill="none"
              className="stroke-[#e3ede7] dark:stroke-emerald-900/60"
              strokeWidth="12"
            />
            <circle
              cx="130"
              cy="130"
              r={radius}
              fill="none"
              className="stroke-[#065f46] dark:stroke-emerald-400 transition-[stroke-dashoffset] duration-150"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
            />
          </svg>

          <button
            type="button"
            onClick={handleTap}
            aria-label={`Tap to count ${activeZikr.label}. Current count ${state.count}`}
            className="flex h-48 w-48 flex-col items-center justify-center rounded-full bg-emerald-800 text-white shadow-lg transition-transform duration-100 hover:bg-emerald-900 active:scale-95 sm:h-54 sm:w-54 dark:bg-emerald-700 dark:hover:bg-emerald-600 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-600/40 select-none"
          >
            <span className="text-5xl sm:text-6xl font-bold tracking-tight tabular-nums">
              {state.count}
            </span>
            <span className="mt-1.5 text-xs font-medium text-emerald-100 tabular-nums">
              / {state.target}
            </span>
          </button>
        </div>

        {/* Milestone feedback */}
        <div className="mt-5 min-h-[24px] text-center">
          {milestoneMsg ? (
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 dark:text-emerald-300">
              <Vibrate className="h-4 w-4" aria-hidden="true" />
              {milestoneMsg}
            </span>
          ) : (
            <span className="text-xs text-[#4b6657] tabular-nums dark:text-emerald-200/75">
              Kul (Total) zikr: {state.total}
            </span>
          )}
        </div>

        {/* Reset Button */}
        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl px-5 text-sm font-semibold transition-colors cursor-pointer ${
              confirmReset
                ? 'bg-emerald-950 text-white dark:bg-emerald-600'
                : 'border border-emerald-900/15 bg-white text-[#0f2419] hover:bg-emerald-50 dark:border-emerald-400/20 dark:bg-[#0a1b14] dark:text-emerald-100 dark:hover:bg-emerald-900/40'
            }`}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {confirmReset ? 'Dobara tap kar ke Reset karein' : 'Reset'}
          </button>
        </div>
      </div>
    </div>
  );
}
