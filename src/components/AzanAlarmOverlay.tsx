import { Loader2, Square, Volume2, WifiOff } from 'lucide-react';
import { getAzanLines, PRAYER_RAKATS } from '../data/azanTexts';
import type { AzanTradition, PrayerKey } from '../types';

interface AzanAlarmOverlayProps {
  prayer: PrayerKey;
  tradition: AzanTradition;
  activeLineIndex: number;
  loading?: boolean;
  statusMessage?: string | null;
  customTitle?: string | null;
  customSubtitleUrdu?: string | null;
  onStop: () => void;
}

export function AzanAlarmOverlay({
  prayer,
  tradition,
  activeLineIndex,
  loading = false,
  statusMessage = null,
  customTitle = null,
  customSubtitleUrdu = null,
  onStop,
}: AzanAlarmOverlayProps) {
  const lines = getAzanLines(tradition, prayer);
  const currentLine = lines[activeLineIndex] ?? lines[0];
  const prayerInfo = PRAYER_RAKATS[prayer];
  const isOfflineMsg =
    statusMessage?.toLowerCase().includes('internet') ||
    statusMessage?.toLowerCase().includes('download');

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label={customTitle ?? `${prayerInfo.name} Azan Alarm`}
      className="fixed inset-0 z-50 flex flex-col items-center justify-between dt-page p-6 text-[var(--dt-text-strong)]"
    >
      <div className="mt-8 text-center">
        <div className="inline-flex items-center gap-2 text-sm text-[var(--dt-accent-bright)]">
          <Volume2 className="h-4 w-4" aria-hidden="true" />
          <span>
            {tradition === 'shia'
              ? 'Ahl-e-Tashayyu Azan'
              : prayer === 'fajr'
                ? 'Sunni Fajr Azan'
                : 'Sunni Azan'}
          </span>
        </div>
        <h2 className="mt-3 text-4xl sm:text-5xl font-bold tracking-tight">
          {customTitle ?? `${prayerInfo.name} ka waqt ho gaya`}
        </h2>
        <p className="font-urdu mt-2 text-2xl text-[var(--dt-accent-bright)]">
          {customSubtitleUrdu ?? `${prayerInfo.urduName} کی اذان`}
        </p>

        {loading && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-sm font-medium text-[var(--dt-text)]">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>{statusMessage || 'Azan load ho rahi hai...'}</span>
          </div>
        )}

        {!loading && statusMessage && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-500/25 px-4 py-2 text-sm font-semibold text-amber-100">
            {isOfflineMsg && <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />}
            <span>{statusMessage}</span>
          </div>
        )}
      </div>

      <div className="w-full max-w-xl rounded-2xl border border-[var(--dt-border)] bg-[var(--dt-card)]/90 p-6 sm:p-8 text-center backdrop-blur-md">
        <p className="font-arabic text-3xl sm:text-4xl leading-[2] text-[var(--dt-text-strong)]">
          {currentLine.arabic}
        </p>
        <p className="mt-3 text-lg font-semibold text-[var(--dt-accent-bright)]">
          {currentLine.roman}
        </p>
        <p className="font-urdu mt-2 text-base text-[var(--dt-text-muted)]">
          {currentLine.urduMeaning}
        </p>
      </div>

      <button
        type="button"
        onClick={onStop}
        className="mb-6 flex h-24 w-full max-w-sm items-center justify-center gap-3 rounded-2xl border-2 border-[var(--dt-accent-bright)] bg-[var(--dt-accent)] text-2xl font-bold text-[var(--dt-text-on-accent)] shadow-xl transition-transform active:scale-[0.97] hover:opacity-95 cursor-pointer"
      >
        <Square className="h-7 w-7 fill-current" aria-hidden="true" />
        Azan Band Karo
      </button>
    </div>
  );
}
