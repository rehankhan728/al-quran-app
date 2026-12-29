export type QuranFontStyleId =
  | 'uthmani-madani'
  | 'indopak'
  | 'naskh'
  | 'nastaleeq'
  | 'scheherazade'
  | 'amiri-quran';

export type QuranThemeId = 'cream' | 'white' | 'dark-green' | 'black' | 'sepia';

export type QuranReadingMode = 'ayah' | 'mushaf' | 'arabic-only';

export interface QuranReadingSettings {
  fontStyle: QuranFontStyleId;
  arabicSize: number; // multiplier 0.75 - 1.65
  urduSize: number; // multiplier 0.75 - 1.6
  lineSpacing: number; // CSS line-height multiplier 1.5 - 2.6
  boldArabic: boolean;
  showUrdu: boolean;
  showTransliteration: boolean;
  theme: QuranThemeId;
  readingMode: QuranReadingMode;
}

export const STORAGE_KEY_QURAN_READING = 'aqk_quran_reading_settings_v1';

export const DEFAULT_QURAN_READING_SETTINGS: QuranReadingSettings = {
  fontStyle: 'indopak',
  arabicSize: 1.2,
  urduSize: 1.15,
  lineSpacing: 2.25,
  boldArabic: false,
  showUrdu: true,
  showTransliteration: true,
  theme: 'cream',
  readingMode: 'ayah',
};

export interface QuranFontStyleOption {
  id: QuranFontStyleId;
  labelNative: string;
  labelEn: string;
  fontFamily: string;
  /** Subtle per-font optical scale adjustment so all 6 look balanced in cards */
  opticalScale: number;
}

export const QURAN_FONT_STYLES: QuranFontStyleOption[] = [
  {
    id: 'uthmani-madani',
    labelNative: 'عثماني مدني',
    labelEn: 'Uthmani Madani',
    fontFamily: '"UthmanicHafs", "Amiri Quran", serif',
    opticalScale: 1.0,
  },
  {
    id: 'indopak',
    labelNative: 'انڈو پاک',
    labelEn: 'IndoPak',
    fontFamily: '"IndoPakNastaleeq", "JameelNoori", "NotoNastaliqLocal", serif',
    opticalScale: 1.02,
  },
  {
    id: 'naskh',
    labelNative: 'نسخ',
    labelEn: 'Naskh',
    fontFamily: '"NotoNaskhLocal", "ScheherazadeLocal", serif',
    opticalScale: 0.94,
  },
  {
    id: 'nastaleeq',
    labelNative: 'نستعلیق',
    labelEn: 'Nastaleeq',
    fontFamily: '"NotoNastaliqLocal", "JameelNoori", serif',
    opticalScale: 0.9,
  },
  {
    id: 'scheherazade',
    labelNative: 'شہر زاد',
    labelEn: 'Scheherazade',
    fontFamily: '"ScheherazadeLocal", "Amiri Quran", serif',
    opticalScale: 1.04,
  },
  {
    id: 'amiri-quran',
    labelNative: 'اميري قرآن',
    labelEn: 'Amiri Quran',
    fontFamily: '"AmiriQuranLocal", "Amiri", serif',
    opticalScale: 0.96,
  },
];

export const URDU_JAMEEL_FONT_FAMILY = '"JameelNoori", "NotoNastaliqLocal", serif';

export function getQuranFontStyle(id: QuranFontStyleId): QuranFontStyleOption {
  return QURAN_FONT_STYLES.find((f) => f.id === id) ?? QURAN_FONT_STYLES[1];
}

export interface QuranThemeOption {
  id: QuranThemeId;
  label: string;
  swatch: string;
  swatchBorder: string;
  pageBg: string;
  cardBg: string;
  cardBorder: string;
  headerBg: string;
  headerBorder: string;
  primaryText: string;
  secondaryText: string;
  urduText: string;
  divider: string;
  mushafBorder: string;
  isDark: boolean;
}

