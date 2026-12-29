export interface ParaEntry {
  number: number;
  name: string;
  arabic: string;
  surahNumber: number;
  ayahNumber: number;
}

export interface ManzilEntry {
  number: number;
  title: string;
  range: string;
  surahNumber: number;
  ayahNumber: number;
}

export interface SajdaEntry {
  number: number;
  surahNumber: number;
  ayahNumber: number;
  surahName: string;
  arabic: string;
  type: 'Wajib' | 'Mustahab';
}

export const QURAN_PARAS: ParaEntry[] = [
  { number: 1, name: 'Alif Laam Meem', arabic: 'آلٓمّٓ', surahNumber: 1, ayahNumber: 1 },
  { number: 2, name: 'Sayaqool', arabic: 'سَيَقُولُ', surahNumber: 2, ayahNumber: 142 },
  { number: 3, name: 'Tilkar Rusul', arabic: 'تِلْكَ الرُّسُلُ', surahNumber: 2, ayahNumber: 253 },
  { number: 4, name: 'Lan Tanaaloo', arabic: 'لَنْ تَنَالُوا', surahNumber: 3, ayahNumber: 93 },
  { number: 5, name: 'Wal Muhsanat', arabic: 'وَالْمُحْصَنَاتُ', surahNumber: 4, ayahNumber: 24 },
  { number: 6, name: 'Laa Yuhibbullah', arabic: 'لَا يُحِبُّ اللَّهُ', surahNumber: 4, ayahNumber: 148 },
  { number: 7, name: "Wa Iza Sami'oo", arabic: 'وَإِذَا سَمِعُوا', surahNumber: 5, ayahNumber: 82 },
  { number: 8, name: 'Wa Lau Annana', arabic: 'وَلَوْ أَنَّنَا', surahNumber: 6, ayahNumber: 111 },
  { number: 9, name: "Qalal Mala'", arabic: 'قَالَ الْمَلَأُ', surahNumber: 7, ayahNumber: 88 },
  { number: 10, name: "Wa A'lamoo", arabic: 'وَاعْلَمُوا', surahNumber: 8, ayahNumber: 41 },
  { number: 11, name: "Ya'taziroon", arabic: 'يَعْتَذِرُونَ', surahNumber: 9, ayahNumber: 93 },
  { number: 12, name: 'Wa Maa Min Daabbah', arabic: 'وَمَا مِنْ دَابَّةٍ', surahNumber: 11, ayahNumber: 6 },
  { number: 13, name: "Wa Maa Ubarri'oo", arabic: 'وَمَا أُبَرِّئُ', surahNumber: 12, ayahNumber: 53 },
  { number: 14, name: 'Rubamaa', arabic: 'رُبَمَا', surahNumber: 15, ayahNumber: 1 },
  { number: 15, name: 'Subhaanal Lazee', arabic: 'سُبْحَانَ الَّذِي', surahNumber: 17, ayahNumber: 1 },
  { number: 16, name: 'Qaala Alam', arabic: 'قَالَ أَلَمْ', surahNumber: 18, ayahNumber: 75 },
  { number: 17, name: 'Iqtaraba', arabic: 'اقْتَرَبَ', surahNumber: 21, ayahNumber: 1 },
  { number: 18, name: 'Qad Aflaha', arabic: 'قَدْ أَفْلَحَ', surahNumber: 23, ayahNumber: 1 },
  { number: 19, name: 'Wa Qaalal Lazeena', arabic: 'وَقَالَ الَّذِينَ', surahNumber: 25, ayahNumber: 21 },
  { number: 20, name: 'Amman Khalaqa', arabic: 'أَمَّنْ خَلَقَ', surahNumber: 27, ayahNumber: 56 },
  { number: 21, name: 'Utlu Maa Oohiya', arabic: 'اتْلُ مَا أُوحِيَ', surahNumber: 29, ayahNumber: 46 },
  { number: 22, name: 'Wa Man Yaqnut', arabic: 'وَمَنْ يَقْنُتْ', surahNumber: 33, ayahNumber: 31 },
  { number: 23, name: 'Wa Maali', arabic: 'وَمَا لِيَ', surahNumber: 36, ayahNumber: 28 },
  { number: 24, name: 'Fa Man Azlamu', arabic: 'فَمَنْ أَظْلَمُ', surahNumber: 39, ayahNumber: 32 },
  { number: 25, name: 'Ilaihi Yuraddu', arabic: 'إِلَيْهِ يُرَدُّ', surahNumber: 41, ayahNumber: 47 },
  { number: 26, name: 'Ha Meem', arabic: 'حم', surahNumber: 46, ayahNumber: 1 },
  { number: 27, name: 'Qaala Famaa Khatbukum', arabic: 'قَالَ فَمَا خَطْبُكُمْ', surahNumber: 51, ayahNumber: 31 },
  { number: 28, name: "Qad Sami'allaahu", arabic: 'قَدْ سَمِعَ اللَّهُ', surahNumber: 58, ayahNumber: 1 },
  { number: 29, name: 'Tabaarakal Lazee', arabic: 'تَبَارَكَ الَّذِي', surahNumber: 67, ayahNumber: 1 },
  { number: 30, name: "'Amma", arabic: 'عَمَّ', surahNumber: 78, ayahNumber: 1 },
];

