import namazAudioDataRaw from './namazAudioTimings.json';

export interface NamazWordTiming {
  ar: string;
  roman: string;
  start: number;
  end: number;
}

export interface NamazAyahEntry {
  audio: string;
  duration: number;
  arabic: string;
  roman: string;
  urdu: string;
  words: NamazWordTiming[];
}

export const NAMAZ_AUDIO_TIMINGS = namazAudioDataRaw as Record<string, NamazAyahEntry>;

export type NamazPosture = 'qiyam' | 'qunut' | 'ruku' | 'sajda' | 'jalsa';

export type NamazId =
  | 'namaz-e-hajat'
  | 'namaz-e-istighasa'
  | 'namaz-e-wahshat'
  | 'namaz-e-ghufaila'
  | 'namaz-e-walidain'
  | 'namaz-e-tawba'
  | 'namaz-e-shukrana'
  | 'namaz-e-ziyarat'
  | 'namaz-e-shab'
  | 'namaz-e-eid';

export type NamazIconType =
  | 'mosque'
  | 'pray'
  | 'crescent'
  | 'people'
  | 'book'
  | 'heart-hand';

export interface NamazTextBlock {
  label?: string;
  /** Key inside NAMAZ_AUDIO_TIMINGS (e.g. '21:87'). When present, uses bundled offline MP3 + exact word timings! */
  ayahKey?: string;
  /** Authentic Mafatih Arabic text for non-Quranic duas (no bundled offline human audio yet -> shows 'Jald aa raha hai') */
  arabic?: string;
  roman?: string;
  urdu?: string;
  /** Pause point where the user asks their own personal hajat in their own language */
  hajatPause?: boolean;
  /** Honest note if Arabic/audio is pending */
  comingSoonAudio?: boolean;
}

export interface NamazCounterSpec {
  id: string;
  label: string;
  arabic: string;
  roman: string;
  urdu: string;
  target: number;
  initialDisplay?: number;
}

export interface NamazStep {
  number: number;
  title: string;
  subtitle?: string;
  posture: NamazPosture;
  postureHint: string;
  isNiyatStep?: boolean;
  texts?: NamazTextBlock[];
  counter?: NamazCounterSpec;
  hajatNote?: string;
}

export interface NamazSummaryBox {
  title: string;
  subtitle: string;
}

export interface NamazItem {
  id: NamazId;
  name: string;
  shortDesc: string;
  rakatLabel: string;
  purpose: string;
  timingNote?: string;
  shortOptionNote?: string;
  summaryBoxes?: NamazSummaryBox[];
  niyatName: string;
  niyatTemplate: string;
  icon: NamazIconType;
  isNew?: boolean;
  /** User instructed not to recreate Namaz-e-Hajat since they expect an existing page */
  comingSoonPage?: boolean;
  specialMode?: 'wahshat' | 'shab' | 'eid';
  steps: NamazStep[];
  /** Focused steps for 'Sun kar seekho' interactive audio player */
  listenSteps: NamazStep[];
  voiceAliases: string[];
}

export const POSTURE_IMAGES: Record<NamazPosture, string> = {
  qiyam: '/namazein/qiyam.webp',
  qunut: '/namazein/qunut.webp',
  ruku: '/namazein/ruku.webp',
  sajda: '/namazein/sajda.webp',
  jalsa: '/namazein/jalsa.webp',
};

export const POSTURE_LABELS: Record<NamazPosture, string> = {
  qiyam: 'Khade ho kar (haath seedhe neeche khule rakho)',
  qunut: 'Qunut mein (haath seene tak uthao, hatheliyan upar)',
  ruku: 'Ruku (kamar seedhi, haath ghutnon par)',
  sajda: 'Sajda (peshani khaak-e-shifa / turbah par)',
  jalsa: 'Baith kar (dono haath ranon par khule rakho)',
};

const FATIHA_BLOCKS: NamazTextBlock[] = [
  { label: 'Surah Al-Fatiha (1:1)', ayahKey: '1:1' },
  { label: 'Surah Al-Fatiha (1:2)', ayahKey: '1:2' },
  { label: 'Surah Al-Fatiha (1:3)', ayahKey: '1:3' },
  { label: 'Surah Al-Fatiha (1:4)', ayahKey: '1:4' },
  { label: 'Surah Al-Fatiha (1:5)', ayahKey: '1:5' },
  { label: 'Surah Al-Fatiha (1:6)', ayahKey: '1:6' },
  { label: 'Surah Al-Fatiha (1:7)', ayahKey: '1:7' },
];

const IKHLAS_BLOCKS: NamazTextBlock[] = [
  { label: 'Surah Al-Ikhlas (112:1)', ayahKey: '112:1' },
  { label: 'Surah Al-Ikhlas (112:2)', ayahKey: '112:2' },
  { label: 'Surah Al-Ikhlas (112:3)', ayahKey: '112:3' },
  { label: 'Surah Al-Ikhlas (112:4)', ayahKey: '112:4' },
];

const QADR_BLOCKS: NamazTextBlock[] = [
  { label: 'Surah Al-Qadr (97:1)', ayahKey: '97:1' },
  { label: 'Surah Al-Qadr (97:2)', ayahKey: '97:2' },
  { label: 'Surah Al-Qadr (97:3)', ayahKey: '97:3' },
  { label: 'Surah Al-Qadr (97:4)', ayahKey: '97:4' },
  { label: 'Surah Al-Qadr (97:5)', ayahKey: '97:5' },
];

const NASR_BLOCKS: NamazTextBlock[] = [
  { label: 'Surah An-Nasr (110:1)', ayahKey: '110:1' },
  { label: 'Surah An-Nasr (110:2)', ayahKey: '110:2' },
  { label: 'Surah An-Nasr (110:3)', ayahKey: '110:3' },
];

const KAFIRUN_BLOCKS: NamazTextBlock[] = [
  { label: 'Surah Al-Kafirun (109:1)', ayahKey: '109:1' },
  { label: 'Surah Al-Kafirun (109:2)', ayahKey: '109:2' },
  { label: 'Surah Al-Kafirun (109:3)', ayahKey: '109:3' },
  { label: 'Surah Al-Kafirun (109:4)', ayahKey: '109:4' },
  { label: 'Surah Al-Kafirun (109:5)', ayahKey: '109:5' },
  { label: 'Surah Al-Kafirun (109:6)', ayahKey: '109:6' },
];

const FALAQ_BLOCKS: NamazTextBlock[] = [
  { label: 'Surah Al-Falaq (113:1)', ayahKey: '113:1' },
  { label: 'Surah Al-Falaq (113:2)', ayahKey: '113:2' },
  { label: 'Surah Al-Falaq (113:3)', ayahKey: '113:3' },
  { label: 'Surah Al-Falaq (113:4)', ayahKey: '113:4' },
  { label: 'Surah Al-Falaq (113:5)', ayahKey: '113:5' },
];

const NAS_BLOCKS: NamazTextBlock[] = [
  { label: 'Surah An-Nas (114:1)', ayahKey: '114:1' },
  { label: 'Surah An-Nas (114:2)', ayahKey: '114:2' },
  { label: 'Surah An-Nas (114:3)', ayahKey: '114:3' },
  { label: 'Surah An-Nas (114:4)', ayahKey: '114:4' },
  { label: 'Surah An-Nas (114:5)', ayahKey: '114:5' },
  { label: 'Surah An-Nas (114:6)', ayahKey: '114:6' },
];

const ALA_SAMPLE_BLOCKS: NamazTextBlock[] = [
  { label: 'Surah Al-Aala (87:1)', ayahKey: '87:1' },
  { label: 'Surah Al-Aala (87:2)', ayahKey: '87:2' },
  { label: 'Surah Al-Aala (87:3)', ayahKey: '87:3' },
  { label: 'Surah Al-Aala (87:4)', ayahKey: '87:4' },
  { label: 'Surah Al-Aala (87:5)', ayahKey: '87:5' },
];

const SHAMS_SAMPLE_BLOCKS: NamazTextBlock[] = [
  { label: 'Surah Ash-Shams (91:1)', ayahKey: '91:1' },
  { label: 'Surah Ash-Shams (91:2)', ayahKey: '91:2' },
  { label: 'Surah Ash-Shams (91:3)', ayahKey: '91:3' },
  { label: 'Surah Ash-Shams (91:4)', ayahKey: '91:4' },
  { label: 'Surah Ash-Shams (91:5)', ayahKey: '91:5' },
];

