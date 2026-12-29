export type DesignPaletteId =
  | 'maroon-makhmal'
  | 'hara-shahi'
  | 'kala-sunehra'
  | 'suraj-doobna'
  | 'neeli-tiles';

export type DesignCardId =
  | 'hara-shahi'
  | 'maroon-makhmal'
  | 'kala-sunehra'
  | 'suraj-doobna'
  | 'neeli-tiles'
  | 'maroon-makhmal-bismillah';

export interface DesignThemeCard {
  id: DesignCardId;
  paletteId: DesignPaletteId;
  name: string;
  previewVariant: 'home' | 'mosque';
  metaColor: string;
  preview: {
    bgTop: string;
    bgMid: string;
    bgBottom: string;
    border: string;
    patternColor: string;
    frameGlow: string;
    headerText: string;
    bismillahBg: string;
    bismillahText: string;
    bismillahBorder: string;
    prayerFrom: string;
    prayerTo: string;
    prayerText: string;
    prayerSubText: string;
    prayerBorder: string;
    tileBg: string;
    tileBorder: string;
    tileIcon: string;
    tileText: string;
  };
}

export const KEY_DESIGN_THEME = 'aqk_design_theme_v1';
export const DEFAULT_DESIGN_CARD_ID: DesignCardId = 'maroon-makhmal';

export const DESIGN_THEME_CARDS: DesignThemeCard[] = [
  {
    id: 'hara-shahi',
    paletteId: 'hara-shahi',
    name: 'Hara Shahi',
    previewVariant: 'home',
    metaColor: '#052b1e',
    preview: {
      bgTop: '#063d2b',
      bgMid: '#052d20',
      bgBottom: '#031d14',
      border: '#5e9b78',
      patternColor: '#d8b658',
      frameGlow: 'rgba(216,182,88,0.22)',
      headerText: '#f4df9b',
      bismillahBg: '#042419',
      bismillahText: '#f8e6aa',
      bismillahBorder: '#d9b54f',
      prayerFrom: '#fdf3cf',
      prayerTo: '#edd189',
      prayerText: '#143326',
      prayerSubText: '#495a3d',
      prayerBorder: '#d6b24c',
      tileBg: 'rgba(9,66,46,0.88)',
      tileBorder: 'rgba(216,182,88,0.48)',
      tileIcon: '#f2d374',
      tileText: '#f7efd7',
    },
  },
  {
    id: 'maroon-makhmal',
    paletteId: 'maroon-makhmal',
    name: 'Maroon Makhmal',
    previewVariant: 'mosque',
    metaColor: '#3a060e',
    preview: {
      bgTop: '#4a0712',
      bgMid: '#640b18',
      bgBottom: '#2d040a',
      border: '#e5b84b',
      patternColor: '#f2c962',
      frameGlow: 'rgba(240,180,70,0.42)',
      headerText: '#fae6b0',
      bismillahBg: '#3c060e',
      bismillahText: '#fae6b0',
      bismillahBorder: '#e2b54c',
      prayerFrom: '#7f1623',
      prayerTo: '#4f0912',
      prayerText: '#fff2d2',
      prayerSubText: '#f0cfa0',
      prayerBorder: '#d9aa43',
      tileBg: 'rgba(84,12,21,0.9)',
      tileBorder: 'rgba(229,184,75,0.48)',
      tileIcon: '#f6d474',
      tileText: '#fff0d6',
    },
  },
  {
    id: 'kala-sunehra',
    paletteId: 'kala-sunehra',
    name: 'Kala Sunehra',
    previewVariant: 'home',
    metaColor: '#090909',
    preview: {
      bgTop: '#16140f',
      bgMid: '#0d0c09',
      bgBottom: '#060605',
      border: '#9d7d34',
      patternColor: '#e5c158',
      frameGlow: 'rgba(229,193,88,0.18)',
      headerText: '#f5dc88',
      bismillahBg: '#0b0a08',
      bismillahText: '#f7e194',
      bismillahBorder: '#d4af37',
      prayerFrom: '#242016',
      prayerTo: '#15120c',
      prayerText: '#fff4d4',
      prayerSubText: '#d6c18a',
      prayerBorder: '#c9a13b',
      tileBg: 'rgba(20,18,14,0.92)',
      tileBorder: 'rgba(212,175,55,0.46)',
      tileIcon: '#f0cc64',
      tileText: '#f5ecd4',
    },
  },
  {
    id: 'suraj-doobna',
    paletteId: 'suraj-doobna',
    name: 'Suraj Doobna',
    previewVariant: 'home',
    metaColor: '#281038',
    preview: {
      bgTop: '#321445',
      bgMid: '#5a214a',
      bgBottom: '#d96e25',
      border: '#e59d5c',
      patternColor: '#ffd28c',
      frameGlow: 'rgba(244,148,68,0.34)',
      headerText: '#ffe2ad',
      bismillahBg: 'rgba(46,18,58,0.8)',
      bismillahText: '#ffebbf',
      bismillahBorder: '#f0b66d',
      prayerFrom: '#ffd39b',
      prayerTo: '#ee9a53',
      prayerText: '#3b1526',
      prayerSubText: '#5e2835',
      prayerBorder: '#f5bf75',
      tileBg: 'rgba(72,26,56,0.78)',
      tileBorder: 'rgba(252,191,121,0.52)',
      tileIcon: '#ffd58f',
      tileText: '#fff3df',
    },
  },
  {
    id: 'neeli-tiles',
    paletteId: 'neeli-tiles',
    name: 'Neeli Tiles',
    previewVariant: 'home',
    metaColor: '#061c3d',
    preview: {
      bgTop: '#082756',
      bgMid: '#072048',
      bgBottom: '#04142e',
      border: '#4998c9',
      patternColor: '#4fd1c5',
      frameGlow: 'rgba(79,209,197,0.26)',
      headerText: '#b5f5ef',
      bismillahBg: '#061d40',
      bismillahText: '#e6fcf9',
      bismillahBorder: '#5fd4c9',
      prayerFrom: '#d2f6f4',
      prayerTo: '#47b4c9',
      prayerText: '#072448',
      prayerSubText: '#0d4166',
      prayerBorder: '#7ee6dc',
      tileBg: 'rgba(11,44,88,0.88)',
      tileBorder: 'rgba(79,209,197,0.48)',
      tileIcon: '#7ee6dc',
      tileText: '#ebf7ff',
    },
  },
  {
    id: 'maroon-makhmal-bismillah',
    paletteId: 'maroon-makhmal',
    name: 'Maroon Makhmal',
    previewVariant: 'home',
    metaColor: '#3a060e',
    preview: {
      bgTop: '#560a15',
      bgMid: '#3d060e',
      bgBottom: '#260309',
      border: '#a64d56',
      patternColor: '#e5be62',
      frameGlow: 'rgba(229,190,98,0.24)',
      headerText: '#f6dfa4',
      bismillahBg: '#37050c',
      bismillahText: '#fae6ad',
      bismillahBorder: '#d9b14b',
      prayerFrom: '#7b1420',
      prayerTo: '#4d0a12',
      prayerText: '#fff3dc',
      prayerSubText: '#f0cfa0',
      prayerBorder: '#d8ab44',
      tileBg: 'rgba(82,12,21,0.88)',
      tileBorder: 'rgba(224,182,84,0.46)',
      tileIcon: '#f2cf6c',
      tileText: '#fff0d8',
    },
  },
];