export const QURAN_THEMES: QuranThemeOption[] = [
  {
    id: 'cream',
    label: 'Cream',
    swatch: '#F8F4E6',
    swatchBorder: '#DDD5BE',
    pageBg: '#FFF8E7',
    cardBg: '#FFFFFF',
    cardBorder: 'rgba(0,0,0,0.05)',
    headerBg: 'rgba(255,248,231,0.96)',
    headerBorder: 'rgba(0,0,0,0.06)',
    primaryText: '#111111',
    secondaryText: '#7A756C',
    urduText: '#1A1A1A',
    divider: 'rgba(0,0,0,0.07)',
    mushafBorder: '#181818',
    isDark: false,
  },
  {
    id: 'white',
    label: 'White',
    swatch: '#FFFFFF',
    swatchBorder: '#D8DCD9',
    pageBg: '#FFFFFF',
    cardBg: '#FFFFFF',
    cardBorder: 'rgba(0,0,0,0.08)',
    headerBg: 'rgba(255,255,255,0.96)',
    headerBorder: 'rgba(0,0,0,0.07)',
    primaryText: '#111111',
    secondaryText: '#666A68',
    urduText: '#1C1C1C',
    divider: 'rgba(0,0,0,0.08)',
    mushafBorder: '#202020',
    isDark: false,
  },
  {
    id: 'dark-green',
    label: 'Dark Green',
    swatch: '#064E31',
    swatchBorder: '#064E31',
    pageBg: '#042F1F',
    cardBg: '#08422C',
    cardBorder: 'rgba(212,175,55,0.28)',
    headerBg: 'rgba(4,47,31,0.96)',
    headerBorder: 'rgba(212,175,55,0.22)',
    primaryText: '#F8F3E3',
    secondaryText: '#B7CFC3',
    urduText: '#F2E5BC',
    divider: 'rgba(255,255,255,0.12)',
    mushafBorder: '#D4AF37',
    isDark: true,
  },
  {
    id: 'black',
    label: 'Black',
    swatch: '#080808',
    swatchBorder: '#080808',
    pageBg: '#070707',
    cardBg: '#141414',
    cardBorder: 'rgba(255,255,255,0.10)',
    headerBg: 'rgba(7,7,7,0.96)',
    headerBorder: 'rgba(255,255,255,0.10)',
    primaryText: '#F5F5F5',
    secondaryText: '#A8A8A8',
    urduText: '#E2E2E2',
    divider: 'rgba(255,255,255,0.12)',
    mushafBorder: '#D4D4D4',
    isDark: true,
  },
  {
    id: 'sepia',
    label: 'Sepia',
    swatch: '#9D6234',
    swatchBorder: '#9D6234',
    pageBg: '#EFE0C4',
    cardBg: '#F9F0DF',
    cardBorder: 'rgba(110,67,30,0.18)',
    headerBg: 'rgba(239,224,196,0.96)',
    headerBorder: 'rgba(110,67,30,0.15)',
    primaryText: '#2F1D10',
    secondaryText: '#6E4F35',
    urduText: '#3B2515',
    divider: 'rgba(110,67,30,0.15)',
    mushafBorder: '#5B391E',
    isDark: false,
  },
];

export function getQuranTheme(id: QuranThemeId): QuranThemeOption {
  return QURAN_THEMES.find((t) => t.id === id) ?? QURAN_THEMES[0];
}

export function loadQuranReadingSettings(): QuranReadingSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_QURAN_READING);
    if (!raw) return DEFAULT_QURAN_READING_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<QuranReadingSettings>;

    const fontStyle = QURAN_FONT_STYLES.some((f) => f.id === parsed.fontStyle)
      ? (parsed.fontStyle as QuranFontStyleId)
      : DEFAULT_QURAN_READING_SETTINGS.fontStyle;
    const theme = QURAN_THEMES.some((t) => t.id === parsed.theme)
      ? (parsed.theme as QuranThemeId)
      : DEFAULT_QURAN_READING_SETTINGS.theme;
    const readingMode: QuranReadingMode =
      parsed.readingMode === 'mushaf' || parsed.readingMode === 'arabic-only' || parsed.readingMode === 'ayah'
        ? parsed.readingMode
        : DEFAULT_QURAN_READING_SETTINGS.readingMode;

    const arabicSize =
      typeof parsed.arabicSize === 'number' && parsed.arabicSize >= 0.75 && parsed.arabicSize <= 1.65
        ? parsed.arabicSize
        : DEFAULT_QURAN_READING_SETTINGS.arabicSize;
    const urduSize =
      typeof parsed.urduSize === 'number' && parsed.urduSize >= 0.75 && parsed.urduSize <= 1.6
        ? parsed.urduSize
        : DEFAULT_QURAN_READING_SETTINGS.urduSize;
    const lineSpacing =
      typeof parsed.lineSpacing === 'number' && parsed.lineSpacing >= 1.5 && parsed.lineSpacing <= 2.6
        ? parsed.lineSpacing
        : DEFAULT_QURAN_READING_SETTINGS.lineSpacing;

    return {
      fontStyle,
      arabicSize,
      urduSize,
      lineSpacing,
      boldArabic: typeof parsed.boldArabic === 'boolean' ? parsed.boldArabic : DEFAULT_QURAN_READING_SETTINGS.boldArabic,
      showUrdu: typeof parsed.showUrdu === 'boolean' ? parsed.showUrdu : DEFAULT_QURAN_READING_SETTINGS.showUrdu,
      showTransliteration:
        typeof parsed.showTransliteration === 'boolean'
          ? parsed.showTransliteration
          : DEFAULT_QURAN_READING_SETTINGS.showTransliteration,
      theme,
      readingMode,
    };
  } catch {
    return DEFAULT_QURAN_READING_SETTINGS;
  }
}

export function saveQuranReadingSettings(settings: QuranReadingSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY_QURAN_READING, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}
