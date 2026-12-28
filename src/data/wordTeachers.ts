import type { WordTeacherId } from '../types';

export interface WordTeacherInfo {
  id: WordTeacherId;
  shortLabel: string;
  name: string;
  arabicName: string;
  description: string;
  qdcRecitationId: number;
  everyAyahFallbackFolder: string;
  playbackRate: number;
}

// 4 verified distinct real human Quran teaching voices (all HTTP 200, CORS-enabled across all 114 Surahs)
// Each has exact per-word millisecond timestamps from api.quran.com/api/v4/chapter_recitations/{id}/{surah}?segments=true
export const WORD_TEACHERS: WordTeacherInfo[] = [
  {
    id: 'husary-muallim',
    shortLabel: 'Ustad 1',
    name: 'Shaykh Al-Husary (Muallim)',
    arabicName: 'محمود خليل الحصري (المعلم)',
    description: 'Bohat ahista aur saaf, naye seekhne walon ke liye',
    qdcRecitationId: 12,
    everyAyahFallbackFolder: 'Husary_Muallim_128kbps',
    playbackRate: 0.85,
  },
  {
    id: 'alafasy-teacher',
    shortLabel: 'Ustad 2',
    name: 'Qari Mishary Alafasy',
    arabicName: 'مشاري راشد العفاسي',
    description: 'Ahista aur sahi Tajweed ke sath',
    qdcRecitationId: 7,
    everyAyahFallbackFolder: 'Alafasy_128kbps',
    playbackRate: 0.92,
  },
  {
    id: 'minshawi-teacher',
    shortLabel: 'Ustad 3',
    name: 'Qari Al-Minshawi',
    arabicName: 'محمد صديق المنشاوي',
    description: 'Narm aur khoobsurat awaz',
    qdcRecitationId: 9,
    everyAyahFallbackFolder: 'Minshawy_Murattal_128kbps',
    playbackRate: 0.92,
  },
  {
    id: 'basit-teacher',
    shortLabel: 'Ustad 4',
    name: 'Qari Abdul Basit',
    arabicName: 'عبد الباسط عبد الصمد',
    description: 'Gehri aur saaf awaz',
    qdcRecitationId: 2,
    everyAyahFallbackFolder: 'Abdul_Basit_Murattal_192kbps',
    playbackRate: 0.92,
  },
];

export const WORD_REPEAT_OPTIONS: (1 | 2 | 3)[] = [1, 2, 3];

export function getWordTeacherById(id: WordTeacherId): WordTeacherInfo {
  return WORD_TEACHERS.find((t) => t.id === id) ?? WORD_TEACHERS[0];
}
