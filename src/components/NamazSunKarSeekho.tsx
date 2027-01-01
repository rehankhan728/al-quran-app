import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import {
  NAMAZ_AUDIO_TIMINGS,
  POSTURE_IMAGES,
  type NamazItem,
} from '../data/namazein';
import { registerAudioStopHook } from '../services/globalBack';

interface NamazSunKarSeekhoProps {
  namaz: NamazItem;
}

function formatSec(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function NamazSunKarSeekho({ namaz }: NamazSunKarSeekhoProps) {
  const steps = namaz.listenSteps;
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlayingFull, setIsPlayingFull] = useState(false);
  const [isSlow, setIsSlow] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [activeWordIdx, setActiveWordIdx] = useState<number | null>(null);
  const [singleWordPlaying, setSingleWordPlaying] = useState(false);
  const [hajatPausedBanner, setHajatPausedBanner] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const wordStopTimerRef = useRef<number | null>(null);
  const wordEndSecRef = useRef<number | null>(null);
  const playbackModeRef = useRef<'none' | 'full' | 'word'>('none');

  const currentStep = steps[stepIndex] ?? steps[0];
  const primaryBlock = currentStep?.texts?.[0];
  const ayahData = useMemo(() => {
    if (!primaryBlock?.ayahKey) return null;
    return NAMAZ_AUDIO_TIMINGS[primaryBlock.ayahKey] ?? null;
  }, [primaryBlock?.ayahKey]);

  const clearWordTimer = useCallback(() => {
    if (wordStopTimerRef.current !== null) {
      window.clearInterval(wordStopTimerRef.current);
      wordStopTimerRef.current = null;
    }
    wordEndSecRef.current = null;
  }, []);

  const stopAllAudio = useCallback(() => {
    clearWordTimer();
    playbackModeRef.current = 'none';
    if (audioRef.current) {
      audioRef.current.pause();
    }
    setIsPlayingFull(false);
    setSingleWordPlaying(false);
  }, [clearWordTimer]);

  // Stop audio when changing steps or prayers
  useEffect(() => {
    setStepIndex(0);
    setActiveWordIdx(null);
    setCurrentTime(0);
    setDuration(0);
    setHajatPausedBanner(false);
    stopAllAudio();
  }, [namaz.id, stopAllAudio]);

  useEffect(() => {
    setActiveWordIdx(null);
    setCurrentTime(0);
    setDuration(ayahData?.duration ?? 0);
    setHajatPausedBanner(Boolean(currentStep?.hajatNote));
    stopAllAudio();
    if (audioRef.current && ayahData) {
      audioRef.current.src = ayahData.audio;
      audioRef.current.load();
    }
  }, [stepIndex, ayahData, currentStep?.hajatNote, stopAllAudio]);

  // Keep playbackRate synced with "Ahista chalao"
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = isSlow ? 0.72 : 1.0;
    }
  }, [isSlow]);

  // Register global back button hook to pause audio first
  useEffect(() => {
    const unregister = registerAudioStopHook(() => {
      if (playbackModeRef.current !== 'none') {
        stopAllAudio();
        return true;
      }
      return false;
    });
    return () => {
      unregister();
      stopAllAudio();
    };
  }, [stopAllAudio]);

  const ensureAudioReady = useCallback(async (src: string, seekToSec: number) => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.preload = 'auto';
    }
    const audio = audioRef.current;
    const targetAbs = new URL(src, window.location.origin).href;
    if (audio.src !== targetAbs) {
      audio.src = src;
      audio.load();
    }
    audio.playbackRate = isSlow ? 0.72 : 1.0;

    if (audio.readyState < 1) {
      await new Promise<void>((resolve, reject) => {
        const timer = window.setTimeout(() => reject(new Error('timeout')), 3500);
        const onMeta = () => {
          window.clearTimeout(timer);
          audio.removeEventListener('error', onErr);
          resolve();
        };
        const onErr = () => {
          window.clearTimeout(timer);
          audio.removeEventListener('loadedmetadata', onMeta);
          reject(new Error('audio error'));
        };
        audio.addEventListener('loadedmetadata', onMeta, { once: true });
        audio.addEventListener('error', onErr, { once: true });
      });
    }

    const safeDur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 999;
    audio.currentTime = Math.max(0, Math.min(safeDur - 0.05, seekToSec));
    return audio;
  }, [isSlow]);

  const handleTogglePlayFull = async () => {
    if (!ayahData) return;

    if (playbackModeRef.current === 'full' && isPlayingFull && audioRef.current) {
      audioRef.current.pause();
      setIsPlayingFull(false);
      playbackModeRef.current = 'none';
      return;
    }

    clearWordTimer();
    setSingleWordPlaying(false);
    setHajatPausedBanner(false);

    try {
      const startAt =
        currentTime > 0.1 && currentTime < (ayahData.duration - 0.25) ? currentTime : 0;
      const audio = await ensureAudioReady(ayahData.audio, startAt);

      audio.ontimeupdate = () => {
        if (playbackModeRef.current !== 'full') return;
        const t = audio.currentTime || 0;
        setCurrentTime(t);
        if (Number.isFinite(audio.duration) && audio.duration > 0) {
          setDuration(audio.duration);
        }
        const matchedIdx = ayahData.words.findIndex((w) => t >= w.start - 0.04 && t < w.end);
        if (matchedIdx !== -1) {
          setActiveWordIdx(matchedIdx);
        }
      };

      audio.onended = () => {
        if (playbackModeRef.current !== 'full') return;
        playbackModeRef.current = 'none';
        setIsPlayingFull(false);
        setCurrentTime(0);
        setActiveWordIdx(null);
        if (currentStep?.hajatNote) {
          setHajatPausedBanner(true);
        }
      };

      playbackModeRef.current = 'full';
      await audio.play();
      setIsPlayingFull(true);
    } catch {
      stopAllAudio();
    }
  };

  const handleReplay = async () => {
    if (!ayahData) return;
    stopAllAudio();
    setCurrentTime(0);
    setActiveWordIdx(0);
    try {
      const audio = await ensureAudioReady(ayahData.audio, 0);
      audio.ontimeupdate = () => {
        if (playbackModeRef.current !== 'full') return;
        const t = audio.currentTime || 0;
        setCurrentTime(t);
        const matchedIdx = ayahData.words.findIndex((w) => t >= w.start - 0.04 && t < w.end);
        if (matchedIdx !== -1) setActiveWordIdx(matchedIdx);
      };
      audio.onended = () => {
        if (playbackModeRef.current !== 'full') return;
        playbackModeRef.current = 'none';
        setIsPlayingFull(false);
        setCurrentTime(0);
        setActiveWordIdx(null);
      };
      playbackModeRef.current = 'full';
      await audio.play();
      setIsPlayingFull(true);
    } catch {
      stopAllAudio();
    }
  };

  const handleWordTap = async (idx: number) => {
    if (!ayahData) return;
    const word = ayahData.words[idx];
    if (!word) return;

    stopAllAudio();
    setActiveWordIdx(idx);
    setSingleWordPlaying(true);

    const startSec = Math.max(0, word.start - 0.02);
    const endSec = Math.max(startSec + 0.16, word.end + 0.03);
    wordEndSecRef.current = endSec;
    setCurrentTime(startSec);

    try {
      const audio = await ensureAudioReady(ayahData.audio, startSec);
      playbackModeRef.current = 'word';

      audio.ontimeupdate = null;
      audio.onended = () => {
        if (playbackModeRef.current !== 'word') return;
        clearWordTimer();
        playbackModeRef.current = 'none';
        setSingleWordPlaying(false);
      };

      await audio.play();

      wordStopTimerRef.current = window.setInterval(() => {
        if (!audioRef.current || playbackModeRef.current !== 'word') {
          clearWordTimer();
          return;
        }
        const now = audioRef.current.currentTime;
        setCurrentTime(now);
        if (wordEndSecRef.current !== null && now >= wordEndSecRef.current) {
          audioRef.current.pause();
          clearWordTimer();
          playbackModeRef.current = 'none';
          setSingleWordPlaying(false);
        }
      }, 15);
    } catch {
      stopAllAudio();
    }
  };

  const handleSeek = (val: number) => {
    setCurrentTime(val);
    if (audioRef.current && ayahData) {
      audioRef.current.currentTime = Math.max(0, Math.min(duration || ayahData.duration, val));
    }
  };

  const goPrev = () => {
    if (stepIndex > 0) setStepIndex((i) => i - 1);
  };

  const goNext = () => {
    if (stepIndex < steps.length - 1) setStepIndex((i) => i + 1);
  };

  if (!currentStep) {
    return (
      <div className="rounded-2xl border border-[#d4af37]/45 bg-[#07291d]/95 p-6 text-center text-[#f4df9b]">
        Jald aa raha hai
      </div>
    );
  }

  const effectiveDuration = duration || ayahData?.duration || 0;
  const progressPct =
    effectiveDuration > 0 ? Math.min(100, (currentTime / effectiveDuration) * 100) : 0;

  return (
    <div className="space-y-3.5">
      {/* Main Step Card matching Right Phone Screenshot */}
      <section className="relative overflow-hidden rounded-2xl border-[1.5px] border-[#d4af37]/55 bg-gradient-to-b from-[#0b3828] via-[#07291d] to-[#041d14] p-4 shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
        {/* Decorative gold corner accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#f6da7b]/70 to-transparent"
        />

        {/* Top row: Gold step circle + Step title + Posture illustration */}
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1 space-y-2 pt-0.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#fce69b] bg-gradient-to-b from-[#f4d46c] to-[#b98b1e] font-serif text-base font-bold text-[#052419] shadow-[0_0_12px_rgba(244,212,108,0.45)]">
                {currentStep.number}
              </span>
              <h2 className="font-serif text-[18px] font-bold leading-tight text-[#fae39c]">
                {currentStep.title}
              </h2>
            </div>

            <p className="text-[12.5px] font-medium leading-snug text-[#d6e8de]">
              {currentStep.subtitle || currentStep.postureHint}
            </p>

            <p className="text-[11px] font-semibold text-[#ecd078]/90">
              {currentStep.postureHint}
            </p>
          </div>

          {/* Prayer posture photo (hands OPEN straight down in Qiyam!) */}
          <div className="relative w-[108px] shrink-0 overflow-hidden rounded-xl border border-[#d4af37]/35 bg-[#05261b] shadow-[0_4px_16px_rgba(0,0,0,0.45)] sm:w-[126px]">
            <img
              src={POSTURE_IMAGES[currentStep.posture]}
              alt={currentStep.postureHint}
              className="aspect-[3/4] w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05261b]/70 via-transparent to-transparent"
            />
          </div>
        </div>

        {/* Hajat Pause Banner */}
        {(hajatPausedBanner || currentStep.hajatNote) && (
          <div className="mt-3 rounded-xl border border-[#f2cf66]/65 bg-[#3b2f0e]/55 px-3 py-2 text-center text-xs font-bold text-[#ffe699] shadow-[0_0_16px_rgba(242,207,102,0.18)]">
            {currentStep.hajatNote || 'Ab apni hajat apni zuban mein mango'}
          </div>
        )}

        {/* Word-by-word Interactive Area */}
        {ayahData ? (
          <div className="mt-4 space-y-3 border-t border-[#d4af37]/25 pt-3.5">
            {primaryBlock?.label && (
              <div className="text-center text-[11px] font-semibold tracking-wide text-[#e8cf7a]">
                {primaryBlock.label}
              </div>
            )}

            {/* Arabic clickable words (RTL) */}
            <div
              dir="rtl"
              className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2.5 px-1"
            >
              {ayahData.words.map((w, idx) => {
                const isActive = activeWordIdx === idx;
                return (
                  <button
                    key={`ar-${primaryBlock?.ayahKey}-${idx}`}
                    type="button"
                    onClick={() => void handleWordTap(idx)}
                    aria-label={`Sunne ke liye dabayein: ${w.roman}`}
                    className={`font-[family-name:var(--font-arabic)] inline-flex items-center gap-1 rounded-xl px-2 py-1 text-[26px] leading-[1.6] transition-all cursor-pointer sm:text-[30px] ${
                      isActive
                        ? 'scale-[1.04] border border-[#fff0b3] bg-gradient-to-b from-[#f6d978] to-[#cfa02c] text-[#052419] shadow-[0_0_18px_rgba(244,212,108,0.65)]'
                        : 'border border-transparent text-[#fff7e2] hover:border-[#d4af37]/45 hover:bg-[#114231]'
                    }`}
                  >
                    {isActive && (
                      <Volume2
                        className={`h-3.5 w-3.5 shrink-0 ${singleWordPlaying || isPlayingFull ? 'animate-pulse' : ''}`}
                        aria-hidden="true"
                      />
                    )}
                    <span>{w.ar}</span>
                  </button>
                );
              })}
            </div>

            {/* Active word highlighted Roman badge + clickable Roman words row (LTR) */}
            <div
              dir="ltr"
              className="flex flex-wrap items-center justify-center gap-1.5 px-1"
            >
              {ayahData.words.map((w, idx) => {
                const isActive = activeWordIdx === idx;
                return (
                  <button
                    key={`rm-${primaryBlock?.ayahKey}-${idx}`}
                    type="button"
                    onClick={() => void handleWordTap(idx)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[13px] font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'border border-[#fff0b3] bg-gradient-to-b from-[#f6d978] to-[#cfa02c] text-[#052419] shadow-[0_0_14px_rgba(244,212,108,0.55)]'
                        : 'border border-transparent text-[#e9ddba] hover:border-[#d4af37]/40 hover:bg-[#114231]'
                    }`}
                  >
                    {isActive && (
                      <Volume2 className="h-3 w-3 shrink-0" aria-hidden="true" />
                    )}
                    <span>{w.roman}</span>
                  </button>
                );
              })}
            </div>

            {/* Urdu tarjuma */}
            {ayahData.urdu && (
              <p
                dir="rtl"
                className="font-[family-name:var(--font-urdu)] border-t border-[#d4af37]/15 pt-2.5 text-center text-[17px] leading-[1.95] text-[#e6f0e9]"
              >
                {ayahData.urdu}
              </p>
            )}

            {/* Helper hint matching screenshot */}
            <p className="flex items-center justify-center gap-1.5 text-[11px] font-medium text-[#e8cf7a]/90">
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kisi lafz ko dabao, usi ki awaz sunai degi</span>
            </p>
          </div>
        ) : primaryBlock ? (
          <div className="mt-4 space-y-2.5 border-t border-[#d4af37]/25 pt-3.5 text-center">
            {primaryBlock.label && (
              <div className="text-[11px] font-semibold text-[#e8cf7a]">
                {primaryBlock.label}
              </div>
            )}
            {primaryBlock.arabic && (
              <p
                dir="rtl"
                className="font-[family-name:var(--font-arabic)] text-[22px] leading-[1.9] text-[#fff7e2] sm:text-[25px]"
              >
                {primaryBlock.arabic}
              </p>
            )}
            {primaryBlock.roman && (
              <p className="text-[13px] font-medium leading-relaxed text-[#f2dfb0]">
                {primaryBlock.roman}
              </p>
            )}
            {primaryBlock.urdu && (
              <p
                dir="rtl"
                className="font-[family-name:var(--font-urdu)] text-[16px] leading-[1.9] text-[#e6f0e9]"
              >
                {primaryBlock.urdu}
              </p>
            )}
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af37]/45 bg-[#052016] px-3 py-1 text-[11px] font-semibold text-[#e8cf7a]">
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Is dua ki awaz: Jald aa raha hai</span>
            </div>
          </div>
        ) : null}
      </section>

      {/* Bottom Audio Player Panel matching Right Phone Screenshot */}
      <section className="rounded-2xl border border-[#d4af37]/45 bg-gradient-to-b from-[#0b3526] to-[#052016] p-3.5 shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
        {/* Progress bar + time */}
        <div className="space-y-1.5">
          <div className="relative flex h-4 items-center">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#154836]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#d4af37] to-[#fce592] transition-[width] duration-75"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={effectiveDuration > 0 ? effectiveDuration : 1}
              step={0.05}
              value={Math.min(currentTime, effectiveDuration || 1)}
              disabled={!ayahData}
              onChange={(e) => handleSeek(Number(e.target.value))}
              aria-label="Audio progress"
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-default"
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-semibold tabular-nums text-[#cbe0d4]">
            <span>{formatSec(currentTime)}</span>
            <span>{ayahData ? 'Offline Audio · App ke andar' : 'Jald aa raha hai'}</span>
            <span>{formatSec(effectiveDuration)}</span>
          </div>
        </div>

        {/* Center controls: Prev step, big gold Play/Pause, Next step */}
        <div className="mt-2.5 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={goPrev}
            disabled={stepIndex === 0}
            aria-label="Pichla step"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d4af37]/50 bg-[#07291d] text-[#f4d46c] disabled:opacity-35 cursor-pointer hover:bg-[#104230]"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => void handleTogglePlayFull()}
            disabled={!ayahData}
            aria-label={isPlayingFull ? 'Pause' : 'Play'}
            className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#fff0b3] bg-gradient-to-b from-[#f6d978] to-[#c49422] text-[#052419] shadow-[0_0_22px_rgba(244,212,108,0.45)] active:scale-95 disabled:opacity-40 cursor-pointer"
          >
            {isPlayingFull ? (
              <Pause className="h-6 w-6 fill-current" aria-hidden="true" />
            ) : (
              <Play className="ml-0.5 h-6 w-6 fill-current" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={goNext}
            disabled={stepIndex >= steps.length - 1}
            aria-label="Agla step"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d4af37]/50 bg-[#07291d] text-[#f4d46c] disabled:opacity-35 cursor-pointer hover:bg-[#104230]"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Two buttons: Dobara suno & Ahista chalao */}
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => void handleReplay()}
            disabled={!ayahData}
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-[#d4af37]/45 bg-[#07281d] px-3 text-xs font-bold text-[#f4df9b] hover:bg-[#104230] disabled:opacity-40 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Dobara suno</span>
          </button>

          <button
            type="button"
            onClick={() => setIsSlow((s) => !s)}
            className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-bold transition-colors cursor-pointer ${
              isSlow
                ? 'border-[#fff0b3] bg-gradient-to-b from-[#f4d46c] to-[#c99b2a] text-[#052419] shadow-[0_0_14px_rgba(244,212,108,0.4)]'
                : 'border-[#d4af37]/45 bg-[#07281d] text-[#f4df9b] hover:bg-[#104230]'
            }`}
          >
            <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isSlow ? 'Ahista chalao (0.7x)' : 'Ahista chalao'}</span>
          </button>
        </div>

        {/* Bottom circular numbered step indicators */}
        <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
          {steps.map((st, idx) => {
            const active = idx === stepIndex;
            return (
              <button
                key={st.number}
                type="button"
                onClick={() => setStepIndex(idx)}
                aria-label={`Step ${st.number}: ${st.title}`}
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all cursor-pointer ${
                  active
                    ? 'scale-105 border border-[#fff0b3] bg-gradient-to-b from-[#f6d978] to-[#c49422] text-[#052419] shadow-[0_0_14px_rgba(244,212,108,0.6)]'
                    : 'border border-[#d4af37]/40 bg-[#052016] text-[#d6e8de] hover:bg-[#104230]'
                }`}
              >
                {st.number}
              </button>
            );
          })}
        </div>

        <p className="mt-2.5 text-center text-[11px] font-medium text-[#c6ded1]">
          Mustahab namaz dekh kar bhi parh sakte hain
        </p>
      </section>
    </div>
  );
}