export const NAMAZEIN_LIST: NamazItem[] = [
  // 1. Namaz-e-Hajat (2 rakat — Mafatih-ul-Jinan / Baqiyatus Salehat)
  {
    id: 'namaz-e-hajat',
    name: 'Namaz-e-Hajat',
    shortDesc: 'Mushkil ke liye, 2 rakat',
    rakatLabel: '2 Rakat',
    purpose: 'Mushkil aur hajat ke liye (Mafatih-ul-Jinan / Baqiyatus Salehat)',
    timingNote: 'Kisi bhi waqt pak jagah par parh sakte hain; khusoosan raat ko ya Jummah ke din afzal hai',
    niyatName: 'Namaz-e-Hajat',
    niyatTemplate: '2 rakat Namaz-e-Hajat parhta/parhti hun, Qurbatan Ilallah',
    icon: 'mosque',
    steps: [
      {
        number: 1,
        title: 'Wuzu karo',
        subtitle: 'Mukammal wuzu kar ke pak jagah par Qibla rukh khade ho jao.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
      },
      {
        number: 2,
        title: 'Niyat karo',
        subtitle: 'Dil mein Namaz-e-Hajat ki niyat karo aur Takbeerat-ul-Ihram kaho.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        isNiyatStep: true,
      },
      {
        number: 3,
        title: 'Pehli rakat mein kya parhna hai',
        subtitle: 'Surah Al-Fatiha ke baad Surah Ali ‘Imran ki ayaat 26 aur 27 parho (Mafatih / Baqiyatus Salehat). Phir Ruku aur 2 Sajde.',
        posture: 'qiyam',
        postureHint: 'Khade ho kar parho, haath seedhe neeche khule rakho.',
        texts: [
          { label: 'Surah Al-Fatiha (1:1)', ayahKey: '1:1' },
          { label: 'Surah Ali ‘Imran (3:26)', ayahKey: '3:26' },
          { label: 'Surah Ali ‘Imran (3:27)', ayahKey: '3:27' },
        ],
      },
      {
        number: 4,
        title: 'Doosri rakat mein kya parhna hai',
        subtitle: 'Surah Al-Fatiha ke baad Surah Al-Hashr ki aakhri ayaat (59:22-24) parho. Phir Qunut, Ruku, 2 Sajde, Tashahhud aur Salam.',
        posture: 'qiyam',
        postureHint: 'Khade ho kar parho, haath seedhe neeche khule rakho.',
        texts: [
          { label: 'Surah Al-Hashr (59:22)', ayahKey: '59:22' },
          { label: 'Surah Al-Hashr (59:23)', ayahKey: '59:23' },
          { label: 'Surah Al-Hashr (59:24)', ayahKey: '59:24' },
        ],
      },
      {
        number: 5,
        title: 'Sajde mein ye parho',
        subtitle: 'Qunut mein Salawat parh kar apni hajat mango. Salam ke baad Allah ki hamd, Salawat aur Sajde mein ja kar Mafatih-ul-Jinan / Baqiyatus Salehat ki ye dua parho:',
        posture: 'sajda',
        postureHint: 'Peshani khaak-e-shifa (turbah) par rakh kar dua mango.',
        hajatNote: 'Ab apni hajat apni zuban mein mango',
        texts: [
          {
            label: 'Sajde ki Dua (Mafatih / Baqiyatus Salehat)',
            arabic:
              'يَا مُذِلَّ كُلِّ جَبَّارٍ، يَا مُعِزَّ كُلِّ ذَلِيلٍ، قَدْ وَحَقِّكَ بَلَغَ مَجْهُودِي، فَصَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ وَفَرِّجْ عَنِّي',
            roman:
              'Yaa Mudhilla kulli jabbaarin, yaa Mu‘izza kulli dhaleelin, qad wa haqqika balagha majhoodee, fa-salli ‘alaa Muhammadin wa Aali Muhammad wa farrij ‘annee.',
            urdu:
              'اے ہر سرکش کو ذلیل کرنے والے! اے ہر کمزور کو عزت دینے والے! تیرے حق کی قسم میری برداشت کی حد ہو چکی ہے، پس محمدؐ اور آلِ محمدؑ پر درود بھیج اور میری مشکل آسان فرما دے۔',
            hajatPause: true,
            comingSoonAudio: true,
          },
          {
            label: 'Salawat',
            arabic: 'اَللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ',
            roman: 'Allahumma salli ‘alaa Muhammadin wa Aali Muhammad',
            urdu: 'اے اللہ! حضرت محمدؐ اور ان کی آلؑ پر درود بھیج۔',
            comingSoonAudio: true,
          },
        ],
      },
    ],
    listenSteps: [
      {
        number: 1,
        title: 'Niyat aur Surah Al-Fatiha',
        subtitle: 'Khade ho kar niyat karo, haath seedhe neeche khule rakho.',
        posture: 'qiyam',
        postureHint: 'Khade ho kar niyat karo, haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Fatiha (1:1)', ayahKey: '1:1' }],
      },
      {
        number: 2,
        title: 'Pehli rakat: 3:26',
        subtitle: 'Surah Ali ‘Imran ayat 26 — kisi lafz ko dabao, usi ki awaz sunai degi.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Ali ‘Imran (3:26)', ayahKey: '3:26' }],
      },
      {
        number: 3,
        title: 'Pehli rakat: 3:27',
        subtitle: 'Surah Ali ‘Imran ayat 27 ki tilawat aur lafz-ba-lafz talaffuz suno.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Ali ‘Imran (3:27)', ayahKey: '3:27' }],
      },
      {
        number: 4,
        title: 'Doosri rakat: 59:22',
        subtitle: 'Surah Al-Hashr ayat 22 suno aur lafz daba kar dohrao.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Hashr (59:22)', ayahKey: '59:22' }],
      },
      {
        number: 5,
        title: 'Doosri rakat: 59:23',
        subtitle: 'Surah Al-Hashr ayat 23 suno aur phir Ruku aur 2 Sajde karo.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Hashr (59:23)', ayahKey: '59:23' }],
      },
      {
        number: 6,
        title: 'Sajde mein Dua aur Hajat',
        subtitle: 'Salam ke baad sajde mein ja kar ye dua parho aur apni hajat mango.',
        posture: 'sajda',
        postureHint: 'Peshani turbah par rakh kar dua mango.',
        hajatNote: 'Ab apni hajat apni zuban mein mango',
        texts: [
          {
            label: 'Sajde ki Dua (Mafatih / Baqiyatus Salehat)',
            arabic:
              'يَا مُذِلَّ كُلِّ جَبَّارٍ، يَا مُعِزَّ كُلِّ ذَلِيلٍ، قَدْ وَحَقِّكَ بَلَغَ مَجْهُودِي، فَصَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ وَفَرِّجْ عَنِّي',
            roman:
              'Yaa Mudhilla kulli jabbaarin, yaa Mu‘izza kulli dhaleelin, qad wa haqqika balagha majhoodee, fa-salli ‘alaa Muhammadin wa Aali Muhammad wa farrij ‘annee.',
            urdu:
              'اے ہر سرکش کو ذلیل کرنے والے! اے ہر کمزور کو عزت دینے والے! تیرے حق کی قسم میری برداشت کی حد ہو چکی ہے، پس محمدؐ اور آلِ محمدؑ پر درود بھیج اور میری مشکل آسان فرما دے۔',
            hajatPause: true,
            comingSoonAudio: true,
          },
        ],
      },
    ],
    voiceAliases: ['hajat', 'namaz e hajat', 'namaze hajat', 'hajjat', 'حاجت', 'نماز حاجت'],
  },

  // 2. Namaz-e-Istighasa (Imam Mahdi a.s.)
  {
    id: 'namaz-e-istighasa',
    name: 'Namaz-e-Istighasa',
    shortDesc: 'Imam Mahdi (a.s) se madad, 2 rakat',
    rakatLabel: '2 Rakat',
    purpose: 'Imam-e-Zamana (a.t.f.s.) ke tawassul se Allah se madad aur hajat ke liye',
    timingNote: 'Kisi bhi waqt parh sakte hain; khule aasman ke neeche Qibla rukh dua parhna mustahab hai',
    niyatName: 'Namaz-e-Istighasa',
    niyatTemplate: '2 rakat Namaz-e-Istighasa parhta/parhti hun, Qurbatan Ilallah',
    icon: 'pray',
    steps: [
      {
        number: 1,
        title: 'Wuzu karo',
        subtitle: 'Mukammal wuzu kar ke pak jagah par Qibla rukh khade ho jao.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
      },
      {
        number: 2,
        title: 'Niyat karo',
        subtitle: 'Dil mein namaz ki niyat karo aur Takbeerat-ul-Ihram kaho.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        isNiyatStep: true,
      },
      {
        number: 3,
        title: 'Pehli rakat mein kya parhna hai',
        subtitle: 'Surah Al-Fatiha ke baad Surah Al-Fath (48) — ya koi bhi Surah parh sakte hain. Phir Ruku aur 2 Sajde.',
        posture: 'qiyam',
        postureHint: 'Khade ho kar parho, haath seedhe neeche khule rakho.',
        texts: [
          ...FATIHA_BLOCKS.slice(0, 2),
          { label: 'Surah Al-Fath (48:1) — ya koi bhi Surah', ayahKey: '48:1' },
        ],
      },
      {
        number: 4,
        title: 'Doosri rakat mein kya parhna hai',
        subtitle: 'Surah Al-Fatiha ke baad Surah An-Nasr (110) parho. Phir Qunut, Ruku aur 2 Sajde.',
        posture: 'qiyam',
        postureHint: 'Khade ho kar parho, haath seedhe neeche khule rakho.',
        texts: [...NASR_BLOCKS],
      },
      {
        number: 5,
        title: 'Salam ke baad Dua-e-Istighasa',
        subtitle: 'Salam ke baad khade ho kar Qibla rukh Imam Mahdi (a.s.) se istighasa ki dua parho (Mafatih-ul-Jinan).',
        posture: 'qunut',
        postureHint: 'Khade ho kar Qibla rukh dua mango.',
        hajatNote: 'Ab apni hajat apni zuban mein mango',
        texts: [
          {
            label: 'Istighasa ki Dua (Mafatih-ul-Jinan)',
            arabic:
              'سَلامُ اللّٰهِ الْكامِلُ التَّامُّ الشَّامِلُ الْعامُّ، وَصَلَواتُهُ الدَّائِمَةُ وَبَرَكاتُهُ الْقائِمَةُ التَّامَّةُ عَلى حُجَّةِ اللّٰهِ وَوَلِيِّهِ فِي أَرْضِهِ وَبِلادِهِ، وَخَلِيفَتِهِ عَلى خَلْقِهِ وَعِبادِهِ، ... يَا مَوْلايَ يَا صاحِبَ الزَّمانِ، يَا ابْنَ رَسُولِ اللّٰهِ، حاجَتِي كَذا وَكَذا، فَاشْفَعْ لِي فِي نَجاحِها فَقَدْ تَوَجَّهْتُ إِلَيْكَ بِحاجَتِي',
            roman:
              'Salaamullaahil kaamilut taammush shaamilul ‘aamm, wa salawaatuhud daa-imatu wa barakaatuhul qaa-imatut taammah ‘alaa Hujjatillaahi wa waliyyihi fee ardihi wa bilaadihi... Yaa Mawlaaya Yaa Saahibaz Zamaan, Yabna Rasoolillaah, haajatee kazaa wa kazaa (apni hajat bolo), fashfa‘ lee fee najaahihaa faqad tawajjahtu ilaika bi-haajatee.',
            urdu:
              'اللہ کا کامل و شامل سلام اور اس کی دائم رحمتیں اور برکتیں اللہ کی حجت اور ولی پر ہوں... اے میرے مولا اے صاحب الزمانؑ! اے فرزندِ رسولِ خداﷺ! میری حاجت یہ ہے (اپنی حاجت بیان کریں)، پس میری حاجت پوری ہونے میں شفاعت فرمائیے کہ میں اپنی حاجت لے کر آپ کی طرف متوجہ ہوا ہوں۔',
            hajatPause: true,
            comingSoonAudio: true,
          },
        ],
      },
    ],
    listenSteps: [
      {
        number: 1,
        title: 'Niyat aur Qiyam',
        subtitle: 'Haath seedhe neeche khule rakho aur Surah Al-Fatiha shuru karo.',
        posture: 'qiyam',
        postureHint: 'Khade ho kar niyat karo, haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Fatiha (1:1)', ayahKey: '1:1' }],
      },
      {
        number: 2,
        title: 'Doosri rakat: Surah An-Nasr',
        subtitle: 'Pehli ayat suno aur har lafz ko daba kar dohrao.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah An-Nasr (110:1)', ayahKey: '110:1' }],
      },
      {
        number: 3,
        title: 'Surah An-Nasr (110:2)',
        subtitle: 'Doosri ayat ki tilawat suno.',
        posture: 'qiyam',
        postureHint: 'Khade ho kar tilawat suno.',
        texts: [{ label: 'Surah An-Nasr (110:2)', ayahKey: '110:2' }],
      },
      {
        number: 4,
        title: 'Ruku aur Sajda',
        subtitle: 'Ruku mein "Subhaana Rabbiyal ‘Azeemi wa bi-hamdih" aur Sajde mein "Subhaana Rabbiyal A‘laa wa bi-hamdih" kaho.',
        posture: 'ruku',
        postureHint: 'Kamar seedhi rakho aur haath ghutnon par.',
        texts: [{ label: 'Surah An-Nasr (110:3)', ayahKey: '110:3' }],
      },
      {
        number: 5,
        title: 'Istighasa aur Hajat',
        subtitle: 'Salam ke baad khade ho kar Qibla rukh apni hajat mango.',
        posture: 'qunut',
        postureHint: 'Haath utha kar dua mango.',
        hajatNote: 'Ab apni hajat apni zuban mein mango',
        texts: [
          {
            label: 'Dua-e-Istighasa',
            arabic: 'يَا مَوْلايَ يَا صاحِبَ الزَّمانِ، يَا ابْنَ رَسُولِ اللّٰهِ، حاجَتِي كَذا وَكَذا',
            roman: 'Yaa Mawlaaya Yaa Saahibaz Zamaan, Yabna Rasoolillaah, haajatee kazaa wa kazaa',
            urdu: 'اے میرے مولا اے صاحب الزمانؑ، اے فرزندِ رسولِ خداﷺ، میری حاجت یہ ہے...',
            hajatPause: true,
            comingSoonAudio: true,
          },
        ],
      },
    ],
    voiceAliases: ['istighasa', 'istegasa', 'namaz e istighasa', 'imam mahdi', 'mahdi', 'استغاثہ', 'نماز استغاثہ'],
  },

  // 3. Namaz-e-Wahshat
  {
    id: 'namaz-e-wahshat',
    name: 'Namaz-e-Wahshat',
    shortDesc: 'Pehli raat-e-qabar, 2 rakat',
    rakatLabel: '2 Rakat',
    purpose: 'Mayyat ki pehli raat-e-qabar (Lailat-ud-Dafn) ke liye hadiya',
    timingNote: 'Dafan ke baad pehli raat mein Isha ke baad parhna behtar hai',
    niyatName: 'Namaz-e-Wahshat',
    niyatTemplate: '2 rakat Namaz-e-Wahshat parhta/parhti hun {MAYAT} ke liye, Qurbatan Ilallah',
    icon: 'crescent',
    specialMode: 'wahshat',
    steps: [
      {
        number: 1,
        title: 'Wuzu karo',
        subtitle: 'Wuzu kar ke pak jagah par Qibla rukh khade ho jao.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
      },
      {
        number: 2,
        title: 'Niyat karo',
        subtitle: 'Mayyat aur unke walid ka naam likhein — niyat khud ban jayegi.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        isNiyatStep: true,
      },
      {
        number: 3,
        title: 'Pehli rakat mein kya parhna hai',
        subtitle: 'Surah Al-Fatiha ke baad 1 dafa Ayat-ul-Kursi (2:255) parho. Phir Ruku aur 2 Sajde.',
        posture: 'qiyam',
        postureHint: 'Khade ho kar parho, haath seedhe neeche khule rakho.',
        texts: [
          { label: 'Ayat-ul-Kursi (2:255)', ayahKey: '2:255' },
        ],
      },
      {
        number: 4,
        title: 'Doosri rakat mein kya parhna hai',
        subtitle: 'Surah Al-Fatiha ke baad 10 dafa Surah Al-Qadr (97) parho. Phir Qunut, Ruku aur 2 Sajde.',
        posture: 'qiyam',
        postureHint: 'Khade ho kar 10 dafa Surah Al-Qadr parho.',
        texts: [...QADR_BLOCKS],
      },
      {
        number: 5,
        title: 'Salam ke baad ki dua',
        subtitle: 'Salam pherne ke baad mayyat ki qabar par sawab bhejne ki ye dua parho (Mafatih-ul-Jinan):',
        posture: 'jalsa',
        postureHint: 'Baith kar dono haath ranon par khule rakho.',
        texts: [
          {
            label: 'Salam ke baad ki Dua',
            arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ، وَابْعَثْ ثَوَابَهَا إِلَى قَبْرِ {MAYAT_AR}',
            roman: 'Allahumma salli ‘alaa Muhammadin wa Aali Muhammad, wab‘ath thawaabahaa ilaa qabri {MAYAT}.',
            urdu: 'اے اللہ! محمدؐ اور آلِ محمدؑ پر درود بھیج اور اس نماز کا ثواب {MAYAT} کی قبر تک پہنچا دے۔',
            comingSoonAudio: true,
          },
        ],
      },
    ],
    listenSteps: [
      {
        number: 1,
        title: 'Pehli rakat: Surah Al-Fatiha',
        subtitle: 'Khade ho kar niyat karo, haath seedhe neeche khule rakho.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Fatiha (1:1)', ayahKey: '1:1' }],
      },
      {
        number: 2,
        title: 'Pehli rakat: Ayat-ul-Kursi',
        subtitle: '1 dafa Ayat-ul-Kursi (2:255) parho — kisi lafz ko dabao, usi ki awaz sunai degi.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Ayat-ul-Kursi (2:255)', ayahKey: '2:255' }],
      },
      {
        number: 3,
        title: 'Doosri rakat: Surah Al-Qadr (10 dafa)',
        subtitle: 'Pehli ayat suno — doosri rakat mein poori Surah Al-Qadr 10 dafa parho.',
        posture: 'qiyam',
        postureHint: 'Khade ho kar parho.',
        texts: [{ label: 'Surah Al-Qadr (97:1)', ayahKey: '97:1' }],
      },
      {
        number: 4,
        title: 'Surah Al-Qadr (97:3)',
        subtitle: 'Agli ayat ki tilawat aur lafz-ba-lafz talaffuz suno.',
        posture: 'qiyam',
        postureHint: 'Khade ho kar parho.',
        texts: [{ label: 'Surah Al-Qadr (97:3)', ayahKey: '97:3' }],
      },
      {
        number: 5,
        title: 'Salam ke baad ki dua',
        subtitle: 'Salam ke baad mayyat ka naam le kar sawab bhejo.',
        posture: 'jalsa',
        postureHint: 'Baith kar dua parho.',
        texts: [
          {
            label: 'Salam ke baad ki Dua',
            arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ، وَابْعَثْ ثَوَابَهَا إِلَى قَبْرِ فُلَانِ بْنِ فُلَانٍ',
            roman: 'Allahumma salli ‘alaa Muhammadin wa Aali Muhammad, wab‘ath thawaabahaa ilaa qabri falaan bin falaan.',
            urdu: 'اے اللہ! محمدؐ اور آلِ محمدؑ پر درود بھیج اور اس کا ثواب فلاں بن فلاں کی قبر تک پہنچا دے۔',
            comingSoonAudio: true,
          },
        ],
      },
    ],
    voiceAliases: ['wahshat', 'vehshat', 'namaz e wahshat', 'namaze wahshat', 'qabar', 'qabr', 'mayyat', 'وحشت', 'نماز وحشت'],
  },

  // 4. Namaz-e-Ghufaila
  {
    id: 'namaz-e-ghufaila',
    name: 'Namaz-e-Ghufaila',
    shortDesc: 'Maghrib aur Isha ke beech, 2 rakat',
    rakatLabel: '2 Rakat',
    purpose: 'Maghrib aur Isha ke darmiyan hajat ki qubooliyat ke liye (Mafatih-ul-Jinan)',
    timingNote: 'Maghrib ki namaz ke baad aur Isha ki namaz se pehle',
    niyatName: 'Namaz-e-Ghufaila',
    niyatTemplate: '2 rakat Namaz-e-Ghufaila parhta/parhti hun, Qurbatan Ilallah',
    icon: 'mosque',
    steps: [
      {
        number: 1,
        title: 'Wuzu karo',
        subtitle: 'Wuzu kar ke Maghrib aur Isha ke darmiyan Qibla rukh khade ho jao.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
      },
      {
        number: 2,
        title: 'Niyat karo',
        subtitle: 'Dil mein Namaz-e-Ghufaila ki niyat karo aur Takbeerat-ul-Ihram kaho.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        isNiyatStep: true,
      },
      {
        number: 3,
        title: 'Pehli rakat mein kya parhna hai',
        subtitle: 'Surah Al-Fatiha ke baad Surah Al-Anbiya ki ayat 87-88 parho. Phir Ruku aur 2 Sajde.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [
          { label: 'Surah Al-Anbiya (21:87)', ayahKey: '21:87' },
          { label: 'Surah Al-Anbiya (21:88)', ayahKey: '21:88' },
        ],
      },
      {
        number: 4,
        title: 'Doosri rakat mein kya parhna hai',
        subtitle: 'Surah Al-Fatiha ke baad Surah Al-An‘am ki ayat 59 parho.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [
          { label: 'Surah Al-An‘am (6:59)', ayahKey: '6:59' },
        ],
      },
      {
        number: 5,
        title: 'Qunut aur salam ke baad kya parhna hai',
        subtitle: 'Doosri rakat ke Ruku se pehle Qunut mein haath utha kar ye dua parho (Mafatih-ul-Jinan), phir Ruku, 2 Sajde, Tashahhud aur Salam.',
        posture: 'qunut',
        postureHint: 'Dono haath seene tak uthao, hatheliyan upar.',
        hajatNote: 'Ab apni hajat apni zuban mein mango',
        texts: [
          {
            label: 'Qunut Part 1 (Mafatih-ul-Jinan)',
            arabic:
              'اَللَّهُمَّ إِنِّي أَسْأَلُكَ بِمَفَاتِحِ الْغَيْبِ الَّتِي لَا يَعْلَمُهَا إِلَّا أَنْتَ أَنْ تُصَلِّيَ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ وَأَنْ تَفْعَلَ بِي',
            roman:
              'Allahumma innee as-aluka bi-mafaatihil ghaybil latee laa ya‘lamuhaa illaa Anta an tusalliya ‘alaa Muhammadin wa Aali Muhammad, wa an taf‘ala bee... (yahan apni hajat mango)',
            urdu:
              'اے اللہ! میں تجھ سے غیب کی ان کنجیوں کے واسطے سے سوال کرتا ہوں جنہیں تیرے سوا کوئی نہیں جانتا کہ محمدؐ اور آلِ محمدؑ پر درود بھیج اور میرے حق میں ایسا کر دے... (یہاں اپنی حاجت مانگیں)',
            hajatPause: true,
            comingSoonAudio: true,
          },
          {
            label: 'Qunut Part 2 (Mafatih-ul-Jinan)',
            arabic:
              'اَللَّهُمَّ أَنْتَ وَلِيُّ نِعْمَتِي، وَالْقَادِرُ عَلَى طَلِبَتِي، تَعْلَمُ حَاجَتِي، فَأَسْأَلُكَ بِحَقِّ مُحَمَّدٍ وَآلِ مُحَمَّدٍ عَلَيْهِ وَعَلَيْهِمُ السَّلَامُ لَمَّا قَضَيْتَهَا لِي',
            roman:
              'Allahumma Anta waliyyu ni‘matee, wal-qaadiru ‘alaa talibatee, ta‘lamu haajatee, fa-as-aluka bi-haqqi Muhammadin wa Aali Muhammadin ‘alaihi wa ‘alaihimus salaamu lammaa qadaytahaa lee.',
            urdu:
              'اے اللہ! تو میری نعمتوں کا مالک اور میری خواہش پوری کرنے پر قادر ہے، تو میری حاجت کو جانتا ہے، پس میں تجھ سے محمدؐ اور آلِ محمدؑ کے حق کا واسطہ دے کر سوال کرتا ہوں کہ اسے میرے لیے پورا فرما دے۔',
            comingSoonAudio: true,
          },
        ],
      },
    ],
    listenSteps: [
      {
        number: 1,
        title: 'Niyat aur Surah Al-Fatiha',
        subtitle: 'Khade ho kar niyat karo, haath seedhe neeche khule rakho.',
        posture: 'qiyam',
        postureHint: 'Khade ho kar niyat karo, haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Fatiha (1:1)', ayahKey: '1:1' }],
      },
      {
        number: 2,
        title: 'Pehli rakat: 21:87',
        subtitle: 'Surah Al-Anbiya ayat 87 — kisi lafz ko dabao, usi ki awaz sunai degi.',
        posture: 'qiyam',
        postureHint: 'Khade ho kar parho, haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Anbiya (21:87)', ayahKey: '21:87' }],
      },
      {
        number: 3,
        title: 'Pehli rakat: 21:88',
        subtitle: 'Surah Al-Anbiya ayat 88 — "wa najjaynaahu minal ghamm".',
        posture: 'qiyam',
        postureHint: 'Khade ho kar parho, haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Anbiya (21:88)', ayahKey: '21:88' }],
      },
      {
        number: 4,
        title: 'Doosri rakat: 6:59',
        subtitle: 'Surah Al-An‘am ayat 59 — "wa ‘indahoo mafaatihul ghaybi".',
        posture: 'qiyam',
        postureHint: 'Khade ho kar parho, haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-An‘am (6:59)', ayahKey: '6:59' }],
      },
      {
        number: 5,
        title: 'Qunut aur Hajat',
        subtitle: 'Dono haath utha kar Qunut parho aur beech mein apni hajat mango.',
        posture: 'qunut',
        postureHint: 'Dono haath seene tak uthao, hatheliyan upar.',
        hajatNote: 'Ab apni hajat apni zuban mein mango',
        texts: [
          {
            label: 'Qunut (Mafatih-ul-Jinan)',
            arabic:
              'اَللَّهُمَّ إِنِّي أَسْأَلُكَ بِمَفَاتِحِ الْغَيْبِ الَّتِي لَا يَعْلَمُهَا إِلَّا أَنْتَ أَنْ تُصَلِّيَ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ وَأَنْ تَفْعَلَ بِي',
            roman:
              'Allahumma innee as-aluka bi-mafaatihil ghaybil latee laa ya‘lamuhaa illaa Anta an tusalliya ‘alaa Muhammadin wa Aali Muhammad, wa an taf‘ala bee',
            urdu:
              'اے اللہ! میں تجھ سے غیب کی کنجیوں کے واسطے سے سوال کرتا ہوں جنہیں تیرے سوا کوئی نہیں جانتا کہ محمدؐ اور آلِ محمدؑ پر درود بھیج اور میرے حق میں ایسا کر دے...',
            hajatPause: true,
            comingSoonAudio: true,
          },
        ],
      },
    ],
    voiceAliases: ['ghufaila', 'ghufayla', 'gufaila', 'ghafila', 'namaz e ghufaila', 'غفیلہ', 'نماز غفیلہ'],
  },

  // 5. Namaz-e-Walidain
  {
    id: 'namaz-e-walidain',
    name: 'Namaz-e-Walidain',
    shortDesc: 'Maa baap ke liye, 2 rakat',
    rakatLabel: '2 Rakat',
    purpose: 'Walidain (zinda ya marhoom) ke liye maghfirat aur rehmat ka hadiya',
    niyatName: 'Namaz-e-Walidain',
    niyatTemplate: '2 rakat Namaz-e-Walidain parhta/parhti hun, Qurbatan Ilallah',
    icon: 'people',
    steps: [
      {
        number: 1,
        title: 'Wuzu karo',
        subtitle: 'Wuzu kar ke pak jagah par Qibla rukh khade ho jao.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
      },
      {
        number: 2,
        title: 'Niyat karo',
        subtitle: 'Walidain ke liye hadiye ki niyat karo.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        isNiyatStep: true,
      },
      {
        number: 3,
        title: 'Pehli rakat mein kya parhna hai',
        subtitle: 'Surah Al-Fatiha ke baad Qunut/dua mein 10 dafa Surah Ibrahim (14:41) parho. Phir Ruku aur 2 Sajde.',
        posture: 'qunut',
        postureHint: 'Haath utha kar 10 dafa parho.',
        texts: [{ label: 'Surah Ibrahim (14:41) — 10 dafa', ayahKey: '14:41' }],
      },
      {
        number: 4,
        title: 'Doosri rakat mein kya parhna hai',
        subtitle: 'Surah Al-Fatiha ke baad 10 dafa Surah Nuh (71:28) parho. Phir Ruku, 2 Sajde, Tashahhud aur Salam.',
        posture: 'qunut',
        postureHint: 'Haath utha kar 10 dafa parho.',
        texts: [{ label: 'Surah Nuh (71:28) — 10 dafa', ayahKey: '71:28' }],
      },
      {
        number: 5,
        title: 'Salam ke baad Sajde mein dua',
        subtitle: 'Salam ke baad ek sajda kar ke us mein 10 dafa Surah Al-Isra (17:24) ki ye dua parho:',
        posture: 'sajda',
        postureHint: 'Sajde mein 10 dafa parho.',
        texts: [{ label: 'Surah Al-Isra (17:24) — 10 dafa', ayahKey: '17:24' }],
      },
    ],
    listenSteps: [
      {
        number: 1,
        title: 'Pehli rakat: 14:41',
        subtitle: '10 dafa parho: Rabbanagh-fir lee wa li-waalidaiya...',
        posture: 'qunut',
        postureHint: 'Haath utha kar walidain ke liye dua karo.',
        texts: [{ label: 'Surah Ibrahim (14:41)', ayahKey: '14:41' }],
      },
      {
        number: 2,
        title: 'Doosri rakat: 71:28',
        subtitle: '10 dafa parho: Rabbigh-fir lee wa li-waalidaiya...',
        posture: 'qunut',
        postureHint: 'Haath utha kar parho.',
        texts: [{ label: 'Surah Nuh (71:28)', ayahKey: '71:28' }],
      },
      {
        number: 3,
        title: 'Sajda-e-Shukr / Dua',
        subtitle: 'Salam ke baad sajde mein 10 dafa parho.',
        posture: 'sajda',
        postureHint: 'Peshani turbah par rakh kar 10 dafa parho.',
        texts: [{ label: 'Surah Al-Isra (17:24)', ayahKey: '17:24' }],
      },
    ],
    voiceAliases: ['walidain', 'waldain', 'maa baap', 'parents', 'namaz e walidain', 'والدین', 'نماز والدین'],
  },

  // 6. Namaz-e-Tawba
  {
    id: 'namaz-e-tawba',
    name: 'Namaz-e-Tawba',
    shortDesc: 'Maafi ke liye, 2 rakat',
    rakatLabel: '2 Rakat',
    purpose: 'Gunahon se sache dil se tauba aur Allah se maafi mangne ke liye',
    niyatName: 'Namaz-e-Tawba',
    niyatTemplate: '2 rakat Namaz-e-Tawba parhta/parhti hun, Qurbatan Ilallah',
    icon: 'book',
    steps: [
      {
        number: 1,
        title: 'Wuzu karo',
        subtitle: 'Ghusl (behtar) ya mukammal wuzu kar ke pak jagah par khade ho jao.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
      },
      {
        number: 2,
        title: 'Niyat karo',
        subtitle: 'Sache dil se tauba aur maafi ki niyat karo.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        isNiyatStep: true,
      },
      {
        number: 3,
        title: 'Pehli rakat mein kya parhna hai',
        subtitle: 'Surah Al-Fatiha ke baad 3 dafa Surah Al-Ikhlas, phir Surah Al-Falaq aur Surah An-Nas 1-1 dafa parho.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [
          ...IKHLAS_BLOCKS.slice(0, 2),
          { label: 'Surah Al-Falaq (113:1)', ayahKey: '113:1' },
          { label: 'Surah An-Nas (114:1)', ayahKey: '114:1' },
        ],
      },
      {
        number: 4,
        title: 'Doosri rakat mein kya parhna hai',
        subtitle: 'Isi tarah Surah Al-Fatiha, 3 dafa Surah Al-Ikhlas, Surah Al-Falaq aur Surah An-Nas parho. Phir Qunut, Ruku, Sajda, Tashahhud aur Salam.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [...FALAQ_BLOCKS.slice(0, 2), ...NAS_BLOCKS.slice(0, 2)],
      },
      {
        number: 5,
        title: 'Salam ke baad 70 dafa Istighfar',
        subtitle: 'Namaz ke baad 70 dafa "Astaghfirullaaha Rabbee wa atoobu ilayh" kaho aur apni maafi mango.',
        posture: 'jalsa',
        postureHint: 'Baith kar sache dil se maafi mango.',
        hajatNote: 'Ab apni hajat apni zuban mein mango',
        texts: [
          {
            label: '70 dafa Istighfar',
            arabic: 'أَسْتَغْفِرُ اللَّهَ رَبِّي وَأَتُوبُ إِلَيْهِ',
            roman: 'Astaghfirullaaha Rabbee wa atoobu ilayh (70 dafa)',
            urdu: 'میں اللہ سے جو میرا رب ہے مغفرت طلب کرتا ہوں اور اسی کی طرف پلٹتا ہوں۔',
            hajatPause: true,
            comingSoonAudio: true,
          },
        ],
      },
    ],
    listenSteps: [
      {
        number: 1,
        title: 'Surah Al-Ikhlas (3 dafa)',
        subtitle: 'Khade ho kar parho, haath seedhe neeche khule rakho.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Ikhlas (112:1)', ayahKey: '112:1' }],
      },
      {
        number: 2,
        title: 'Surah Al-Falaq',
        subtitle: 'Pehli ayat suno aur lafz dabao.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Falaq (113:1)', ayahKey: '113:1' }],
      },
      {
        number: 3,
        title: 'Surah An-Nas',
        subtitle: 'Pehli ayat suno aur lafz dabao.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah An-Nas (114:1)', ayahKey: '114:1' }],
      },
      {
        number: 4,
        title: '70 dafa Istighfar',
        subtitle: 'Salam ke baad baith kar 70 dafa Istighfar parho.',
        posture: 'jalsa',
        postureHint: 'Baith kar sache dil se tauba karo.',
        hajatNote: 'Ab apni hajat apni zuban mein mango',
        texts: [
          {
            label: 'Istighfar',
            arabic: 'أَسْتَغْفِرُ اللَّهَ رَبِّي وَأَتُوبُ إِلَيْهِ',
            roman: 'Astaghfirullaaha Rabbee wa atoobu ilayh',
            urdu: 'میں اللہ سے جو میرا رب ہے معافی مانگتا ہوں اور اسی کی طرف رجوع کرتا ہوں۔',
            hajatPause: true,
            comingSoonAudio: true,
          },
        ],
      },
    ],
    voiceAliases: ['tawba', 'tawbah', 'tauba', 'toba', 'namaz e tawba', 'namaz e tauba', 'maafi', 'توبہ', 'نماز توبہ'],
  },

  // 7. Namaz-e-Shukrana
  {
    id: 'namaz-e-shukrana',
    name: 'Namaz-e-Shukrana',
    shortDesc: 'Khushi par, 2 rakat',
    rakatLabel: '2 Rakat',
    purpose: 'Allah ki kisi nemat, khushi ya dua qubool hone par shukr ada karne ke liye',
    niyatName: 'Namaz-e-Shukrana',
    niyatTemplate: '2 rakat Namaz-e-Shukrana parhta/parhti hun, Qurbatan Ilallah',
    icon: 'heart-hand',
    steps: [
      {
        number: 1,
        title: 'Wuzu karo',
        subtitle: 'Wuzu kar ke shukr ke jazbe ke saath Qibla rukh khade ho jao.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
      },
      {
        number: 2,
        title: 'Niyat karo',
        subtitle: 'Allah ka shukr ada karne ki niyat karo.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        isNiyatStep: true,
      },
      {
        number: 3,
        title: 'Pehli rakat mein kya parhna hai',
        subtitle: 'Surah Al-Fatiha ke baad Surah Al-Ikhlas parho. Ruku aur Sajde mein "Alhamdu lillaahi shukran shukran wa hamdaa" parho.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [...IKHLAS_BLOCKS],
      },
      {
        number: 4,
        title: 'Doosri rakat mein kya parhna hai',
        subtitle: 'Surah Al-Fatiha ke baad Surah Al-Kafirun parho. Ruku aur Sajde mein shukr ki dua parho.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [...KAFIRUN_BLOCKS.slice(0, 3)],
      },
      {
        number: 5,
        title: 'Qunut aur salam ke baad',
        subtitle: 'Tashahhud aur Salam ke baad Allah ka shukr ada karo (Sajda-e-Shukr mein "Shukran Lillaah" kehna mustahab hai).',
        posture: 'sajda',
        postureHint: 'Sajde mein shukr ada karo.',
        texts: [
          {
            label: 'Sajda-e-Shukr',
            arabic: 'الْحَمْدُ لِلَّهِ شُكْرًا شُكْرًا وَحَمْدًا',
            roman: 'Alhamdu lillaahi shukran shukran wa hamdaa',
            urdu: 'سب تعریفیں اللہ کے لیے ہیں، شکر ہے، شکر ہے اور حمد ہے۔',
            comingSoonAudio: true,
          },
        ],
      },
    ],
    listenSteps: [
      {
        number: 1,
        title: 'Pehli rakat: Surah Al-Fatiha',
        subtitle: 'Shukr ki niyat ke saath shuru karo.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Fatiha (1:2)', ayahKey: '1:2' }],
      },
      {
        number: 2,
        title: 'Pehli rakat: Surah Al-Ikhlas',
        subtitle: 'Kisi lafz ko dabao, usi ki awaz sunai degi.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Ikhlas (112:1)', ayahKey: '112:1' }],
      },
      {
        number: 3,
        title: 'Doosri rakat: Surah Al-Kafirun',
        subtitle: 'Pehli ayat suno.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Kafirun (109:1)', ayahKey: '109:1' }],
      },
      {
        number: 4,
        title: 'Sajda-e-Shukr',
        subtitle: 'Salam ke baad sajde mein ja kar shukr ada karo.',
        posture: 'sajda',
        postureHint: 'Peshani turbah par rakh kar shukr ada karo.',
        texts: [
          {
            label: 'Shukr ki Dua',
            arabic: 'الْحَمْدُ لِلَّهِ شُكْرًا شُكْرًا وَحَمْدًا',
            roman: 'Alhamdu lillaahi shukran shukran wa hamdaa',
            urdu: 'سب تعریفیں اللہ کے لیے ہیں، شکر ہے، شکر ہے اور حمد ہے۔',
            comingSoonAudio: true,
          },
        ],
      },
    ],
    voiceAliases: ['shukrana', 'shukr', 'shukar', 'shukria', 'namaz e shukrana', 'namaz e shukr', 'شکرانہ', 'نماز شکرانہ'],
  },

  // 8. Namaz-e-Ziyarat
  {
    id: 'namaz-e-ziyarat',
    name: 'Namaz-e-Ziyarat',
    shortDesc: 'Ziyarat ke baad, 2 rakat',
    rakatLabel: '2 Rakat',
    purpose: 'Ziyarat-e-Rasool (s.a.w.) ya kisi Ma‘sum Imam (a.s.) ki ziyarat parhne ke baad hadiya',
    niyatName: 'Namaz-e-Ziyarat',
    niyatTemplate: '2 rakat Namaz-e-Ziyarat parhta/parhti hun, Qurbatan Ilallah',
    icon: 'mosque',
    steps: [
      {
        number: 1,
        title: 'Wuzu karo',
        subtitle: 'Ziyarat mukammal karne ke baad wuzu ki halat mein Qibla rukh khade ho jao.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
      },
      {
        number: 2,
        title: 'Niyat karo',
        subtitle: 'Us Ma‘sum (a.s.) ke naam hadiye ki niyat karo jinki ziyarat parhi hai.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        isNiyatStep: true,
      },
      {
        number: 3,
        title: 'Pehli rakat mein kya parhna hai',
        subtitle: 'Surah Al-Fatiha aur koi bhi mukammal Surah (maslan Surah Al-Ikhlas) parho. Phir Ruku aur 2 Sajde.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [...FATIHA_BLOCKS.slice(0, 3), ...IKHLAS_BLOCKS.slice(0, 2)],
      },
      {
        number: 4,
        title: 'Doosri rakat mein kya parhna hai',
        subtitle: 'Surah Al-Fatiha aur koi bhi Surah (maslan Surah Al-Kafirun), phir Qunut, Ruku, 2 Sajde, Tashahhud aur Salam.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [...KAFIRUN_BLOCKS.slice(0, 2)],
      },
      {
        number: 5,
        title: 'Salam ke baad',
        subtitle: 'Tasbeehat-e-Hazrat Zahra (s.a.) — 34 dafa Allahu Akbar, 33 dafa Alhamdulillah, 33 dafa Subhanallah — phir apni hajat mango.',
        posture: 'jalsa',
        postureHint: 'Baith kar tasbeehat parho aur dua mango.',
        hajatNote: 'Ab apni hajat apni zuban mein mango',
        texts: [
          {
            label: 'Tasbeehat-e-Zahra (s.a.)',
            arabic: 'اللَّهُ أَكْبَرُ (34) • الْحَمْدُ لِلَّهِ (33) • سُبْحَانَ اللَّهِ (33)',
            roman: 'Allahu Akbar (34) · Alhamdulillah (33) · Subhanallah (33)',
            urdu: 'اللہ اکبر (34 بار) · الحمدللہ (33 بار) · سبحان اللہ (33 بار)',
            hajatPause: true,
            comingSoonAudio: true,
          },
        ],
      },
    ],
    listenSteps: [
      {
        number: 1,
        title: 'Pehli rakat: Surah Al-Fatiha',
        subtitle: 'Ziyarat ke baad niyat karo.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Fatiha (1:1)', ayahKey: '1:1' }],
      },
      {
        number: 2,
        title: 'Surah Al-Ikhlas',
        subtitle: 'Lafz dabao aur awaz suno.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Ikhlas (112:1)', ayahKey: '112:1' }],
      },
      {
        number: 3,
        title: 'Doosri rakat: Surah Al-Kafirun',
        subtitle: 'Lafz dabao aur awaz suno.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Kafirun (109:1)', ayahKey: '109:1' }],
      },
      {
        number: 4,
        title: 'Salam ke baad Tasbeehat',
        subtitle: 'Tasbeehat-e-Zahra (s.a.) parho aur dua mango.',
        posture: 'jalsa',
        postureHint: 'Baith kar tasbeehat parho.',
        hajatNote: 'Ab apni hajat apni zuban mein mango',
        texts: [
          {
            label: 'Tasbeehat-e-Zahra (s.a.)',
            arabic: 'اللَّهُ أَكْبَرُ (34) • الْحَمْدُ لِلَّهِ (33) • سُبْحَانَ اللَّهِ (33)',
            roman: 'Allahu Akbar (34) · Alhamdulillah (33) · Subhanallah (33)',
            urdu: 'اللہ اکبر (34 بار) · الحمدللہ (33 بار) · سبحان اللہ (33 بار)',
            hajatPause: true,
            comingSoonAudio: true,
          },
        ],
      },
    ],
    voiceAliases: ['ziyarat', 'ziarat', 'namaz e ziyarat', 'namaze ziyarat', 'زیارت', 'نماز زیارت'],
  },

  // 9. Namaz-e-Shab (11 rakat)
  {
    id: 'namaz-e-shab',
    name: 'Namaz-e-Shab',
    shortDesc: 'Tahajjud, raat ko 11 rakat',
    rakatLabel: '11 Rakat',
    purpose: 'Raat ki fazilat wali mustahab namaz (Salat-ul-Layl)',
    shortOptionNote: 'Waqt kam ho to sirf Shafa aur Witr, ya sirf 1 rakat Witr bhi parh sakte hain',
    timingNote: 'Waqt: Aadhi raat ke baad se Fajr tak',
    summaryBoxes: [
      { title: '8 rakat', subtitle: '4 namaz, 2-2 rakat karke parho' },
      { title: '2 rakat Shafa', subtitle: 'Namaz-e-Shafa parho' },
      { title: '1 rakat Witr', subtitle: 'Namaz-e-Witr parho' },
    ],
    niyatName: 'Namaz-e-Shab',
    niyatTemplate: 'Namaz-e-Shab parhta/parhti hun, Qurbatan Ilallah',
    icon: 'crescent',
    isNew: true,
    specialMode: 'shab',
    steps: [
      {
        number: 1,
        title: 'Wuzu karo',
        subtitle: 'Mukammal wuzu kar ke pak jagah par Qibla rukh khade ho jao.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
      },
      {
        number: 2,
        title: 'Niyat karo',
        subtitle: 'Niyat dil mein karna hi kaafi hai, zuban se kehna zaroori nahi.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        isNiyatStep: true,
      },
      {
        number: 3,
        title: '8 rakat Nafila, 2, 2 karke',
        subtitle: 'Fajr ki namaz ki tarah 2-2 rakat kar ke 4 namazein (kul 8 rakat) parho. Har rakat mein Surah Al-Fatiha aur koi Surah.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [...FATIHA_BLOCKS.slice(0, 2)],
      },
      {
        number: 4,
        title: '2 rakat Namaz-e-Shafa',
        subtitle: 'Pehli rakat mein Surah Al-Fatiha + Surah An-Nas, doosri rakat mein Surah Al-Fatiha + Surah Al-Falaq parho.',
        posture: 'qiyam',
        postureHint: 'Is mein Qunut nahi hai.',
        texts: [{ label: 'Surah An-Nas (114:1)', ayahKey: '114:1' }, { label: 'Surah Al-Falaq (113:1)', ayahKey: '113:1' }],
      },
      {
        number: 5,
        title: '1 rakat Namaz-e-Witr',
        subtitle: 'Surah Al-Fatiha, phir 3 dafa Surah Al-Ikhlas, phir 1 dafa Surah Al-Falaq aur 1 dafa Surah An-Nas parho.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [...IKHLAS_BLOCKS.slice(0, 2)],
      },
      {
        number: 6,
        title: 'Witr ke Qunut mein 40 momineen ke liye dua',
        subtitle: 'Dono haath utha kar 40 zinda ya marhoom momineen ke liye maghfirat ki dua mango.',
        posture: 'qunut',
        postureHint: 'Haath seene tak uthao, hatheliyan upar.',
        hajatNote: 'Ab apni hajat apni zuban mein mango',
        texts: [
          {
            label: '40 Momineen ke liye Dua',
            arabic: 'اللَّهُمَّ اغْفِرْ لِفُلَانٍ ...',
            roman: 'Allahummagh-fir li-fulaan... (40 momineen ka naam lo ya dil mein sab momineen ke liye dua karo)',
            urdu: 'اے اللہ! فلاں کی مغفرت فرما... (40 مؤمنین و مؤمنات کے لیے مغفرت کی دعا کریں)',
            hajatPause: true,
            comingSoonAudio: true,
          },
        ],
      },
      {
        number: 7,
        title: '70 dafa Astaghfirullah wa atoobu ilayh',
        subtitle: 'Witr ke Qunut mein 70 martaba parho. Neeche counter se ginte jao.',
        posture: 'qunut',
        postureHint: 'Haath utha kar 70 dafa parho.',
        counter: {
          id: 'shab-istighfar',
          label: '70 dafa parho',
          arabic: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
          roman: 'Astaghfirullah wa atoobu ilayh',
          urdu: 'میں اللہ سے معافی مانگتا ہوں اور اسی کی طرف پلٹتا ہوں۔',
          target: 70,
        },
      },
      {
        number: 8,
        title: '7 dafa Haza Maqamul Aaizi bika minan Naar',
        subtitle: 'Witr ke Qunut mein 7 martaba parho.',
        posture: 'qunut',
        postureHint: 'Haath utha kar 7 dafa parho.',
        counter: {
          id: 'shab-aaizi',
          label: '7 dafa parho',
          arabic: 'هَذَا مَقَامُ الْعَائِذِ بِكَ مِنَ النَّارِ',
          roman: 'Haza Maqamul Aaizi bika minan Naar',
          urdu: 'یہ اس شخص کا مقام ہے جو تجھ سے جہنم کی آگ سے پناہ مانگتا ہے۔',
          target: 7,
        },
      },
      {
        number: 9,
        title: '300 dafa Al Afw',
        subtitle: 'Witr ke Qunut mein 300 martaba "Al Afw" parho. Phir Ruku, 2 Sajde, Tashahhud aur Salam.',
        posture: 'qunut',
        postureHint: 'Haath utha kar 300 dafa parho.',
        counter: {
          id: 'shab-afw',
          label: '300 dafa parho',
          arabic: 'الْعَفْوَ',
          roman: 'Al Afw',
          urdu: 'معاف فرما دے۔',
          target: 300,
        },
      },
    ],
    listenSteps: [
      {
        number: 1,
        title: 'Nafila (8 rakat): Al-Fatiha',
        subtitle: '2-2 rakat kar ke 4 namazein parho, haath seedhe neeche khule rakho.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Fatiha (1:1)', ayahKey: '1:1' }],
      },
      {
        number: 2,
        title: 'Shafa (2 rakat): An-Nas',
        subtitle: 'Pehli rakat mein Surah An-Nas parho.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah An-Nas (114:1)', ayahKey: '114:1' }],
      },
      {
        number: 3,
        title: 'Shafa: Al-Falaq',
        subtitle: 'Doosri rakat mein Surah Al-Falaq parho.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Falaq (113:1)', ayahKey: '113:1' }],
      },
      {
        number: 4,
        title: 'Witr (1 rakat): Al-Ikhlas',
        subtitle: 'Surah Al-Fatiha ke baad 3 dafa Surah Al-Ikhlas parho.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Ikhlas (112:1)', ayahKey: '112:1' }],
      },
      {
        number: 5,
        title: 'Witr Qunut: 70 dafa Istighfar',
        subtitle: '40 momineen ke liye dua ke baad 70 dafa Istighfar parho.',
        posture: 'qunut',
        postureHint: 'Haath seene tak uthao.',
        texts: [
          {
            label: '70 dafa',
            arabic: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
            roman: 'Astaghfirullah wa atoobu ilayh',
            urdu: 'میں اللہ سے معافی مانگتا ہوں اور اسی کی طرف پلٹتا ہوں۔',
            comingSoonAudio: true,
          },
        ],
      },
      {
        number: 6,
        title: 'Witr Qunut: 7 dafa Aaizi',
        subtitle: '7 martaba parho.',
        posture: 'qunut',
        postureHint: 'Haath utha kar 7 dafa parho.',
        texts: [
          {
            label: '7 dafa',
            arabic: 'هَذَا مَقَامُ الْعَائِذِ بِكَ مِنَ النَّارِ',
            roman: 'Haza Maqamul Aaizi bika minan Naar',
            urdu: 'یہ اس شخص کا مقام ہے جو تجھ سے آگ سے پناہ مانگتا ہے۔',
            comingSoonAudio: true,
          },
        ],
      },
      {
        number: 7,
        title: 'Witr Qunut: 300 dafa Al Afw',
        subtitle: '300 martaba "Al Afw" parho, phir Ruku aur 2 Sajde.',
        posture: 'qunut',
        postureHint: 'Haath utha kar 300 dafa parho.',
        texts: [
          {
            label: '300 dafa',
            arabic: 'الْعَفْوَ',
            roman: 'Al Afw',
            urdu: 'معاف فرما دے۔',
            comingSoonAudio: true,
          },
        ],
      },
    ],
    voiceAliases: ['shab', 'tahajjud', 'namaz e shab', 'namaze shab', 'witr', 'shafa', 'salat ul layl', 'شب', 'نماز شب', 'تہجد'],
  },

  // 10. Namaz-e-Eid (Eid-ul-Fitr & Eid-ul-Adha)
  {
    id: 'namaz-e-eid',
    name: 'Namaz-e-Eid',
    shortDesc: 'Eid-ul-Fitr aur Eid-ul-Adha, 2 rakat',
    rakatLabel: '2 Rakat',
    purpose: 'Eid-ul-Fitr aur Eid-ul-Adha ki namaz (Ahl-e-Tashayyu tareeqa, Mafatih-ul-Jinan)',
    timingNote: 'Suraj nikalne ke baad se Zohar tak',
    niyatName: 'Namaz-e-Eid-ul-Fitr',
    niyatTemplate: '2 rakat {EID_NAME} parhta/parhti hun, Qurbatan Ilallah',
    icon: 'crescent',
    specialMode: 'eid',
    steps: [
      {
        number: 1,
        title: 'Wuzu karo',
        subtitle: 'Ghusl (mustahab) aur mukammal wuzu kar ke Qibla rukh khade ho jao.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
      },
      {
        number: 2,
        title: 'Niyat karo',
        subtitle: 'Upar se Eid-ul-Fitr ya Eid-ul-Adha chuno — niyat khud badal jayegi.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        isNiyatStep: true,
      },
      {
        number: 3,
        title: 'Pehli rakat: Surah Al-Fatiha aur Surah Al-Aala, phir 5 takbeer, har takbeer ke baad Qunut',
        subtitle: 'Pehli rakat mein Surah Al-Fatiha aur Surah Al-Aala (87) parh kar 5 takbeerein kaho, har takbeer ke baad haath utha kar Qunut parho. Phir Ruku aur 2 Sajde.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [...ALA_SAMPLE_BLOCKS],
      },
      {
        number: 4,
        title: 'Doosri rakat: Surah Al-Fatiha aur Surah Ash-Shams, phir 4 takbeer, har takbeer ke baad Qunut',
        subtitle: 'Doosri rakat mein Surah Al-Fatiha aur Surah Ash-Shams (91) parh kar 4 takbeerein kaho, har takbeer ke baad Qunut parho. Phir Ruku, 2 Sajde, Tashahhud aur Salam.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [...SHAMS_SAMPLE_BLOCKS],
      },
      {
        number: 5,
        title: 'Qunut wali dua (Mafatih-ul-Jinan)',
        subtitle: 'Har takbeer ke baad dono haath utha kar ye Qunut parho:',
        posture: 'qunut',
        postureHint: 'Dono haath seene tak uthao, hatheliyan upar.',
        texts: [
          {
            label: 'Namaz-e-Eid Qunut (Mafatih-ul-Jinan)',
            arabic:
              'اللَّهُمَّ أَهْلَ الْكِبْرِيَاءِ وَالْعَظَمَةِ، وَأَهْلَ الْجُودِ وَالْجَبَرُوتِ، وَأَهْلَ الْعَفْوِ وَالرَّحْمَةِ، وَأَهْلَ التَّقْوَى وَالْمَغْفِرَةِ، أَسْأَلُكَ بِحَقِّ هَذَا الْيَوْمِ الَّذِي جَعَلْتَهُ لِلْمُسْلِمِينَ عِيدًا، وَلِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَآلِهِ ذُخْرًا وَشَرَفًا وَكَرَامَةً وَمَزِيدًا، أَنْ تُصَلِّيَ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ، وَأَنْ تُدْخِلَنِي فِي كُلِّ خَيْرٍ أَدْخَلْتَ فِيهِ مُحَمَّدًا وَآلَ مُحَمَّدٍ، وَأَنْ تُخْرِجَنِي مِنْ كُلِّ سُوءٍ أَخْرَجْتَ مِنْهُ مُحَمَّدًا وَآلَ مُحَمَّدٍ صَلَوَاتُكَ عَلَيْهِ وَعَلَيْهِمْ، اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ مَا سَأَلَكَ مِنْهُ عِبَادُكَ الصَّالِحُونَ، وَأَعُوذُ بِكَ مِمَّا اسْتَعَاذَ مِنْهُ عِبَادُكَ الْمُخْلَصُونَ',
            roman:
              'Allahumma ahlal kibriyaa-i wal ‘azamah, wa ahlal joodi wal jabaroot, wa ahlal ‘afwi war rahmah, wa ahlat taqwaa wal maghfirah. As-aluka bi-haqqi haazal yawmil lazee ja‘altahoo lil-muslimeena ‘eedaa, wa li-Muhammadin sallallaahu ‘alaihi wa aalihi zukhran wa sharafan wa karaamatan wa mazeedaa, an tusalliya ‘alaa Muhammadin wa Aali Muhammad, wa an tudkhilanee fee kulli khairin adkhalta feehi Muhammadan wa Aala Muhammad, wa an tukhrijanee min kulli soo-in akhrajta minhu Muhammadan wa Aala Muhammad salawaatuka ‘alaihi wa ‘alaihim. Allahumma innee as-aluka khaira maa sa-alaka minhu ‘ibaadukas saalihoon, wa a‘oozu bika mimmas ta‘aaza minhu ‘ibaadukal mukhlisoon.',
            urdu:
              'اے اللہ! اے کبریائی اور عظمت والے، اے سخاوت اور قدرت والے، اے درگزر اور رحمت والے، اور اے تقویٰ اور بخشش والے! میں تجھ سے اس دن کے حق کا واسطہ دے کر سوال کرتا ہوں جسے تو نے مسلمانوں کے لیے عید قرار دیا اور حضرت محمدؐ کے لیے ذخیرہ، شرف، عزت اور بلندی کا سبب بنایا، کہ محمدؐ اور آلِ محمدؑ پر درود بھیج، اور مجھے ہر اس بھلائی میں داخل فرما جس میں تو نے محمدؐ اور آلِ محمدؑ کو داخل کیا، اور مجھے ہر اس برائی سے باہر نکال جس سے تو نے محمدؐ اور آلِ محمدؑ کو باہر رکھا۔ اے اللہ! میں تجھ سے وہ خیر مانگتا ہوں جو تیرے نیک بندوں نے مانگی اور اس برائی سے پناہ مانگتا ہوں جس سے تیرے مخلص بندوں نے پناہ مانگی۔',
            comingSoonAudio: true,
          },
        ],
      },
      {
        number: 6,
        title: 'Salam ke baad ki dua',
        subtitle: 'Salam ke baad Tasbeehat-e-Hazrat Zahra (s.a.) aur ye dua parho (Mafatih-ul-Jinan):',
        posture: 'jalsa',
        postureHint: 'Baith kar dua parho.',
        texts: [
          {
            label: 'Salam ke baad ki Dua (Mafatih-ul-Jinan)',
            arabic:
              'اللَّهُمَّ إِنِّي تَوَجَّهْتُ إِلَيْكَ بِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَآلِهِ أَمَامِي، وَعَلِيٍّ مِنْ خَلْفِي، وَأَئِمَّتِي عَنْ يَمِينِي وَشِمَالِي، أَسْتَتِرُ بِهِمْ مِنْ عَذَابِكَ وَسُخْطِكَ، وَأَتَقَرَّبُ إِلَيْكَ زُلْفَى لَا أَجِدُ أَحَدًا أَقْرَبَ إِلَيْكَ مِنْهُمْ، فَهُمْ أَئِمَّتِي فَآمِنْ بِهِمْ خَوْفِي وَاجْعَلْنِي فِي حِرْزٍ مِنْ سُخْطِكَ يَا أَرْحَمَ الرَّاحِمِينَ',
            roman:
              'Allahumma innee tawajjahtu ilaika bi-Muhammadin sallallaahu ‘alaihi wa aalihi amaamee, wa ‘Aliyyin min khalfee, wa a-immatee ‘an yameenee wa shimaalee, astatiru bihim min ‘azaabika wa sukhtika, wa ataqarrabu ilaika zulfaa laa ajidu ahadan aqraba ilaika minhum, fahum a-immatee fa-aamin bihim khawfee waj‘alnee fee hirzin min sukhtika yaa Arhamar Raahimeen.',
            urdu:
              'اے اللہ! میں تیری طرف حضرت محمدؐ کو اپنے آگے، علیؑ کو اپنے پیچھے اور باقی ائمہؑ کو اپنے دائیں اور بائیں رکھ کر متوجہ ہوا ہوں، ان کے ذریعے تیرے عذاب اور غضب سے پناہ چاہتا ہوں اور تیرا قرب طلب کرتا ہوں کیونکہ تیرے نزدیک ان سے زیادہ مقرب کسی کو نہیں پاتا، پس یہی میرے امام ہیں، ان کے طفیل میرے خوف کو امن میں بدل دے اور مجھے اپنے غضب سے محفوظ رکھ، اے سب سے بڑھ کر رحم کرنے والے۔',
            comingSoonAudio: true,
          },
        ],
      },
    ],
    listenSteps: [
      {
        number: 1,
        title: 'Pehli rakat: Surah Al-Aala',
        subtitle: 'Surah Al-Fatiha ke baad Surah Al-Aala parho, phir 5 takbeer aur Qunut.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Al-Aala (87:1)', ayahKey: '87:1' }],
      },
      {
        number: 2,
        title: 'Doosri rakat: Surah Ash-Shams',
        subtitle: 'Surah Al-Fatiha ke baad Surah Ash-Shams parho, phir 4 takbeer aur Qunut.',
        posture: 'qiyam',
        postureHint: 'Haath seedhe neeche khule rakho.',
        texts: [{ label: 'Surah Ash-Shams (91:1)', ayahKey: '91:1' }],
      },
      {
        number: 3,
        title: 'Qunut wali Dua',
        subtitle: 'Har takbeer ke baad dono haath utha kar ye Qunut parho.',
        posture: 'qunut',
        postureHint: 'Dono haath seene tak uthao.',
        texts: [
          {
            label: 'Namaz-e-Eid Qunut',
            arabic: 'اللَّهُمَّ أَهْلَ الْكِبْرِيَاءِ وَالْعَظَمَةِ، وَأَهْلَ الْجُودِ وَالْجَبَرُوتِ، وَأَهْلَ الْعَفْوِ وَالرَّحْمَةِ، وَأَهْلَ التَّقْوَى وَالْمَغْفِرَةِ',
            roman: 'Allahumma ahlal kibriyaa-i wal ‘azamah, wa ahlal joodi wal jabaroot, wa ahlal ‘afwi war rahmah, wa ahlat taqwaa wal maghfirah.',
            urdu: 'اے اللہ! اے کبریائی اور عظمت والے، سخاوت اور قدرت والے، درگزر اور رحمت والے، اور تقویٰ اور بخشش والے۔',
            comingSoonAudio: true,
          },
        ],
      },
      {
        number: 4,
        title: 'Salam ke baad ki Dua',
        subtitle: 'Baith kar Tasbeehat-e-Zahra aur dua parho.',
        posture: 'jalsa',
        postureHint: 'Baith kar dua parho.',
        texts: [
          {
            label: 'Salam ke baad ki Dua',
            arabic: 'اللَّهُمَّ إِنِّي تَوَجَّهْتُ إِلَيْكَ بِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَآلِهِ أَمَامِي',
            roman: 'Allahumma innee tawajjahtu ilaika bi-Muhammadin sallallaahu ‘alaihi wa aalihi amaamee...',
            urdu: 'اے اللہ! میں تیری طرف حضرت محمدؐ کو اپنے آگے رکھ کر متوجہ ہوا ہوں...',
            comingSoonAudio: true,
          },
        ],
      },
    ],
    voiceAliases: ['eid', 'eid ul fitr', 'eid ul adha', 'eid ul azha', 'namaz e eid', 'namaze eid', 'عید', 'نماز عید'],
  },
];

