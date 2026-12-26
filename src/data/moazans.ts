import type { AzanTradition, MoazanId } from '../types';

export interface MoazanOption {
  id: MoazanId;
  name: string;
  subtitle: string;
  tradition: AzanTradition;
  audioPath: string;
  assetFileName: string;
}

export const MOAZANS_LIST: MoazanOption[] = [
  // 3 Ahl-e-Tashayyu Moazan (bundled offline in public/audio/)
  {
    id: 'shia-moazenzadeh',
    name: 'Rahim Moazenzadeh Ardebili',
    subtitle: 'Ahl-e-Tashayyu · Classic Iran Azan',
    tradition: 'shia',
    audioPath: '/audio/azan-shia.mp3',
    assetFileName: 'azan-shia.mp3',
  },
  {
    id: 'shia-mansouri',
    name: 'Karim Mansouri',
    subtitle: 'Ahl-e-Tashayyu · Melodious Azan',
    tradition: 'shia',
    audioPath: '/audio/azan-shia-mansouri.mp3',
    assetFileName: 'azan-shia-mansouri.mp3',
  },
  {
    id: 'shia-halawaji',
    name: 'Hussain Halawaji',
    subtitle: 'Ahl-e-Tashayyu · Najaf / Karbala Style',
    tradition: 'shia',
    audioPath: '/audio/azan-shia-halawaji.mp3',
    assetFileName: 'azan-shia-halawaji.mp3',
  },

  // 3 Ahl-e-Sunnat Moazan (bundled offline in public/audio/)
  {
    id: 'sunni-qatami',
    name: 'Sheikh Nasser Al-Qatami',
    subtitle: 'Ahl-e-Sunnat · Riyadh Style',
    tradition: 'sunni',
    audioPath: '/audio/azan-sunni.mp3',
    assetFileName: 'azan-sunni.mp3',
  },
  {
    id: 'sunni-alafasy',
    name: 'Sheikh Mishary Rashid Alafasy',
    subtitle: 'Ahl-e-Sunnat · Fajr Azan (Kuwait)',
    tradition: 'sunni',
    audioPath: '/audio/azan-sunni-fajr.mp3',
    assetFileName: 'azan-sunni-fajr.mp3',
  },
  {
    id: 'sunni-makkah',
    name: 'Masjid al-Haram (Makkah)',
    subtitle: 'Ahl-e-Sunnat · Haram Sharif Azan',
    tradition: 'sunni',
    audioPath: '/audio/azan-sunni-makkah.mp3',
    assetFileName: 'azan-sunni-makkah.mp3',
  },
];

export function getMoazanById(id: MoazanId): MoazanOption {
  return MOAZANS_LIST.find((m) => m.id === id) ?? MOAZANS_LIST[3];
}

export function getDefaultMoazanForTradition(tradition: AzanTradition): MoazanId {
  return tradition === 'shia' ? 'shia-moazenzadeh' : 'sunni-qatami';
}
