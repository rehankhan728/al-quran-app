export interface DailyAyat {
  surahNumber: number;
  ayahNumber: number;
  reference: string;
  arabic: string;
  roman: string;
  urdu: string;
}

export interface DailyHadees {
  reference: string;
  arabic: string;
  roman: string;
  urdu: string;
}

export const DAILY_AYATS: DailyAyat[] = [
  {
    surahNumber: 94,
    ayahNumber: 6,
    reference: 'Surah Ash-Sharh 94:6',
    arabic: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    roman: 'Inna ma‘al ‘usri yusraa',
    urdu: 'بے شک مشکل کے ساتھ آسانی ہے۔',
  },
  {
    surahNumber: 2,
    ayahNumber: 152,
    reference: 'Surah Al-Baqara 2:152',
    arabic: 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ',
    roman: 'Fazkuroonee azkurkum washkuroo lee wa laa takfuroon',
    urdu: 'پس تم مجھے یاد کرو میں تمہیں یاد کروں گا اور میرا شکر ادا کرو اور ناشکری نہ کرو۔',
  },
  {
    surahNumber: 13,
    ayahNumber: 28,
    reference: 'Surah Ar-Ra‘d 13:28',
    arabic: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    roman: 'Alaa bizikril laahi tatma’innul quloob',
    urdu: 'خبردار! اللہ کے ذکر ہی سے دلوں کو اطمینان نصیب ہوتا ہے۔',
  },
  {
    surahNumber: 65,
    ayahNumber: 3,
    reference: 'Surah At-Talaq 65:3',
    arabic: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
    roman: 'Wa man yatawakkal ‘alal laahi fahuwa hasbuh',
    urdu: 'اور جو شخص اللہ پر توکل کرتا ہے تو وہ اس کے لیے کافی ہے۔',
  },
  {
    surahNumber: 3,
    ayahNumber: 159,
    reference: 'Surah Aal-e-Imran 3:159',
    arabic: 'فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى اللَّهِ ۚ إِنَّ اللَّهَ يُحِبُّ الْمُتَوَكِّلِينَ',
    roman: 'Fa-izaa ‘azamta fatawakkal ‘alal laah, innal laaha yuhibbul mutawakkileen',
    urdu: 'پھر جب تم پختہ ارادہ کر لو تو اللہ پر بھروسہ کرو، بے شک اللہ توکل کرنے والوں کو پسند کرتا ہے۔',
  },
  {
    surahNumber: 14,
    ayahNumber: 7,
    reference: 'Surah Ibrahim 14:7',
    arabic: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ',
    roman: 'La-in shakartum la-azeedannakum',
    urdu: 'اگر تم شکر کرو گے تو میں تمہیں اور زیادہ عطا کروں گا۔',
  },
  {
    surahNumber: 2,
    ayahNumber: 286,
    reference: 'Surah Al-Baqara 2:286',
    arabic: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
    roman: 'Laa yukalliful laahu nafsan illaa wus‘ahaa',
    urdu: 'اللہ کسی جان پر اس کی طاقت سے زیادہ بوجھ نہیں ڈالتا۔',
  },
];

export const DAILY_HADEES: DailyHadees[] = [
  {
    reference: 'Sahih Al-Bukhari',
    arabic: 'خَيْرُكُمْ مَنْ تَعَلَّمَ الْقُرْآنَ وَعَلَّمَهُ',
    roman: 'Khairukum man ta‘allamal Qur’aana wa ‘allamah',
    urdu: 'تم میں سے بہترین وہ ہے جو قرآن سیکھے اور دوسروں کو سکھائے۔',
  },
  {
    reference: 'Sahih Al-Bukhari & Muslim',
    arabic: 'إِنَّمَا الْأَعْمَالُ بِالنِّيَّاتِ',
    roman: 'Innamal a‘maalu bin-niyyaat',
    urdu: 'بے شک اعمال کا دارومدار نیتوں پر ہے۔',
  },
  {
    reference: 'Sunan At-Tirmidhi',
    arabic: 'الدُّعَاءُ هُوَ الْعِبَادَةُ',
    roman: 'Ad-du‘aa’u huwal ‘ibaadah',
    urdu: 'دعا ہی اصل عبادت ہے۔',
  },
  {
    reference: 'Sahih Muslim',
    arabic: 'الطُّهُورُ شَطْرُ الْإِيمَانِ',
    roman: 'At-tuhooru shatrul eemaan',
    urdu: 'پاکیزگی نصف ایمان ہے۔',
  },
  {
    reference: 'Sunan At-Tirmidhi',
    arabic: 'تَبَسُّمُكَ فِي وَجْهِ أَخِيكَ لَكَ صَدَقَةٌ',
    roman: 'Tabassumuka fee wajhi akheeka laka sadaqah',
    urdu: 'اپنے بھائی کے سامنے تمہارا مسکرانا بھی تمہارے لیے صدقہ ہے۔',
  },
  {
    reference: 'Sahih Al-Bukhari',
    arabic: 'مَن صَمَتَ نَجَا',
    roman: 'Man samata najaa',
    urdu: 'جو خاموش رہا (فضول باتوں سے بچا) وہ نجات پا گیا۔',
  },
  {
    reference: 'Nahj al-Balagha / Wisdom',
    arabic: 'خَيْرُ الْقَوْلِ مَا صَدَّقَهُ الْفِعْلُ',
    roman: 'Khairul qawli maa saddaqahul fi‘l',
    urdu: 'بہترین بات وہ ہے جس کی تصدیق عمل کرے۔',
  },
];

export function getDayOfYear(date: Date = new Date()): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function getTodayAyat(date: Date = new Date()): DailyAyat {
  return DAILY_AYATS[getDayOfYear(date) % DAILY_AYATS.length];
}

export function getTodayHadees(date: Date = new Date()): DailyHadees {
  return DAILY_HADEES[getDayOfYear(date) % DAILY_HADEES.length];
}
