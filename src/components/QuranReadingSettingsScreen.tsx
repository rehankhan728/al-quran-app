import {
  BookOpen,
  Check,
  ChevronLeft,
  RotateCcw,
  Settings,
  Share2,
  Volume2,
} from 'lucide-react';
import {
  DEFAULT_QURAN_READING_SETTINGS,
  getQuranFontStyle,
  QURAN_FONT_STYLES,
  QURAN_THEMES,
  type QuranReadingMode,
  type QuranReadingSettings,
  URDU_JAMEEL_FONT_FAMILY,
} from '../utils/quranReadingSettings';

interface QuranReadingSettingsScreenProps {
  settings: QuranReadingSettings;
  onChange: (next: QuranReadingSettings) => void;
  onBack: () => void;
  onGoQuran: () => void;
  onShare: () => void;
  onOpenListen: () => void;
}

function AyahCircleBadge({ digit, borderColor, textColor }: { digit: string; borderColor: string; textColor: string }) {
  return (
    <span
      dir="ltr"
      aria-hidden="true"
      className="mx-1.5 inline-flex h-[1.55rem] w-[1.55rem] items-center justify-center rounded-full align-middle"
      style={{
        border: `1.2px solid ${borderColor}`,
        padding: '1.5px',
        color: textColor,
        fontFamily: 'var(--font-sans)',
      }}
    >
      <span
        className="flex h-full w-full items-center justify-center rounded-full text-[0.7rem] font-semibold leading-none"
        style={{ border: `0.75px solid ${borderColor}` }}
      >
        {digit}
      </span>
    </span>
  );
}

function ToggleSwitch({
  checked,
  onToggle,
  label,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`relative inline-flex h-[24px] w-[44px] shrink-0 items-center rounded-full transition-colors cursor-pointer ${
        checked ? 'bg-[var(--dt-accent)]' : 'bg-[var(--dt-card-elevated)]'
      }`}
    >
      <span
        className={`inline-block h-[19px] w-[19px] transform rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.25)] transition-transform ${
          checked ? 'translate-x-[22px] bg-[var(--dt-text-on-accent)]' : 'translate-x-[3px] bg-[var(--dt-text-muted)]'
        }`}
      />
    </button>
  );
}

