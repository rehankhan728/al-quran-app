import { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  Clock,
  Download,
  Minus,
  Plus,
  RotateCcw,
  Share2,
  Volume2,
  WifiOff,
} from 'lucide-react';
import {
  buildNamazShareText,
  getFormattedNiyat,
  NAMAZ_AUDIO_TIMINGS,
  type NamazCounterSpec,
  type NamazItem,
} from '../data/namazein';
import { NamazSunKarSeekho } from './NamazSunKarSeekho';

interface NamazDetailViewProps {
  namaz: NamazItem;
  onBack: () => void;
}

const COUNTERS_STORAGE_KEY = 'aqk_namaz_counters_v1';

function loadCounters(): Record<string, number> {
  try {
    const raw = localStorage.getItem(COUNTERS_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Record<string, number>;
  } catch {
    // ignore storage errors
  }
  return {};
}

function saveCounters(map: Record<string, number>) {
  try {
    localStorage.setItem(COUNTERS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export function NamazDetailView({ namaz, onBack }: NamazDetailViewProps) {
  const defaultMode: 'read' | 'listen' =
    namaz.id === 'namaz-e-hajat' ||
    namaz.specialMode === 'shab' ||
    namaz.specialMode === 'wahshat' ||
    namaz.specialMode === 'eid'
      ? 'read'
      : 'listen';
  const [mode, setMode] = useState<'read' | 'listen'>(defaultMode);
  const [mayyatName, setMayyatName] = useState('');
  const [walidName, setWalidName] = useState('');
  const [eidType, setEidType] = useState<'Eid-ul-Fitr' | 'Eid-ul-Adha'>('Eid-ul-Fitr');
  const [counters, setCounters] = useState<Record<string, number>>(() => loadCounters());
  const [shareCopied, setShareCopied] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<'idle' | 'saving' | 'done'>('idle');

  useEffect(() => {
    setMode(
      namaz.id === 'namaz-e-hajat' ||
      namaz.specialMode === 'shab' ||
      namaz.specialMode === 'wahshat' ||
      namaz.specialMode === 'eid'
        ? 'read'
        : 'listen'
    );
    setDownloadStatus('idle');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [namaz.id, namaz.specialMode]);

  const updateCounter = (id: string, target: number, delta: number) => {
    setCounters((prev) => {
      const current = prev[id] ?? 0;
      const nextVal = Math.max(0, Math.min(target, current + delta));
      const next = { ...prev, [id]: nextVal };
      saveCounters(next);
      return next;
    });
  };

  const resetCounter = (id: string) => {
    setCounters((prev) => {
      const next = { ...prev, [id]: 0 };
      saveCounters(next);
      return next;
    });
  };

  const niyatText = getFormattedNiyat(namaz, {
    mayyat: mayyatName,
    walid: walidName,
    eidType,
  });

  const handleShare = async () => {
    const text = buildNamazShareText(namaz, {
      mayyat: mayyatName,
      walid: walidName,
      eidType,
    });
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: namaz.name, text });
        return;
      } catch {
        // user canceled or fallback
      }
    }
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setShareCopied(true);
        window.setTimeout(() => setShareCopied(false), 2000);
        return;
      }
    } catch {
      // ignore clipboard errors
    }
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.location.href = waUrl;
  };

  const handleDownload = async () => {
    if (downloadStatus === 'saving') return;
    setDownloadStatus('saving');
    try {
      // Cache all bundled offline ayah audio files used in this namaz
      if (typeof caches !== 'undefined') {
        const audioUrls = new Set<string>();
        for (const step of [...namaz.steps, ...namaz.listenSteps]) {
          for (const blk of step.texts ?? []) {
            if (blk.ayahKey && NAMAZ_AUDIO_TIMINGS[blk.ayahKey]) {
              audioUrls.add(NAMAZ_AUDIO_TIMINGS[blk.ayahKey].audio);
            }
          }
        }
        const cache = await caches.open('namazein-offline-v1');
        await Promise.all(
          Array.from(audioUrls).map(async (u) => {
            try {
              const res = await fetch(u);
              if (res.ok) await cache.put(u, res);
            } catch {
              // ignore individual offline cache errors
            }
          })
        );
      }

      // Build and download full readable guide (.txt) with Arabic, Roman & Urdu
      const fullLines: string[] = [
        namaz.name,
        namaz.shortDesc,
        `Rakat: ${namaz.rakatLabel}`,
        'Ye tareeqa Ahl-e-Tashayyu ke mutabiq hai (Mafatih-ul-Jinan)',
        '',
        `Niyat: ${niyatText}`,
        'Niyat dil mein karna hi kaafi hai, zuban se kehna zaroori nahi',
        '',
      ];
      if (namaz.timingNote) fullLines.push(namaz.timingNote, '');
      for (const st of namaz.steps) {
        fullLines.push(`${st.number}. ${st.title}`);
        if (st.subtitle) fullLines.push(`   ${st.subtitle}`);
        for (const blk of st.texts ?? []) {
          const ayah = blk.ayahKey ? NAMAZ_AUDIO_TIMINGS[blk.ayahKey] : null;
          const ar = ayah ? ayah.arabic : renderWahshatReplacement(blk.arabic || '');
          const rm = ayah ? ayah.roman : renderWahshatReplacement(blk.roman || '');
          const ur = ayah ? ayah.urdu : renderWahshatReplacement(blk.urdu || '');
          if (blk.label) fullLines.push(`   [${blk.label}]`);
          if (ar) fullLines.push(`   ${ar}`);
          if (rm) fullLines.push(`   ${rm}`);
          if (ur) fullLines.push(`   ${ur}`);
        }
        if (st.counter) {
          fullLines.push(`   ${st.counter.arabic}`);
          fullLines.push(`   ${st.counter.roman} (${st.counter.target} dafa)`);
          fullLines.push(`   ${st.counter.urdu}`);
        }
        fullLines.push('');
      }
      const blob = new Blob([fullLines.join('\n')], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${namaz.id}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setDownloadStatus('done');
    } catch {
      setDownloadStatus('done');
    }
  };

  const renderWahshatReplacement = (text: string) => {
    const m = mayyatName.trim() || 'falaan';
    const w = walidName.trim() || 'falaan';
    return text
      .replace(/\{MAYAT_AR\}/g, `${m} بن ${w}`)
      .replace(/\{MAYAT\}/g, `${m} bin ${w}`);
  };

  const renderCounterWidget = (c: NamazCounterSpec) => {
    const val = counters[c.id] ?? 0;
    const isComplete = val >= c.target;

    return (
      <div
        className={`relative mt-3 overflow-hidden rounded-2xl border-[1.5px] p-4 text-center transition-all ${
          isComplete
            ? 'border-[#ffe680] bg-gradient-to-b from-[#2f280e] via-[#1b2c19] to-[#0a2f22] shadow-[0_0_26px_rgba(244,212,108,0.52)]'
            : 'border-[#d4af37]/55 bg-gradient-to-b from-[#0b3828] to-[#052016] shadow-[0_8px_22px_rgba(0,0,0,0.38)]'
        }`}
      >
        <p
          dir="rtl"
          className="font-[family-name:var(--font-arabic)] text-[26px] leading-[1.7] text-[#fae39c] sm:text-[30px]"
        >
          {c.arabic}
        </p>
        <p className="mt-1 text-sm font-bold text-white">{c.roman}</p>
        <p className="text-[11.5px] font-medium text-[#d6e8de]">
          {isComplete ? 'Mubarak! Mukammal ho gaya' : c.label}
        </p>

        {/* Big glowing circular counter matching Center Phone Screenshot */}
        <div className="mt-4 flex items-center justify-center gap-5">
          <button
            type="button"
            onClick={() => updateCounter(c.id, c.target, -1)}
            aria-label={`${c.roman} kam karo`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d4af37]/55 bg-[#062419] text-[#f4d46c] active:scale-95 cursor-pointer"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => updateCounter(c.id, c.target, 1)}
            aria-label={`${c.roman} count barhao (${val} / ${c.target})`}
            className={`flex h-28 w-28 flex-col items-center justify-center rounded-full border-[3px] transition-transform active:scale-95 cursor-pointer ${
              isComplete
                ? 'border-[#fff3bd] bg-gradient-to-b from-[#ffe282] via-[#e4b63d] to-[#b58419] text-[#052419] shadow-[0_0_30px_rgba(255,226,130,0.75)]'
                : 'border-[#fce69b] bg-gradient-to-b from-[#f4d46c] via-[#d5a832] to-[#9b7113] text-[#052419] shadow-[0_0_24px_rgba(244,212,108,0.48)]'
            }`}
          >
            <span className="font-serif text-[32px] font-bold leading-none tabular-nums">
              {val}
            </span>
            <span className="mt-1 text-xs font-bold tabular-nums opacity-85">
              / {c.target}
            </span>
          </button>

          <button
            type="button"
            onClick={() => updateCounter(c.id, c.target, 1)}
            aria-label={`${c.roman} barhao`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d4af37]/55 bg-[#062419] text-[#f4d46c] active:scale-95 cursor-pointer"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p
          dir="rtl"
          className="font-[family-name:var(--font-urdu)] mt-3 text-[15px] leading-[1.8] text-[#cbe0d4]"
        >
          {c.urdu}
        </p>

        {val > 0 && (
          <button
            type="button"
            onClick={() => resetCounter(c.id)}
            className="mt-2 inline-flex items-center gap-1 rounded-lg border border-[#d4af37]/35 bg-[#052016] px-2.5 py-1 text-[11px] font-semibold text-[#e8cf7a] hover:bg-[#0e3929] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Dobara 0 se shuru karo</span>
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#05261b] bg-[radial-gradient(circle_at_50%_0%,#0d4b36_0%,#062b1f_48%,#031710_100%)] pb-24 text-[#f6f2e4]">
      <div className="mx-auto max-w-2xl px-4 pt-4 sm:px-6">
        {/* Header Bar: Back button, Namaz Title, Bina Internet badge */}
        <header className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Peeche jao"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#d4af37]/65 bg-[#072a1e] text-[#fae298] shadow-[0_2px_10px_rgba(0,0,0,0.35)] hover:bg-[#114231] cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          <h1 className="min-w-0 truncate text-center font-serif text-[22px] font-bold tracking-tight text-[#fae39c] sm:text-[26px]">
            {namaz.name}
          </h1>

          <div className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-[#d4af37]/50 bg-[#072a1e] px-2.5 py-1.5 text-[10px] font-bold leading-tight text-[#f0da92]">
            <WifiOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">Bina Internet</span>
          </div>
        </header>

        {/* Two Mode Buttons: Sun kar seekho (solid gold) / Dekh kar parho (gold border) */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setMode('listen')}
            className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#fff0b3] bg-gradient-to-b from-[#f6d978] to-[#c49422] px-3 text-[13px] font-bold text-[#052419] transition-all cursor-pointer ${
              mode === 'listen'
                ? 'shadow-[0_4px_18px_rgba(244,212,108,0.52)] ring-2 ring-[#fff0b3]/60'
                : 'opacity-90 hover:opacity-100'
            }`}
          >
            <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Sun kar seekho</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('read')}
            className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl border bg-[#06281c] px-3 text-[13px] font-bold text-[#fae298] transition-all cursor-pointer ${
              mode === 'read'
                ? 'border-[#fff0b3] bg-[#0d3b2b] shadow-[0_0_16px_rgba(244,212,108,0.32)] ring-1 ring-[#f4d46c]/50'
                : 'border-[#d4af37]/70 hover:bg-[#0d3b2b]'
            }`}
          >
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Dekh kar parho</span>
          </button>
        </div>

        {/* Ahl-e-Tashayyu note line matching screenshot */}
        <div className="my-3.5 flex items-center justify-center gap-2 text-center">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#d4af37]/50" />
          <p className="text-[11.5px] font-semibold text-[#e6d7a8]">
            Ye tareeqa Ahl-e-Tashayyu ke mutabiq hai
          </p>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#d4af37]/50" />
        </div>

        {mode === 'listen' ? (
          <NamazSunKarSeekho namaz={namaz} />
        ) : (
          /* DEKH KAR PARHO */
          <div className="space-y-3.5">
            {/* Namaz-e-Eid toggle buttons */}
            {namaz.specialMode === 'eid' && (
              <div className="grid grid-cols-2 gap-2">
                {(['Eid-ul-Fitr', 'Eid-ul-Adha'] as const).map((type) => {
                  const active = eidType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setEidType(type)}
                      className={`h-10 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? 'border-[#fff0b3] bg-gradient-to-b from-[#f6d978] to-[#c49422] text-[#052419] shadow-[0_0_14px_rgba(244,212,108,0.4)]'
                          : 'border-[#d4af37]/50 bg-[#072a1e] text-[#f0da92] hover:bg-[#104230]'
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Namaz-e-Shab special top info & 3 boxes matching Center Phone Screenshot */}
            {namaz.specialMode === 'shab' && (
              <div className="space-y-2.5">
                {namaz.shortOptionNote && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#d4af37]/45 bg-[#072b1e] px-3.5 py-2.5 text-[12px] font-medium text-[#f2e8ca]">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#f4d46c]" aria-hidden="true" />
                    <span>{namaz.shortOptionNote}</span>
                  </div>
                )}
                {namaz.timingNote && (
                  <div className="flex items-center gap-2.5 rounded-xl border border-[#d4af37]/45 bg-[#072b1e] px-3.5 py-2 text-[12px] font-semibold text-[#fae39c]">
                    <Clock className="h-4 w-4 shrink-0 text-[#f4d46c]" aria-hidden="true" />
                    <span>{namaz.timingNote}</span>
                  </div>
                )}
                {namaz.summaryBoxes && (
                  <div className="grid grid-cols-3 gap-2">
                    {namaz.summaryBoxes.map((box) => (
                      <div
                        key={box.title}
                        className="rounded-xl border border-[#d4af37]/55 bg-gradient-to-b from-[#0b3828] to-[#062419] px-2 py-3 text-center shadow-[0_4px_14px_rgba(0,0,0,0.3)]"
                      >
                        <div className="font-serif text-[14px] font-bold leading-tight text-[#fae39c]">
                          {box.title}
                        </div>
                        <div className="mt-1 text-[10.5px] leading-snug text-[#d3e6da]">
                          {box.subtitle}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Big Summary Card (rakat & purpose) matching Right Phone Screenshot */}
            {namaz.specialMode !== 'shab' && (
              <section className="rounded-2xl border-[1.5px] border-[#d4af37]/65 bg-gradient-to-b from-[#0c3a29] to-[#062319] px-4 py-4 text-center shadow-[0_8px_22px_rgba(0,0,0,0.34)]">
                <div className="font-serif text-[26px] font-bold leading-tight text-[#fae39c]">
                  {namaz.rakatLabel}
                </div>
                <p className="mt-1 text-[13.5px] font-medium leading-snug text-[#f3edda]">
                  {namaz.purpose}
                </p>
                {namaz.timingNote && (
                  <p className="mt-1.5 text-[11px] font-medium text-[#cfe3d7]">
                    {namaz.timingNote}
                  </p>
                )}
              </section>
            )}

            {/* Parhne ka tareeqa Steps */}
            <section className="space-y-3">
              <h2 className="font-serif text-[19px] font-bold text-[#fae39c]">
                Parhne ka tareeqa
              </h2>

              {namaz.steps.map((step) => (
                <article
                  key={step.number}
                  className="rounded-2xl border border-[#d4af37]/42 bg-[#082e21]/95 p-3.5 shadow-[0_4px_16px_rgba(0,0,0,0.3)]"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#fce69b] bg-gradient-to-b from-[#f4d46c] to-[#b98b1e] font-serif text-sm font-bold text-[#052419] shadow-[0_0_10px_rgba(244,212,108,0.4)]">
                      {step.number}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[14.5px] font-bold leading-snug text-[#fae39c]">
                        {step.title}
                      </h3>
                      {step.subtitle && (
                        <p className="mt-1 text-[12.5px] leading-relaxed text-[#d9ebe0]">
                          {step.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Step 2: Wahshat Inputs + Glowing Niyat Box */}
                  {step.isNiyatStep && (
                    <div className="mt-3 space-y-2.5">
                      {namaz.specialMode === 'wahshat' && (
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <label className="block">
                            <span className="sr-only">Mayyat ka naam likho</span>
                            <input
                              type="text"
                              value={mayyatName}
                              onChange={(e) => setMayyatName(e.target.value)}
                              placeholder="Mayyat ka naam likho"
                              className="h-11 w-full rounded-xl border border-[#d4af37]/55 bg-[#051f16] px-3.5 text-[13px] font-medium text-white placeholder:text-[#a8c4b5] focus:border-[#fce69b] focus:outline-none focus:ring-2 focus:ring-[#f4d46c]/30"
                            />
                          </label>
                          <label className="block">
                            <span className="sr-only">Walid ka naam likho</span>
                            <input
                              type="text"
                              value={walidName}
                              onChange={(e) => setWalidName(e.target.value)}
                              placeholder="Walid ka naam likho"
                              className="h-11 w-full rounded-xl border border-[#d4af37]/55 bg-[#051f16] px-3.5 text-[13px] font-medium text-white placeholder:text-[#a8c4b5] focus:border-[#fce69b] focus:outline-none focus:ring-2 focus:ring-[#f4d46c]/30"
                            />
                          </label>
                        </div>
                      )}

                      <div className="rounded-xl border-[1.5px] border-[#f4d46c]/80 bg-gradient-to-b from-[#174632] to-[#0a3022] p-3.5 text-center shadow-[0_0_20px_rgba(244,212,108,0.28)]">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#f6d978]">
                          Namaz ki niyat
                        </div>
                        <p className="mt-1.5 text-[14px] font-bold leading-snug text-white">
                          &ldquo;{niyatText}&rdquo;
                        </p>
                      </div>

                      <p className="text-center text-[11px] font-medium text-[#cbe0d4]">
                        Niyat dil mein karna hi kaafi hai, zuban se kehna zaroori nahi
                      </p>
                    </div>
                  )}

                  {/* Recitation Arabic / Roman / Urdu blocks */}
                  {step.texts && step.texts.length > 0 && (
                    <div className="mt-3 space-y-2.5">
                      {step.texts.map((blk, i) => {
                        const ayah = blk.ayahKey ? NAMAZ_AUDIO_TIMINGS[blk.ayahKey] : null;
                        const arText = ayah
                          ? ayah.arabic
                          : renderWahshatReplacement(blk.arabic || '');
                        const rmText = ayah
                          ? ayah.roman
                          : renderWahshatReplacement(blk.roman || '');
                        const urText = ayah
                          ? ayah.urdu
                          : renderWahshatReplacement(blk.urdu || '');

                        return (
                          <div
                            key={`${step.number}-${i}`}
                            className="rounded-xl border border-[#d4af37]/30 bg-[#052016]/90 p-3"
                          >
                            {blk.label && (
                              <div className="mb-1.5 text-[11px] font-semibold text-[#e8cf7a]">
                                {blk.label}
                              </div>
                            )}
                            {arText && (
                              <p
                                dir="rtl"
                                className="font-[family-name:var(--font-arabic)] text-center text-[22px] leading-[1.95] text-[#fff7e2] sm:text-[25px]"
                              >
                                {arText}
                              </p>
                            )}
                            {rmText && (
                              <p className="mt-2 text-[12.5px] font-medium leading-relaxed text-[#f1deb0]">
                                {rmText}
                              </p>
                            )}
                            {urText && (
                              <p
                                dir="rtl"
                                className="font-[family-name:var(--font-urdu)] mt-1.5 text-[15.5px] leading-[1.95] text-[#ddece2]"
                              >
                                {urText}
                              </p>
                            )}
                            {blk.hajatPause && (
                              <div className="mt-2 rounded-lg border border-[#f2cf66]/60 bg-[#3b2f0e]/50 px-2.5 py-1.5 text-center text-[11px] font-bold text-[#ffe699]">
                                Ab apni hajat apni zuban mein mango
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Hajat note on step without text */}
                  {step.hajatNote && (!step.texts || step.texts.length === 0) && (
                    <div className="mt-2.5 rounded-lg border border-[#f2cf66]/60 bg-[#3b2f0e]/50 px-2.5 py-1.5 text-center text-[11px] font-bold text-[#ffe699]">
                      {step.hajatNote}
                    </div>
                  )}

                  {/* Counter (placed AT THE END inside Namaz-e-Shab steps 7, 8, 9) */}
                  {step.counter && renderCounterWidget(step.counter)}
                </article>
              ))}
            </section>
          </div>
        )}

        {/* Hawala & Offline Readiness Summary Card */}
        <section className="mt-4 rounded-2xl border border-[#d4af37]/38 bg-[#07291d]/95 px-4 py-3 text-center shadow-[0_4px_14px_rgba(0,0,0,0.28)]">
          <p className="text-[11.5px] font-bold text-[#fae39c]">
            Hawala: Mafatih-ul-Jinan (Ahl-e-Tashayyu)
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-[#cfe3d7]">
            Niyat, steps, Arabic, Roman aur Urdu tarjuma bina internet app ke andar mehfooz hain
          </p>
        </section>

        {/* Bottom Action Buttons: Download karo & Share karo */}
        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => void handleDownload()}
            disabled={downloadStatus === 'saving'}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#d4af37]/75 bg-[#06281c] px-3 text-[14px] font-bold text-[#fae298] shadow-[0_4px_14px_rgba(0,0,0,0.3)] transition-colors hover:bg-[#0d3b2b] active:scale-[0.99] disabled:opacity-60 cursor-pointer"
          >
            {downloadStatus === 'done' ? (
              <Check className="h-4.5 w-4.5 shrink-0 text-[#f6d978]" aria-hidden="true" />
            ) : (
              <Download className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            )}
            <span>
              {downloadStatus === 'saving'
                ? 'Save ho raha hai...'
                : downloadStatus === 'done'
                  ? 'Download ho gaya'
                  : 'Download karo'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void handleShare()}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#fff0b3] bg-gradient-to-b from-[#f6d978] to-[#c49422] px-3 text-[14px] font-bold text-[#052419] shadow-[0_6px_20px_rgba(244,212,108,0.35)] active:scale-[0.99] cursor-pointer"
          >
            <Share2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            <span>{shareCopied ? 'Copy ho gaya' : 'Share karo'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