export const QURAN_MANZILS: ManzilEntry[] = [
  { number: 1, title: 'Manzil 1', range: 'Al-Fatiha to An-Nisa (1–4)', surahNumber: 1, ayahNumber: 1 },
  { number: 2, title: 'Manzil 2', range: "Al-Ma'idah to At-Tawbah (5–9)", surahNumber: 5, ayahNumber: 1 },
  { number: 3, title: 'Manzil 3', range: 'Yunus to An-Nahl (10–16)', surahNumber: 10, ayahNumber: 1 },
  { number: 4, title: 'Manzil 4', range: 'Al-Isra to Al-Furqan (17–25)', surahNumber: 17, ayahNumber: 1 },
  { number: 5, title: 'Manzil 5', range: "Ash-Shu'ara to Ya-Sin (26–36)", surahNumber: 26, ayahNumber: 1 },
  { number: 6, title: 'Manzil 6', range: 'As-Saffat to Al-Hujurat (37–49)', surahNumber: 37, ayahNumber: 1 },
  { number: 7, title: 'Manzil 7', range: 'Qaf to An-Nas (50–114)', surahNumber: 50, ayahNumber: 1 },
];

export const QURAN_SAJDAS: SajdaEntry[] = [
  { number: 1, surahNumber: 7, ayahNumber: 206, surahName: "Al-A'raf", arabic: 'الْأَعْرَاف', type: 'Mustahab' },
  { number: 2, surahNumber: 13, ayahNumber: 15, surahName: "Ar-Ra'd", arabic: 'الرَّعْد', type: 'Mustahab' },
  { number: 3, surahNumber: 16, ayahNumber: 50, surahName: 'An-Nahl', arabic: 'النَّحْل', type: 'Mustahab' },
  { number: 4, surahNumber: 17, ayahNumber: 109, surahName: 'Al-Isra', arabic: 'الْإِسْرَاء', type: 'Mustahab' },
  { number: 5, surahNumber: 19, ayahNumber: 58, surahName: 'Maryam', arabic: 'مَرْيَم', type: 'Mustahab' },
  { number: 6, surahNumber: 22, ayahNumber: 18, surahName: 'Al-Hajj', arabic: 'الْحَجّ', type: 'Mustahab' },
  { number: 7, surahNumber: 22, ayahNumber: 77, surahName: 'Al-Hajj', arabic: 'الْحَجّ', type: 'Mustahab' },
  { number: 8, surahNumber: 25, ayahNumber: 60, surahName: 'Al-Furqan', arabic: 'الْفُرْقَان', type: 'Mustahab' },
  { number: 9, surahNumber: 27, ayahNumber: 26, surahName: 'An-Naml', arabic: 'النَّمْل', type: 'Mustahab' },
  { number: 10, surahNumber: 32, ayahNumber: 15, surahName: 'As-Sajdah', arabic: 'السَّجْدَة', type: 'Wajib' },
  { number: 11, surahNumber: 38, ayahNumber: 24, surahName: 'Sad', arabic: 'ص', type: 'Mustahab' },
  { number: 12, surahNumber: 41, ayahNumber: 38, surahName: 'Fussilat', arabic: 'فُصِّلَت', type: 'Wajib' },
  { number: 13, surahNumber: 53, ayahNumber: 62, surahName: 'An-Najm', arabic: 'النَّجْم', type: 'Wajib' },
  { number: 14, surahNumber: 84, ayahNumber: 21, surahName: 'Al-Inshiqaq', arabic: 'الْإِنْشِقَاق', type: 'Mustahab' },
  { number: 15, surahNumber: 96, ayahNumber: 19, surahName: 'Al-Alaq', arabic: 'الْعَلَق', type: 'Wajib' },
];
