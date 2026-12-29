import { useState } from 'react';
import { Download, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[var(--dt-accent)] px-3.5 py-2 text-xs font-semibold text-[var(--dt-text-on-accent)] transition-colors hover:brightness-105 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[var(--dt-accent-border)] bg-[var(--dt-card)] px-3 py-1.5 text-xs font-semibold text-[var(--dt-accent-bright)] transition-colors hover:bg-[var(--dt-card-elevated)] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Install
        </button>

        {showGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-2xl bg-[var(--dt-card)] p-6 text-[var(--dt-text)] shadow-xl border border-[var(--dt-accent-border)]">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-base font-bold text-[var(--dt-text-strong)]">Home Screen par Install karein</h3>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Close"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--dt-text-muted)] hover:bg-[var(--dt-accent-soft)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[var(--dt-text-muted)]">
                <li>1. Safari toolbar mein <strong className="text-[var(--dt-text-strong)]">Share</strong> button dabayein.</li>
                <li>2. Neeche scroll kar ke <strong className="text-[var(--dt-text-strong)]">Add to Home Screen</strong> select karein.</li>
                <li>3. Upar <strong className="text-[var(--dt-text-strong)]">Add</strong> par tap karein — app offline bhi chalegi.</li>
              </ol>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-[var(--dt-accent)] text-sm font-semibold text-[var(--dt-text-on-accent)] hover:brightness-105 cursor-pointer"
              >
                Samajh Aa Gaya
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineBanner() {
  return null;
}
