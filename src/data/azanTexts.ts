import type { AzanLine, AzanTradition, PrayerKey } from '../types';

export function getAzanLines(tradition: AzanTradition, prayer?: PrayerKey): AzanLine[] {
  if (tradition === 'shia') {
    // Ahl-e-Tashayyu Azan — exact required wording and counts.
    // Note: "As-salatu khayrun minan nawm" is NEVER included in Ahl-e-Tashayyu Azan, including Fajr.
    return [
      {
        id: 'shia-1',
        arabic: 'اللَّهُ أَكْبَرُ',
        roman: 'Allahu Akbar',
        urduMeaning: 'اللہ سب سے بڑا ہے',
        count: 4,
      },
      {
        id: 'shia-2',
        arabic: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ',
        roman: 'Ashhadu an laa ilaaha illallah',
        urduMeaning: 'میں گواہی دیتا ہوں کہ اللہ کے سوا کوئی معبود نہیں',
        count: 2,
      },
      {
        id: 'shia-3',
        arabic: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
        roman: 'Ashhadu anna Muhammadan Rasulullah',
        urduMeaning: 'میں گواہی دیتا ہوں کہ محمد (ص) اللہ کے رسول ہیں',
        count: 2,
      },
      {
        id: 'shia-4',
        arabic: 'أَشْهَدُ أَنَّ عَلِيًّا وَلِيُّ اللَّهِ',
        roman: 'Ashhadu anna Aliyyan Waliyyullah',
        urduMeaning: 'میں گواہی دیتا ہوں کہ علی (ع) اللہ کے ولی ہیں',
        count: 2,
      },
      {
        id: 'shia-5',
        arabic: 'حَيَّ عَلَى الصَّلَاةِ',
        roman: 'Hayya alas-salaah',
        urduMeaning: 'آؤ نماز کی طرف',
        count: 2,
      },
      {
        id: 'shia-6',
        arabic: 'حَيَّ عَلَى الْفَلَاحِ',
        roman: 'Hayya alal-falaah',
        urduMeaning: 'آؤ کامیابی کی طرف',
        count: 2,
      },
      {
        id: 'shia-7',
        arabic: 'حَيَّ عَلَى خَيْرِ الْعَمَلِ',
        roman: 'Hayya alaa khayril amal',
        urduMeaning: 'آؤ بہترین عمل کی طرف',
        count: 2,
      },
      {
        id: 'shia-8',
        arabic: 'اللَّهُ أَكْبَرُ',
        roman: 'Allahu Akbar',
        urduMeaning: 'اللہ سب سے بڑا ہے',
        count: 2,
      },
      {
        id: 'shia-9',
        arabic: 'لَا إِلَهَ إِلَّا اللَّهُ',
        roman: 'Laa ilaaha illallah',
        urduMeaning: 'اللہ کے سوا کوئی معبود نہیں',
        count: 2,
      },
    ];
  }

  // Sunni Azan (includes As-salatu khayrun minan nawm in Fajr)
  const lines: AzanLine[] = [
    {
      id: 'sunni-1',
      arabic: 'اللَّهُ أَكْبَرُ',
      roman: 'Allahu Akbar',
      urduMeaning: 'اللہ سب سے بڑا ہے',
      count: 4,
    },
    {
      id: 'sunni-2',
      arabic: 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ',
      roman: 'Ashhadu an laa ilaaha illallah',
      urduMeaning: 'میں گواہی دیتا ہوں کہ اللہ کے سوا کوئی معبود نہیں',
      count: 2,
    },
    {
      id: 'sunni-3',
      arabic: 'أَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ',
      roman: 'Ashhadu anna Muhammadan Rasulullah',
      urduMeaning: 'میں گواہی دیتا ہوں کہ محمد (ص) اللہ کے رسول ہیں',
      count: 2,
    },
    {
      id: 'sunni-4',
      arabic: 'حَيَّ عَلَى الصَّلَاةِ',
      roman: 'Hayya alas-salaah',
      urduMeaning: 'آؤ نماز کی طرف',
      count: 2,
    },
    {
      id: 'sunni-5',
      arabic: 'حَيَّ عَلَى الْفَلَاحِ',
      roman: 'Hayya alal-falaah',
      urduMeaning: 'آؤ کامیابی کی طرف',
      count: 2,
    },
  ];

  if (prayer === 'fajr') {
    lines.push({
      id: 'sunni-fajr',
      arabic: 'الصَّلَاةُ خَيْرٌ مِنَ النَّوْمِ',
      roman: 'As-salaatu khayrun minan nawm',
      urduMeaning: 'نماز نیند سے بہتر ہے',
      count: 2,
    });
  }

  lines.push(
    {
      id: 'sunni-6',
      arabic: 'اللَّهُ أَكْبَرُ',
      roman: 'Allahu Akbar',
      urduMeaning: 'اللہ سب سے بڑا ہے',
      count: 2,
    },
    {
      id: 'sunni-7',
      arabic: 'لَا إِلَهَ إِلَّا اللَّهُ',
      roman: 'Laa ilaaha illallah',
      urduMeaning: 'اللہ کے سوا کوئی معبود نہیں',
      count: 1,
    }
  );

  return lines;
}

export const PRAYER_RAKATS: Record<PrayerKey | 'juma', { name: string; urduName: string; rakats: string; sunnatNafl: string }> = {
  fajr: {
    name: 'Fajr',
    urduName: 'فجر',
    rakats: '2 Sunnat · 2 Farz',
    sunnatNafl: '2 Sunnat (Muakkadah), phir 2 Farz',
  },
  dhuhr: {
    name: 'Dhuhr',
    urduName: 'ظہر',
    rakats: '4 Sunnat · 4 Farz · 2 Sunnat · 2 Nafl',
    sunnatNafl: '4 Sunnat · 4 Farz · 2 Sunnat · 2 Nafl',
  },
  asr: {
    name: 'Asr',
    urduName: 'عصر',
    rakats: '4 Sunnat (Ghair Muakkadah) · 4 Farz',
    sunnatNafl: '4 Sunnat (Ghair Muakkadah), phir 4 Farz',
  },
  maghrib: {
    name: 'Maghrib',
    urduName: 'مغرب',
    rakats: '3 Farz · 2 Sunnat · 2 Nafl',
    sunnatNafl: '3 Farz · 2 Sunnat · 2 Nafl',
  },
  isha: {
    name: 'Isha',
    urduName: 'عشاء',
    rakats: '4 Sunnat · 4 Farz · 2 Sunnat · 2 Nafl · 3 Witr · 2 Nafl',
    sunnatNafl: '4 Sunnat · 4 Farz · 2 Sunnat · 2 Nafl · 3 Witr · 2 Nafl',
  },
  juma: {
    name: 'Juma',
    urduName: 'جمعہ',
    rakats: '4 Sunnat · 2 Farz · 4 Sunnat · 2 Sunnat · 2 Nafl',
    sunnatNafl: '4 Sunnat · 2 Farz (Khutba ke baad) · 4 Sunnat · 2 Sunnat · 2 Nafl',
  },
};
