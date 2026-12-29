import { useEffect, useRef, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';

interface FatimaStep {
  id: 'allahu-akbar' | 'alhamdulillah' | 'subhanallah';
  step: 1 | 2 | 3;
  label: string;
  arabic: string;
  urdu: string;
  target: number;
}

const FATIMA_STEPS: FatimaStep[] = [
  {
    id: 'allahu-akbar',
    step: 1,
    label: 'Allahu Akbar',
    arabic: 'اللهُ أَكْبَرُ',
    urdu: 'اللہ سب سے بڑا ہے',
    target: 34,
  },
  {
    id: 'alhamdulillah',
    step: 2,
    label: 'Alhamdulillah',
    arabic: 'الْحَمْدُ لِلَّهِ',
    urdu: 'تمام تعریفیں اللہ کے لیے ہیں',
    target: 33,
  },
  {
    id: 'subhanallah',
    step: 3,
    label: 'SubhanAllah',
    arabic: 'سُبْحَانَ اللهِ',
    urdu: 'اللہ پاک ہے',
    target: 33,
  },
];

interface ZikrOption {
  id: string;
  label: string;
  arabic: string;
  urdu: string;
  defaultTarget: 33 | 100;
  fullWidth?: boolean;
  isFatima?: boolean;
}

const ZIKR_OPTIONS: ZikrOption[] = [
  {
    id: 'tasbeeh-e-fatima',
    label: 'Tasbeeh-e-Fatima',
    arabic: 'اللهُ أَكْبَرُ',
    urdu: 'اللہ سب سے بڑا ہے',
    defaultTarget: 33,
    fullWidth: true,
    isFatima: true,
  },
  {
    id: 'salawat',
    label: 'Salawat',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ',
    urdu: 'اے اللہ، محمد اور آلِ محمد پر درود بھیج',
    defaultTarget: 100,
  },
  {
    id: 'astaghfirullah',
    label: 'Astaghfirullah Rabbi wa Atubu Ilayh',
    arabic: 'أَسْتَغْفِرُ اللهَ رَبِّي وَأَتُوبُ إِلَيْهِ',
    urdu: 'میں اپنے رب اللہ سے معافی مانگتا ہوں اور اسی کی طرف توبہ کرتا ہوں',
    defaultTarget: 100,
  },
  {
    id: 'la-ilaha-illallah',
    label: 'La Ilaha Illallah',
    arabic: 'لَا إِلَهَ إِلَّا اللهُ',
    urdu: 'اللہ کے سوا کوئی معبود نہیں',
    defaultTarget: 100,
  },
  {
    id: 'hasbunallah',
    label: "Hasbunallah Wa Ni'mal Wakeel",
    arabic: 'حَسْبُنَا اللهُ وَنِعْمَ الْوَكِيلُ',
    urdu: 'ہمیں اللہ کافی ہے اور وہ بہترین کارساز ہے',
    defaultTarget: 33,
  },
  {
    id: 'amman-yujeeb',
    label: "Amman Yujeebul Muztarra Iza Da'ahu Wa Yakshifus Soo",
    arabic: 'أَمَّنْ يُجِيبُ الْمُضْطَرَّ إِذَا دَعَاهُ وَيَكْشِفُ السُّوءَ',
    urdu: 'بھلا کون ہے جو بے قرار کی دعا قبول کرتا ہے جب وہ پکارتا ہے اور تکلیف دور کرتا ہے',
    defaultTarget: 33,
  },
  {
    id: 'ajjil-faraj',
    label: 'Allahumma Ajjil Le Waliyyikal Faraj',
    arabic: 'اللَّهُمَّ عَجِّلْ لِوَلِيِّكَ الْفَرَجَ',
    urdu: 'اے اللہ، اپنے ولی کے ظہور میں تعجیل فرما',
    defaultTarget: 33,
  },
];

const STORAGE_KEY = 'aqk_tasbeeh_v2';

interface DuaProgress {
  count: number;
  target: 33 | 100;
}

interface FatimaProgress {
  stepIndex: 0 | 1 | 2;
  counts: [number, number, number];
}

interface SavedTasbeehState {
  selectedId: string;
  fatima: FatimaProgress;
  duas: Record<string, DuaProgress>;
}

function getDefaultState(): SavedTasbeehState {
  const duas: Record<string, DuaProgress> = {};
  for (const item of ZIKR_OPTIONS) {
    if (!item.isFatima) {
      duas[item.id] = { count: 0, target: item.defaultTarget };
    }
  }
  return {
    selectedId: 'tasbeeh-e-fatima',
    fatima: { stepIndex: 0, counts: [0, 0, 0] },
    duas,
  };
}

function loadTasbeehState(): SavedTasbeehState {
  const fallback = getDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<SavedTasbeehState>;

    const validSelected = ZIKR_OPTIONS.some((z) => z.id === parsed.selectedId)
      ? (parsed.selectedId as string)
      : fallback.selectedId;

    const stepRaw = parsed.fatima?.stepIndex;
    const stepIndex: 0 | 1 | 2 = stepRaw === 1 || stepRaw === 2 ? stepRaw : 0;
    const countsRaw = parsed.fatima?.counts;
    const counts: [number, number, number] = [
      typeof countsRaw?.[0] === 'number' && countsRaw[0] >= 0 ? Math.min(34, Math.floor(countsRaw[0])) : 0,
      typeof countsRaw?.[1] === 'number' && countsRaw[1] >= 0 ? Math.min(33, Math.floor(countsRaw[1])) : 0,
      typeof countsRaw?.[2] === 'number' && countsRaw[2] >= 0 ? Math.min(33, Math.floor(countsRaw[2])) : 0,
    ];

    const duas: Record<string, DuaProgress> = { ...fallback.duas };
    if (parsed.duas && typeof parsed.duas === 'object') {
      for (const item of ZIKR_OPTIONS) {
        if (item.isFatima) continue;
        const entry = parsed.duas[item.id];
        if (entry && typeof entry === 'object') {
          duas[item.id] = {
            count: typeof entry.count === 'number' && entry.count >= 0 ? Math.floor(entry.count) : 0,
            target: entry.target === 33 || entry.target === 100 ? entry.target : item.defaultTarget,
          };
        }
      }
    }

    return { selectedId: validSelected, fatima: { stepIndex, counts }, duas };
  } catch {
    return fallback;
  }
}

