import type { QariId } from '../types';

export interface QariInfo {
  id: QariId;
  name: string;
  arabicName: string;
  style: string;
  everyAyahFolder: string;
  sampleUrl: string;
}

// 7 verified CORS-enabled real human Qari recordings (everyayah.com HTTP 200 audio/mpeg)
export const QARIS_LIST: QariInfo[] = [
  {
    id: 'alafasy',
    name: 'Mishary Rashid Alafasy',
    arabicName: 'مشاري راشد العفاسي',
    style: 'Murattal',
    everyAyahFolder: 'Alafasy_128kbps',
    sampleUrl: 'https://everyayah.com/data/Alafasy_128kbps/001001.mp3',
  },
  {
    id: 'sudais',
    name: 'Abdul Rahman Al-Sudais',
    arabicName: 'عبد الرحمن السديس',
    style: 'Imam-e-Kaaba',
    everyAyahFolder: 'Abdurrahmaan_As-Sudais_192kbps',
    sampleUrl: 'https://everyayah.com/data/Abdurrahmaan_As-Sudais_192kbps/001001.mp3',
  },
  {
    id: 'muaiqly',
    name: 'Maher Al-Muaiqly',
    arabicName: 'ماهر المعيقلي',
    style: 'Masjid al-Haram',
    everyAyahFolder: 'MaherAlMuaiqly128kbps',
    sampleUrl: 'https://everyayah.com/data/MaherAlMuaiqly128kbps/001001.mp3',
  },
  {
    id: 'ghamdi',
    name: 'Saad Al-Ghamdi',
    arabicName: 'سعد الغامدي',
    style: 'Murattal',
    everyAyahFolder: 'Ghamadi_40kbps',
    sampleUrl: 'https://everyayah.com/data/Ghamadi_40kbps/001001.mp3',
  },
  {
    id: 'basit',
    name: 'Abdul Basit Abdul Samad',
    arabicName: 'عبد الباسط عبد الصمد',
    style: 'Murattal',
    everyAyahFolder: 'Abdul_Basit_Murattal_192kbps',
    sampleUrl: 'https://everyayah.com/data/Abdul_Basit_Murattal_192kbps/001001.mp3',
  },
  {
    id: 'ajmi',
    name: 'Ahmed bin Ali Al-Ajmi',
    arabicName: 'أحمد بن علي العجمي',
    style: 'Murattal',
    everyAyahFolder: 'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net',
    sampleUrl: 'https://everyayah.com/data/Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net/001001.mp3',
  },
  {
    id: 'dosari',
    name: 'Yasser Al-Dosari',
    arabicName: 'ياسر الدوسري',
    style: 'Masjid al-Haram',
    everyAyahFolder: 'Yasser_Ad-Dussary_128kbps',
    sampleUrl: 'https://everyayah.com/data/Yasser_Ad-Dussary_128kbps/001001.mp3',
  },
];

export function getQariById(id: QariId): QariInfo {
  return QARIS_LIST.find((q) => q.id === id) || QARIS_LIST[0];
}

export function getEveryAyahAudioUrl(
  qariId: QariId,
  surahNumber: number,
  ayahNumber: number
): string {
  const qari = getQariById(qariId);
  const s = String(surahNumber).padStart(3, '0');
  const a = String(ayahNumber).padStart(3, '0');
  return `https://everyayah.com/data/${qari.everyAyahFolder}/${s}${a}.mp3`;
}