function SettingsSliderRow({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (val: number) => void;
}) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  return (
    <div className="flex items-center gap-2.5">
      <span className="w-[108px] shrink-0 text-[12.5px] font-medium text-[var(--dt-text)]">
        {label}
      </span>
      <span className="shrink-0 text-[11px] font-medium text-[var(--dt-text-muted)]" aria-hidden="true">
        A
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-[3px] min-w-0 flex-1 cursor-pointer appearance-none rounded-full [&::-webkit-slider-thumb]:h-[17px] [&::-webkit-slider-thumb]:w-[17px] [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[var(--dt-accent-bright)] [&::-webkit-slider-thumb]:shadow-[0_1px_4px_rgba(0,0,0,0.3)] [&::-moz-range-thumb]:h-[17px] [&::-moz-range-thumb]:w-[17px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-[var(--dt-accent-bright)] [&::-moz-range-thumb]:shadow-[0_1px_4px_rgba(0,0,0,0.3)]"
        style={{
          background: `linear-gradient(to right, var(--dt-accent) 0%, var(--dt-accent) ${pct}%, var(--dt-card-elevated) ${pct}%, var(--dt-card-elevated) 100%)`,
        }}
      />
      <span className="shrink-0 text-[16px] font-medium text-[var(--dt-text-muted)]" aria-hidden="true">
        A
      </span>
    </div>
  );
}

const READING_MODE_OPTIONS: { id: QuranReadingMode; label: string }[] = [
  { id: 'ayah', label: 'Ayah by Ayah' },
  { id: 'mushaf', label: 'Mushaf Page' },
  { id: 'arabic-only', label: 'Only Arabic' },
];

export function QuranReadingSettingsScreen({
  settings,
  onChange,
  onBack,
  onGoQuran,
  onShare,
  onOpenListen,
}: QuranReadingSettingsScreenProps) {
  const activeFont = getQuranFontStyle(settings.fontStyle);

  const previewArabicFontSize = `${(1.52 * settings.arabicSize * activeFont.opticalScale).toFixed(2)}rem`;
  const previewUrduFontSize = `${(1.06 * settings.urduSize).toFixed(2)}rem`;
  const showUrduInPreview = settings.readingMode !== 'arabic-only' && settings.showUrdu;
  const showTranslitInPreview =
    settings.readingMode !== 'arabic-only' && settings.showTransliteration;

  const update = (patch: Partial<QuranReadingSettings>) => {
    onChange({ ...settings, ...patch });
  };

  return (
    <div className="dt-page fixed inset-0 z-[50] flex flex-col">
      <header className="dt-header-bar shrink-0 border-b">
        <div className="mx-auto flex h-[56px] max-w-md items-center justify-between px-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Surah"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--dt-text-strong)] transition-colors hover:bg-[var(--dt-accent-soft)] cursor-pointer"
          >
            <ChevronLeft className="h-6 w-6 stroke-[2.3]" aria-hidden="true" />
          </button>

          <div className="min-w-0 text-center">
            <h1 className="text-[18px] font-bold leading-tight text-[var(--dt-accent-bright)]">Settings</h1>
            <p className="text-[10.5px] font-medium leading-tight text-[var(--dt-text-muted)]">
              Customize your reading experience
            </p>
          </div>

          <span
            aria-hidden="true"
            className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-[var(--dt-accent)] text-[var(--dt-text-on-accent)] shadow-xs"
          >
            <Settings className="h-[19px] w-[19px] stroke-[2]" />
          </span>
        </div>
      </header>

      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto px-3.5 pt-2.5 pb-[92px]">
        <div className="mx-auto w-full max-w-md space-y-2.5">
          {/* Heading */}
          <h2 className="text-[13.5px] font-bold text-[var(--dt-text-strong)]">Quran Text Style</h2>

          {/* Rounded Live Preview Card */}
          <section
            aria-label="Live Preview"
            className="rounded-[18px] border border-[var(--dt-accent-border)] bg-[var(--dt-card)] px-4 py-3 text-center text-[var(--dt-text-strong)] shadow-[0_2px_10px_rgba(0,0,0,0.2)] transition-colors"
            style={{
              backgroundColor: 'var(--dt-card)',
              borderColor: 'var(--dt-accent-border)',
              color: 'var(--dt-text-strong)',
            }}
          >
            {/* Preview Ayah 1 */}
            <div>
              <p
                dir="rtl"
                className={settings.boldArabic ? 'font-bold' : 'font-normal'}
                style={{
                  fontFamily: activeFont.fontFamily,
                  fontSize: previewArabicFontSize,
                  lineHeight: settings.lineSpacing,
                  color: 'var(--dt-text-strong)',
                }}
              >
                بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
                <AyahCircleBadge
                  digit="١"
                  borderColor="var(--dt-accent)"
                  textColor="var(--dt-text-strong)"
                />
              </p>

              {showTranslitInPreview && (
                <p
                  className="mt-0.5 text-[14.5px] font-bold leading-snug"
                  style={{ color: 'var(--dt-accent-bright)' }}
                >
                  Bismillaahir Rahmaanir Raheem
                </p>
              )}

              {showUrduInPreview && (
                <p
                  dir="rtl"
                  className="mt-1"
                  style={{
                    fontFamily: URDU_JAMEEL_FONT_FAMILY,
                    fontSize: previewUrduFontSize,
                    lineHeight: Math.max(1.75, settings.lineSpacing * 0.92),
                    color: 'var(--dt-text)',
                  }}
                >
                  شروع اللہ کا نام لے کر جو بڑا مہربان نہایت رحم والا ہے
                </p>
              )}
            </div>

            {/* Thin divider */}
            <div
              className="my-2 h-px w-full"
              style={{ backgroundColor: 'var(--dt-border)' }}
              aria-hidden="true"
            />

            {/* Preview Ayah 2 */}
            <div>
              <p
                dir="rtl"
                className={settings.boldArabic ? 'font-bold' : 'font-normal'}
                style={{
                  fontFamily: activeFont.fontFamily,
                  fontSize: previewArabicFontSize,
                  lineHeight: settings.lineSpacing,
                  color: 'var(--dt-text-strong)',
                }}
              >
                اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَ
                <AyahCircleBadge
                  digit="٢"
                  borderColor="var(--dt-accent)"
                  textColor="var(--dt-text-strong)"
                />
              </p>

              {showTranslitInPreview && (
                <p
                  className="mt-0.5 text-[14.5px] font-bold leading-snug"
                  style={{ color: 'var(--dt-accent-bright)' }}
                >
                  Alhamdu lillaahi Rabbil aalameen
                </p>
              )}

              {showUrduInPreview && (
                <p
                  dir="rtl"
                  className="mt-1"
                  style={{
                    fontFamily: URDU_JAMEEL_FONT_FAMILY,
                    fontSize: previewUrduFontSize,
                    lineHeight: Math.max(1.75, settings.lineSpacing * 0.92),
                    color: 'var(--dt-text)',
                  }}
                >
                  سب تعریفیں اللہ ہی کے لئے ہیں جو تمام جہانوں کا پالنے والا ہے
                </p>
              )}
            </div>
          </section>

          {/* Small green dot + Live Preview label */}
          <div className="flex items-center gap-1.5 pl-0.5">
            <span className="h-[6px] w-[6px] rounded-full bg-[var(--dt-accent)]" aria-hidden="true" />
            <span className="text-[11px] font-medium text-[var(--dt-text-muted)]">Live Preview</span>
          </div>

          {/* 6 Style Buttons: 2 per row in exact requested order */}
          <div className="grid grid-cols-2 gap-2">
            {QURAN_FONT_STYLES.map((styleOpt) => {
              const isSelected = settings.fontStyle === styleOpt.id;
              return (
                <button
                  key={styleOpt.id}
                  type="button"
                  onClick={() => update({ fontStyle: styleOpt.id })}
                  aria-pressed={isSelected}
                  className={`relative flex min-h-[54px] flex-col items-center justify-center rounded-[12px] border px-2 py-1.5 text-center transition-all cursor-pointer ${
                    isSelected
                      ? 'border-[1.6px] border-[var(--dt-accent-bright)] bg-[var(--dt-accent-soft)] shadow-[0_1px_8px_var(--dt-glow)]'
                      : 'border-[var(--dt-border)] bg-[var(--dt-card)] hover:bg-[var(--dt-card-elevated)]'
                  }`}
                >
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute right-1.5 top-1.5 flex h-[17px] w-[17px] items-center justify-center rounded-full bg-[var(--dt-accent)] text-[var(--dt-text-on-accent)]"
                    >
                      <Check className="h-2.5 w-2.5 stroke-[3.2]" />
                    </span>
                  )}
                  <span
                    dir="rtl"
                    className="block text-[18px] leading-[1.35] text-[var(--dt-text-strong)]"
                    style={{ fontFamily: styleOpt.fontFamily }}
                  >
                    {styleOpt.labelNative}
                  </span>
                  <span className="mt-0.5 text-[10.5px] font-semibold leading-none text-[var(--dt-text-muted)]">
                    {styleOpt.labelEn}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 3 Sliders */}
          <div className="space-y-2 px-0.5 pt-1">
            <SettingsSliderRow
              label="Arabic Text Size"
              value={settings.arabicSize}
              min={0.75}
              max={1.65}
              step={0.05}
              onChange={(arabicSize) => update({ arabicSize })}
            />
            <SettingsSliderRow
              label="Urdu Size"
              value={settings.urduSize}
              min={0.75}
              max={1.6}
              step={0.05}
              onChange={(urduSize) => update({ urduSize })}
            />
            <SettingsSliderRow
              label="Line Spacing"
              value={settings.lineSpacing}
              min={1.5}
              max={2.6}
              step={0.05}
              onChange={(lineSpacing) => update({ lineSpacing })}
            />
          </div>

          {/* Rounded Toggle Box */}
          <div className="divide-y divide-[var(--dt-border)] rounded-[14px] border border-[var(--dt-border)] bg-[var(--dt-card)] px-3.5 shadow-[0_1px_6px_rgba(0,0,0,0.16)]">
            <div className="flex h-[42px] items-center justify-between">
              <span className="text-[13px] font-medium text-[var(--dt-text-strong)]">Bold</span>
              <ToggleSwitch
                checked={settings.boldArabic}
                onToggle={() => update({ boldArabic: !settings.boldArabic })}
                label="Bold Arabic text"
              />
            </div>
            <div className="flex h-[42px] items-center justify-between">
              <span className="text-[13px] font-medium text-[var(--dt-text-strong)]">Urdu Translation</span>
              <ToggleSwitch
                checked={settings.showUrdu}
                onToggle={() => update({ showUrdu: !settings.showUrdu })}
                label="Show Urdu Translation"
              />
            </div>
            <div className="flex h-[42px] items-center justify-between">
              <span className="text-[13px] font-medium text-[var(--dt-text-strong)]">Transliteration</span>
              <ToggleSwitch
                checked={settings.showTransliteration}
                onToggle={() =>
                  update({ showTransliteration: !settings.showTransliteration })
                }
                label="Show Transliteration"
              />
            </div>
          </div>

          {/* Theme Rounded Box */}
          <div className="rounded-[14px] border border-[var(--dt-border)] bg-[var(--dt-card)] px-3.5 py-2.5 shadow-[0_1px_6px_rgba(0,0,0,0.16)]">
            <h3 className="mb-2 text-[13px] font-bold text-[var(--dt-text-strong)]">Theme</h3>
            <div className="grid grid-cols-5 gap-1.5 text-center">
              {QURAN_THEMES.map((t) => {
                const isSelected = settings.theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => update({ theme: t.id })}
                    aria-pressed={isSelected}
                    className="flex flex-col items-center gap-1 cursor-pointer"
                  >
                    <span className="relative inline-flex items-center justify-center">
                      <span
                        className={`flex h-[42px] w-[42px] items-center justify-center rounded-full p-[2.5px] transition-all ${
                          isSelected ? 'border-[2px] border-[var(--dt-accent-bright)]' : 'border border-transparent'
                        }`}
                      >
                        <span
                          className="h-full w-full rounded-full border"
                          style={{
                            backgroundColor: t.swatch,
                            borderColor: t.swatchBorder,
                          }}
                        />
                      </span>
                      {isSelected && (
                        <span
                          aria-hidden="true"
                          className="absolute -right-0.5 -top-0.5 flex h-[15px] w-[15px] items-center justify-center rounded-full border border-[var(--dt-card)] bg-[var(--dt-accent)] text-[var(--dt-text-on-accent)]"
                        >
                          <Check className="h-2.5 w-2.5 stroke-[3.5]" />
                        </span>
                      )}
                    </span>
                    <span className="whitespace-nowrap text-[10px] font-medium text-[var(--dt-text-muted)]">
                      {t.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reading Mode Rounded Box */}
          <div className="rounded-[14px] border border-[var(--dt-border)] bg-[var(--dt-card)] px-3.5 py-2.5 shadow-[0_1px_6px_rgba(0,0,0,0.16)]">
            <h3 className="mb-2 text-[13px] font-bold text-[var(--dt-text-strong)]">Reading Mode</h3>
            <div className="grid grid-cols-3 gap-2">
              {READING_MODE_OPTIONS.map((mode) => {
                const isSelected = settings.readingMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => update({ readingMode: mode.id })}
                    aria-pressed={isSelected}
                    className={`flex h-[34px] items-center justify-center gap-1 rounded-[10px] border px-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[var(--dt-accent-bright)] bg-[var(--dt-accent)] text-[var(--dt-text-on-accent)] shadow-xs'
                        : 'border-[var(--dt-border)] bg-[var(--dt-card-alt)] text-[var(--dt-text)] hover:bg-[var(--dt-card-elevated)]'
                    }`}
                  >
                    {isSelected && <Check className="h-3.5 w-3.5 stroke-[2.8]" aria-hidden="true" />}
                    <span>{mode.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reset Style Button */}
          <button
            type="button"
            onClick={() => onChange({ ...DEFAULT_QURAN_READING_SETTINGS })}
            className="flex h-[38px] w-full items-center justify-center gap-1.5 rounded-[11px] border border-red-400/55 bg-[var(--dt-card)] text-[12.5px] font-semibold text-red-300 shadow-[0_1px_4px_rgba(0,0,0,0.12)] transition-colors hover:bg-red-950/30 active:scale-[0.99] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 stroke-[2.2]" aria-hidden="true" />
            <span>Reset Style</span>
          </button>
        </div>
      </div>

      {/* Fixed Bottom Bar: 4 themed circle buttons */}
      <nav
        aria-label="Surah reader actions"
        className="dt-nav-bar fixed inset-x-0 bottom-0 z-[52] border-t pb-safe shadow-[0_-4px_18px_rgba(0,0,0,0.28)]"
      >
        <div className="mx-auto grid max-w-md grid-cols-4 items-center px-3 py-2">
          <button
            type="button"
            onClick={onGoQuran}
            className="flex flex-col items-center gap-1 cursor-pointer"
          >
            <span className="flex h-[46px] w-[46px] items-center justify-center rounded-full bg-[var(--dt-card-elevated)] border border-[var(--dt-border)] text-[var(--dt-accent-bright)] shadow-sm transition-transform active:scale-95">
              <BookOpen className="h-[22px] w-[22px] stroke-[2]" aria-hidden="true" />
            </span>
            <span className="text-[11px] font-medium text-[var(--dt-text-muted)]">Quran</span>
          </button>

          <button
            type="button"
            onClick={onShare}
            className="flex flex-col items-center gap-1 cursor-pointer"
          >
            <span className="flex h-[46px] w-[46px] items-center justify-center rounded-full bg-[var(--dt-card-elevated)] border border-[var(--dt-border)] text-[var(--dt-accent-bright)] shadow-sm transition-transform active:scale-95">
              <Share2 className="h-[22px] w-[22px] stroke-[2]" aria-hidden="true" />
            </span>
            <span className="text-[11px] font-medium text-[var(--dt-text-muted)]">Share</span>
          </button>

          <button
            type="button"
            onClick={onBack}
            aria-current="page"
            className="flex flex-col items-center gap-1 cursor-pointer"
          >
            <span className="flex h-[46px] w-[46px] items-center justify-center rounded-full bg-[var(--dt-accent)] text-[var(--dt-text-on-accent)] shadow-sm ring-[2px] ring-[var(--dt-accent-bright)] transition-transform active:scale-95">
              <Settings className="h-[22px] w-[22px] stroke-[2]" aria-hidden="true" />
            </span>
            <span className="text-[11px] font-bold text-[var(--dt-accent-bright)]">Settings</span>
          </button>

          <button
            type="button"
            onClick={onOpenListen}
            className="flex flex-col items-center gap-1 cursor-pointer"
          >
            <span className="flex h-[46px] w-[46px] items-center justify-center rounded-full bg-[var(--dt-card-elevated)] border border-[var(--dt-border)] text-[var(--dt-accent-bright)] shadow-sm transition-transform active:scale-95">
              <Volume2 className="h-[22px] w-[22px] stroke-[2]" aria-hidden="true" />
            </span>
            <span className="text-[11px] font-medium text-[var(--dt-text-muted)]">Listen</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