function triggerVibrate(enabled: boolean, pattern: number | number[]) {
  if (!enabled) return;
  try {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(pattern);
    }
  } catch {
    // ignore unsupported vibration errors
  }
}

interface TasbeehViewProps {
  vibrationEnabled?: boolean;
}

export function TasbeehView({ vibrationEnabled = true }: TasbeehViewProps) {
  const [state, setState] = useState<SavedTasbeehState>(loadTasbeehState);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [pulse, setPulse] = useState(false);
  const feedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current !== null) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const showFeedback = (msg: string, ms = 2200) => {
    setFeedbackMsg(msg);
    if (feedbackTimerRef.current !== null) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedbackMsg(null);
      feedbackTimerRef.current = null;
    }, ms);
  };

  const selectedZikr = ZIKR_OPTIONS.find((z) => z.id === state.selectedId) || ZIKR_OPTIONS[0];
  const isFatima = Boolean(selectedZikr.isFatima);
  const activeStep = FATIMA_STEPS[state.fatima.stepIndex];
  const duaProgress = state.duas[selectedZikr.id] ?? { count: 0, target: selectedZikr.defaultTarget };

  const currentCount = isFatima ? state.fatima.counts[state.fatima.stepIndex] : duaProgress.count;
  const currentTarget = isFatima ? activeStep.target : duaProgress.target;
  const displayArabic = isFatima ? activeStep.arabic : selectedZikr.arabic;
  const displayUrdu = isFatima ? activeStep.urdu : selectedZikr.urdu;

  const isFatimaComplete =
    isFatima &&
    state.fatima.stepIndex === 2 &&
    state.fatima.counts[2] >= FATIMA_STEPS[2].target;

  const ratio = currentTarget > 0 ? Math.min(1, currentCount / currentTarget) : 0;
  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  const handleSelectZikr = (id: string) => {
    setFeedbackMsg(null);
    setState((prev) => ({ ...prev, selectedId: id }));
  };

  const handleSelectFatimaStep = (idx: 0 | 1 | 2) => {
    setFeedbackMsg(null);
    setState((prev) => ({
      ...prev,
      selectedId: 'tasbeeh-e-fatima',
      fatima: { ...prev.fatima, stepIndex: idx },
    }));
  };

  const handleSelectTarget = (target: 33 | 100) => {
    if (isFatima) return;
    setFeedbackMsg(null);
    setState((prev) => {
      const existing = prev.duas[selectedZikr.id] ?? { count: 0, target: selectedZikr.defaultTarget };
      return {
        ...prev,
        duas: {
          ...prev.duas,
          [selectedZikr.id]: { ...existing, target },
        },
      };
    });
  };

  const handleTap = () => {
    setPulse(true);
    window.setTimeout(() => setPulse(false), 110);

    if (isFatima) {
      const idx = state.fatima.stepIndex;
      const step = FATIMA_STEPS[idx];
      const current = state.fatima.counts[idx];

      // Restart cleanly if full Tasbeeh-e-Fatima was already completed
      if (idx === 2 && current >= step.target) {
        triggerVibrate(vibrationEnabled, 18);
        setState((prev) => ({
          ...prev,
          fatima: { stepIndex: 0, counts: [1, 0, 0] },
        }));
        setFeedbackMsg(null);
        return;
      }

      const nextCount = current + 1;

      if (nextCount >= step.target) {
        if (idx < 2) {
          const nextIdx = (idx + 1) as 0 | 1 | 2;
          const nextStep = FATIMA_STEPS[nextIdx];
          triggerVibrate(vibrationEnabled, [140, 60, 140]);
          setState((prev) => {
            const nextCounts: [number, number, number] = [...prev.fatima.counts];
            nextCounts[idx] = step.target;
            nextCounts[nextIdx] = 0;
            return {
              ...prev,
              fatima: { stepIndex: nextIdx, counts: nextCounts },
            };
          });
          showFeedback(`${step.label} ${step.target} mukammal — ab ${nextStep.label}`, 2400);
        } else {
          triggerVibrate(vibrationEnabled, [220, 80, 220, 80, 220]);
          setState((prev) => {
            const nextCounts: [number, number, number] = [...prev.fatima.counts];
            nextCounts[2] = step.target;
            return {
              ...prev,
              fatima: { stepIndex: 2, counts: nextCounts },
            };
          });
          showFeedback('MashaAllah! Tasbeeh-e-Fatima mukammal', 3200);
        }
      } else {
        triggerVibrate(vibrationEnabled, 18);
        setState((prev) => {
          const nextCounts: [number, number, number] = [...prev.fatima.counts];
          nextCounts[idx] = nextCount;
          return {
            ...prev,
            fatima: { ...prev.fatima, counts: nextCounts },
          };
        });
      }
      return;
    }

    // Standard dua counter (separate offline count per dua)
    const nextCount = duaProgress.count + 1;
    setState((prev) => {
      const existing = prev.duas[selectedZikr.id] ?? { count: 0, target: selectedZikr.defaultTarget };
      return {
        ...prev,
        duas: {
          ...prev.duas,
          [selectedZikr.id]: { ...existing, count: nextCount },
        },
      };
    });

    if (nextCount === duaProgress.target) {
      triggerVibrate(vibrationEnabled, [200, 70, 200]);
      showFeedback(`MashaAllah! ${duaProgress.target} mukammal`, 2600);
    } else {
      triggerVibrate(vibrationEnabled, 18);
    }
  };

  const handleDecrement = () => {
    setFeedbackMsg(null);
    if (isFatima) {
      const idx = state.fatima.stepIndex;
      const current = state.fatima.counts[idx];
      if (current <= 0) return;
      triggerVibrate(vibrationEnabled, 12);
      setState((prev) => {
        const nextCounts: [number, number, number] = [...prev.fatima.counts];
        nextCounts[idx] = Math.max(0, current - 1);
        return {
          ...prev,
          fatima: { ...prev.fatima, counts: nextCounts },
        };
      });
      return;
    }

    if (duaProgress.count <= 0) return;
    triggerVibrate(vibrationEnabled, 12);
    setState((prev) => {
      const existing = prev.duas[selectedZikr.id] ?? { count: 0, target: selectedZikr.defaultTarget };
      return {
        ...prev,
        duas: {
          ...prev.duas,
          [selectedZikr.id]: { ...existing, count: Math.max(0, existing.count - 1) },
        },
      };
    });
  };

  const handleReset = () => {
    setFeedbackMsg(null);
    triggerVibrate(vibrationEnabled, 25);
    if (isFatima) {
      setState((prev) => ({
        ...prev,
        fatima: { stepIndex: 0, counts: [0, 0, 0] },
      }));
      return;
    }
    setState((prev) => {
      const existing = prev.duas[selectedZikr.id] ?? { count: 0, target: selectedZikr.defaultTarget };
      return {
        ...prev,
        duas: {
          ...prev.duas,
          [selectedZikr.id]: { ...existing, count: 0 },
        },
      };
    });
  };

  const longTextArabic = displayArabic.length > 26;

  return (
    <div className="mx-auto flex h-full w-full max-w-md flex-col justify-between gap-1.5 overflow-hidden select-none">
      {/* Top Title */}
      <div className="shrink-0 text-center">
        <h1 className="text-[19px] sm:text-xl font-bold leading-tight tracking-tight text-[#063222] dark:text-[#f4d474]">
          Digital Tasbeeh
        </h1>
      </div>

      {/* Zikr Selection Buttons: Full width Tasbeeh-e-Fatima + 2 per row */}
      <div className="grid shrink-0 grid-cols-2 gap-1.5">
        {ZIKR_OPTIONS.map((item) => {
          const isSelected = item.id === state.selectedId;
          const isLongLabel = item.label.length > 28;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectZikr(item.id)}
              className={`relative flex items-center justify-center gap-1 rounded-xl border px-2 py-1 text-center transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d4af37] ${
                item.fullWidth
                  ? 'col-span-2 min-h-[36px] text-[13px] font-bold tracking-wide'
                  : 'min-h-[36px] leading-[1.15]'
              } ${
                !item.fullWidth && (isLongLabel ? 'text-[9.5px] sm:text-[10.5px] font-semibold' : 'text-[11px] font-semibold')
              } ${
                isSelected
                  ? 'border-[var(--dt-accent-bright)] bg-[var(--dt-accent)] text-[var(--dt-text-on-accent)] shadow-[0_2px_10px_rgba(0,0,0,0.28)]'
                  : 'border-[var(--dt-border)] bg-[var(--dt-card)] text-[var(--dt-text)] hover:bg-[var(--dt-card-elevated)]'
              }`}
            >
              {isSelected && (
                <Check
                  className={`shrink-0 text-[var(--dt-text-on-accent)] ${item.fullWidth ? 'h-4 w-4 stroke-[2.6]' : 'h-3 w-3 stroke-[2.6]'}`}
                  aria-hidden="true"
                />
              )}
              <span className="break-words">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tasbeeh-e-Fatima 3 Steps Row */}
      {isFatima && (
        <div className="grid shrink-0 grid-cols-3 gap-1.5" role="tablist" aria-label="Tasbeeh-e-Fatima steps">
          {FATIMA_STEPS.map((step, idx) => {
            const isStepActive = state.fatima.stepIndex === idx;
            const isStepDone = state.fatima.counts[idx] >= step.target;
            return (
              <button
                key={step.id}
                type="button"
                role="tab"
                aria-selected={isStepActive}
                onClick={() => handleSelectFatimaStep(idx as 0 | 1 | 2)}
                className={`flex min-h-[38px] items-center justify-center gap-1 rounded-xl border px-1.5 py-1 transition-all cursor-pointer ${
                  isStepActive
                    ? 'border-[var(--dt-accent-bright)] bg-[var(--dt-card-elevated)] text-[var(--dt-accent-bright)] shadow-sm'
                    : isStepDone
                      ? 'border-[var(--dt-accent-border)] bg-[var(--dt-accent-soft)] text-[var(--dt-accent-bright)]'
                      : 'border-[var(--dt-border)] bg-[var(--dt-card)] text-[var(--dt-text-muted)] hover:bg-[var(--dt-card-elevated)]'
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold tabular-nums ${
                    isStepActive
                      ? 'bg-[var(--dt-accent)] text-[var(--dt-text-on-accent)]'
                      : isStepDone
                        ? 'bg-[var(--dt-accent)] text-[var(--dt-text-on-accent)]'
                        : 'bg-[var(--dt-accent-soft)] text-[var(--dt-accent-bright)]'
                  }`}
                >
                  {isStepDone && !isStepActive ? <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" /> : step.step}
                </span>
                <div className="min-w-0 text-left leading-tight">
                  <div className="truncate text-[9.5px] sm:text-[10px] font-bold">{step.label}</div>
                  <div
                    className={`text-[9px] font-semibold tabular-nums ${
                      isStepActive ? 'text-[var(--dt-accent-bright)]' : 'text-[var(--dt-text-muted)]'
                    }`}
                  >
                    {step.target}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Arabic, Urdu Translation & Step/Target Pill Card */}
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center rounded-2xl border border-[var(--dt-accent-border)] bg-[var(--dt-card)] px-3 py-2 text-center shadow-[0_3px_14px_rgba(0,0,0,0.22)]">
        <p
          dir="rtl"
          className={`font-arabic font-bold text-[var(--dt-accent-bright)] ${
            longTextArabic
              ? 'text-[clamp(1.35rem,3.4dvh,1.9rem)] leading-[1.65]'
              : 'text-[clamp(1.85rem,4.6dvh,2.55rem)] leading-[1.45]'
          }`}
        >
          {displayArabic}
        </p>

        <p
          dir="rtl"
          className="font-urdu mt-0.5 text-[clamp(0.88rem,2dvh,1.08rem)] leading-[1.8] text-[var(--dt-text-muted)]"
        >
          {displayUrdu}
        </p>

        {/* Pill Row */}
        <div className="mt-1.5 flex items-center justify-center gap-2">
          {isFatima ? (
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--dt-accent-border)] bg-[var(--dt-card-alt)] px-3.5 py-1 text-[11px] font-bold text-[var(--dt-accent-bright)] tabular-nums shadow-xs">
              <span>Step {activeStep.step} of 3</span>
              <span className="h-3 w-px bg-[var(--dt-accent-border)]" aria-hidden="true" />
              <span>Target {currentTarget}</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1 rounded-full border border-[var(--dt-border)] bg-[var(--dt-card-alt)] p-0.5">
              {([33, 100] as const).map((t) => {
                const active = duaProgress.target === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => handleSelectTarget(t)}
                    className={`rounded-full px-3 py-0.5 text-[11px] font-bold tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--dt-accent)] text-[var(--dt-text-on-accent)] shadow-xs'
                        : 'text-[var(--dt-text-muted)] hover:text-[var(--dt-text-strong)]'
                    }`}
                  >
                    Target {t}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Dynamic Feedback / Completion Line */}
        {feedbackMsg && (
          <p className="mt-1 text-[11px] font-bold text-[var(--dt-accent-bright)]">
            {feedbackMsg}
          </p>
        )}
      </div>

      {/* Bottom Counter Row: -1 Peeche | Big 1:1 Circle | Reset */}
      <div className="flex shrink-0 items-center justify-between gap-2 px-1 pb-1 pt-0.5">
        {/* Left Round Button: -1 Peeche */}
        <button
          type="button"
          onClick={handleDecrement}
          disabled={currentCount <= 0}
          aria-label="Decrement count by 1"
          className="flex aspect-square h-[clamp(62px,8.5dvh,74px)] w-[clamp(62px,8.5dvh,74px)] shrink-0 flex-col items-center justify-center rounded-full border-2 border-[var(--dt-accent-border)] bg-[var(--dt-card)] text-[var(--dt-accent-bright)] shadow-[0_3px_10px_rgba(0,0,0,0.28)] transition-transform hover:bg-[var(--dt-card-elevated)] active:scale-95 disabled:opacity-45 cursor-pointer"
        >
          <span className="text-[16px] font-extrabold leading-none tabular-nums">-1</span>
          <span className="mt-0.5 text-[10px] font-bold leading-none text-[var(--dt-text-muted)]">
            Peeche
          </span>
        </button>

        {/* Center Big Counter Circle: Strictly 1:1 Square, Perfectly Centered & Straight */}
        <div className="relative flex aspect-square h-[clamp(142px,22.5dvh,196px)] w-[clamp(142px,22.5dvh,196px)] shrink-0 items-center justify-center">
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
            viewBox="0 0 240 240"
            aria-hidden="true"
          >
            {/* Outer subtle decorative gold ring */}
            <circle
              cx="120"
              cy="120"
              r="116"
              fill="none"
              style={{ stroke: 'var(--dt-accent)' }}
              strokeOpacity="0.45"
              strokeWidth="2"
            />
            {/* Track ring */}
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="none"
              style={{ stroke: 'var(--dt-card-elevated)' }}
              strokeWidth="11"
            />
            {/* Progress ring */}
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="none"
              stroke="url(#tasbeehGoldGradient)"
              strokeWidth="11"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-[stroke-dashoffset] duration-150 ease-out"
            />
            <defs>
              <linearGradient id="tasbeehGoldGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{ stopColor: 'var(--dt-accent-deep)' }} />
                <stop offset="50%" style={{ stopColor: 'var(--dt-accent-bright)' }} />
                <stop offset="100%" style={{ stopColor: 'var(--dt-accent)' }} />
              </linearGradient>
            </defs>
          </svg>

          <button
            type="button"
            onClick={handleTap}
            aria-label={`Tap to count ${isFatima ? activeStep.label : selectedZikr.label}. Current count ${currentCount} of ${currentTarget}`}
            className={`dt-player-bar flex aspect-square h-[76%] w-[76%] flex-col items-center justify-center rounded-full border-[3px] border-[var(--dt-accent)] text-center text-[var(--dt-text-strong)] shadow-[0_10px_24px_rgba(0,0,0,0.42),inset_0_2px_10px_rgba(255,255,255,0.14)] transition-transform duration-100 hover:brightness-105 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[var(--dt-accent)]/50 ${
              pulse ? 'scale-95' : 'scale-100'
            }`}
          >
            <span className="block text-[clamp(2.4rem,6.6dvh,3.4rem)] font-extrabold leading-none tracking-tight text-[var(--dt-text-strong)] tabular-nums">
              {currentCount}
            </span>
            <span className="mt-1.5 block text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--dt-accent-bright)]">
              {isFatimaComplete ? 'DONE' : 'TAP'}
            </span>
          </button>
        </div>

        {/* Right Round Button: Reset */}
        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset count to 0"
          className="flex aspect-square h-[clamp(62px,8.5dvh,74px)] w-[clamp(62px,8.5dvh,74px)] shrink-0 flex-col items-center justify-center rounded-full border-2 border-[var(--dt-accent-border)] bg-[var(--dt-card)] text-[var(--dt-accent-bright)] shadow-[0_3px_10px_rgba(0,0,0,0.28)] transition-transform hover:bg-[var(--dt-card-elevated)] active:scale-95 cursor-pointer"
        >
          <RotateCcw className="h-4 w-4 stroke-[2.4]" aria-hidden="true" />
          <span className="mt-1 text-[10px] font-bold leading-none text-[var(--dt-text-muted)]">
            Reset
          </span>
        </button>
      </div>
    </div>
  );
}