export function getDesignCardById(id: string | null | undefined): DesignThemeCard {
  return (
    DESIGN_THEME_CARDS.find((c) => c.id === id) ??
    DESIGN_THEME_CARDS.find((c) => c.id === DEFAULT_DESIGN_CARD_ID)!
  );
}

export function loadSavedDesignCardId(): DesignCardId {
  try {
    const raw = localStorage.getItem(KEY_DESIGN_THEME);
    if (!raw) return DEFAULT_DESIGN_CARD_ID;
    const cleaned = raw.startsWith('"') ? (JSON.parse(raw) as string) : raw;
    if (DESIGN_THEME_CARDS.some((c) => c.id === cleaned)) {
      return cleaned as DesignCardId;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_DESIGN_CARD_ID;
}

export function saveDesignCardId(cardId: DesignCardId): void {
  try {
    localStorage.setItem(KEY_DESIGN_THEME, cardId);
  } catch {
    // ignore storage errors
  }
}

export function applyDesignTheme(cardId: DesignCardId): DesignThemeCard {
  const card = getDesignCardById(cardId);
  if (typeof document !== 'undefined') {
    const root = document.documentElement;
    root.setAttribute('data-design-theme', card.paletteId);
    root.setAttribute('data-design-card', card.id);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', card.metaColor);
    }
  }
  return card;
}