export function buildNamazShareText(namaz: NamazItem, opts?: { mayyat?: string; walid?: string; eidType?: 'Eid-ul-Fitr' | 'Eid-ul-Adha' }): string {
  const niyat = getFormattedNiyat(namaz, opts);
  const lines = [
    namaz.name,
    namaz.shortDesc,
    '',
    'Ye tareeqa Ahl-e-Tashayyu ke mutabiq hai (Mafatih-ul-Jinan)',
    '',
    `Niyat: ${niyat}`,
    namaz.timingNote ? namaz.timingNote : '',
    '',
    ...namaz.steps.map((s) => `${s.number}. ${s.title}`),
    '',
    'Al-Quran Kareem App',
  ].filter(Boolean);
  return lines.join('\n');
}

export function getFormattedNiyat(
  namaz: NamazItem,
  opts?: { mayyat?: string; walid?: string; eidType?: 'Eid-ul-Fitr' | 'Eid-ul-Adha' }
): string {
  if (namaz.specialMode === 'wahshat') {
    const m = opts?.mayyat?.trim() || 'falaan';
    const w = opts?.walid?.trim() || 'falaan';
    return `2 rakat Namaz-e-Wahshat parhta/parhti hun ${m} bin ${w} ke liye, Qurbatan Ilallah`;
  }
  if (namaz.specialMode === 'eid') {
    const eidLabel = opts?.eidType === 'Eid-ul-Adha' ? 'Namaz-e-Eid-ul-Adha' : 'Namaz-e-Eid-ul-Fitr';
    return `2 rakat ${eidLabel} parhta/parhti hun, Qurbatan Ilallah`;
  }
  return namaz.niyatTemplate;
}
