export type TabId = 'home' | 'quran' | 'duas' | 'tasbeeh' | 'prayer' | 'ramzan';

export type AzanTradition = 'sunni' | 'shia';

export type MoazanId =
  | 'sunni-qatami'
  | 'sunni-alafasy'
  | 'sunni-makkah'
  | 'shia-moazenzadeh'
  | 'shia-mansouri'
  | 'shia-halawaji';

export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export type ThemeMode = 'light' | 'dark';

export type QariId =
  | 'alafasy'
  | 'sudais'
  | 'muaiqly'
  | 'ghamdi'
  | 'basit'
  | 'ajmi'
  | 'dosari';

export type WordTeacherId =
  | 'husary-muallim'
  | 'alafasy-teacher'
  | 'minshawi-teacher'
  | 'basit-teacher';

export type WordRepeatCount = 1 | 2 | 3;

export type TarjumaMode = 'roman' | 'urdu' | 'english';

export type ReminderMinutes = 0 | 5 | 10 | 15;

export interface SurahMeta {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: string;
  numberOfAyahs: number;
  globalStart: number;
}

export interface Ayah {
  n: number;
  g: number;
  ar: string;
  tr: string;
  ur: string;
}

export interface SurahDetail extends SurahMeta {
  ayahs: Ayah[];
}

export interface SurahSegments {
  audioUrl: string;
  verses: Record<string, [number, number, [number, number, number][]]>;
}

export interface LastRead {
  surahNumber: number;
  surahName: string;
  surahArabicName: string;
  ayahNumber: number;
  updatedAt: number;
}

export interface DuaWord {
  ar: string;
  roman: string;
}

export type DuaSection =
  | 'Roz ki Duayein'
  | 'Ziyarat'
  | 'Namazein'
  | 'Jummay ki Duayein'
  | 'Ramzan'
  | 'Shab-e-Qadr'
  | 'Mushkil ke liye'
  | 'Dua-e-Kumayl'
  | 'Dua-e-Tawassul';

export interface DuaItem {
  id: string;
  title: string;
  titleUrdu: string;
  section: DuaSection;
  category: string;
  reference: string;
  arabic: string;
  roman: string;
  urdu: string;
  words: DuaWord[];
  audioUrl?: string; // Real human reciter MP3 URL
  reciter?: string;
  quranAyah?: { surah: number; ayah: number }; // Switches to selected Qari in Settings
  stepNumber?: number; // For step-by-step Shab-e-Qadr aamaal
  nightLabel?: string; // 19, 21, 23 Ramzan
}

export interface CityLocation {
  id: string;
  name: string;
  province?: string;
  parentRegion?: string;
  country: string;
  lat: number;
  lng: number;
  tzOffset?: number;
  defaultMethod?: 'Karachi' | 'MWL' | 'ISNA' | 'UmmAlQura' | 'Tehran';
}

export interface PrayerAlarmSettings {
  fajr: boolean;
  dhuhr: boolean;
  asr: boolean;
  maghrib: boolean;
  isha: boolean;
}

export type PrayerAlertMode = 'both' | 'notification' | 'azan';

export interface RamzanAlarmSettings {
  sehriEnabled: boolean;
  sehriCustomTime: string; // HH:mm 24-hour string; empty = auto city Sehri End (Fajr)
  iftariEnabled: boolean;
  iftariCustomTime: string; // HH:mm 24-hour string; empty = auto city Iftari (Maghrib)
}

export interface AzanLine {
  id: string;
  arabic: string;
  roman: string;
  urduMeaning: string;
  count: number;
}
