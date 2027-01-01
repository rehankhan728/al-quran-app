import { getHijriDateParts } from '../utils/hijri';

export type KhaasDinType = 'shahadat' | 'wiladat' | 'eid';

export interface KhaasDinAmaalStep {
  title: string;
  detail: string;
  arabic?: string;
  roman?: string;
  urdu?: string;
  reference?: string;
}

export interface KhaasDinItem {
  id: string;
  day: number;
  month: number; // 1 = Muharram, ..., 12 = Zil Hajj
  hijriLabel: string;
  title: string;
  type: KhaasDinType;
  /** True only for 1 Shawwal (Eid-ul-Fitr) & 10 Zil Hajj (Eid-ul-Adha) where Namaz-e-Eid replaces Namaz-e-Hajat */
  usesNamazEid?: boolean;
  aboutUrdu: string;
  ziyaratId: string;
  ziyaratLabel: string;
  ziyaratSubtitle: string;
  aamaalSubtitle: string;
  aamaalSteps: KhaasDinAmaalStep[];
  /** Honest flag when Mafatih-ul-Jinan does not list a standalone unique Arabic dua for this specific date */
  noStandaloneMafatihDua?: boolean;
}

export interface UpcomingKhaasDin {
  occasion: KhaasDinItem;
  daysLeft: number;
  isToday: boolean;
}

export const KHAAS_DIN_LIST: KhaasDinItem[] = [
  {
    id: 'ashura',
    day: 10,
    month: 1,
    hijriLabel: '10 Muharram',
    title: 'Shahadat-e-Imam Hussain (a.s), Ashura',
    type: 'shahadat',
    aboutUrdu:
      '10 محرم الحرام اسلامی تاریخ کا سب سے غمگین دن ہے، جسے یومِ عاشور کہا جاتا ہے۔ 61 ہجری میں کربلا کے میدان میں نواسۂ رسول حضرت امام حسین علیہ السلام نے دینِ اسلام اور حق و انصاف کی بقا کے لیے اپنے خاندان اور وفادار اصحاب کے ساتھ عظیم قربانی پیش کی۔ یہ دن ہمیں صبر، قربانی اور باطل کے خلاف حق کا ساتھ دینے کا درس دیتا ہے۔',
    ziyaratId: 'ziyarat-e-ashura',
    ziyaratLabel: 'Ziyarat',
    ziyaratSubtitle: 'Ziyarat-e-Ashura (Imam Hussain a.s) parhein',
    aamaalSubtitle: 'Ashura ke aamaal, ziyarat aur azadari',
    aamaalSteps: [
      {
        title: 'Ziyarat-e-Ashura parhein',
        detail: 'Mafatih-ul-Jinan ke mutabiq din ke aamaal mein Ziyarat-e-Ashura parh kar Imam Hussain (a.s) aur Shuhada-e-Karbala par salam bhejein.',
        arabic: 'السَّلَامُ عَلَيْكَ يَا أَبَا عَبْدِ اللَّهِ، السَّلَامُ عَلَيْكَ يَا بْنَ رَسُولِ اللَّهِ',
        roman: 'As-salaamu ‘alaika yaa Abaa ‘Abdillaah, as-salaamu ‘alaika yabna Rasoolillaah.',
        urdu: 'سلام ہو آپ پر اے ابا عبداللہؑ! سلام ہو آپ پر اے رسولِ خداﷺ کے فرزند!',
        reference: 'Mafatih-ul-Jinan',
      },
      {
        title: 'Faaqa aur gham ka izhar',
        detail: 'Zawaal (Dopehar) tak khane peene aur dunyawi kaamon se parhez karein (roze ki niyat ke baghair faaqa), phir sada khana ya pani se iftar karein.',
      },
      {
        title: 'Majlis aur azadari',
        detail: 'Momineen ko ta‘ziyat pesh karein, Waqia-e-Karbala sunein aur Imam Hussain (a.s) ke gham mein girya aur dua karein.',
      },
    ],
  },
  {
    id: 'arbaeen',
    day: 20,
    month: 2,
    hijriLabel: '20 Safar',
    title: 'Arbaeen-e-Imam Hussain (a.s)',
    type: 'shahadat',
    aboutUrdu:
      '20 صفر کو حضرت امام حسین علیہ السلام کی شہادت کا چہلم (اربعین) منایا جاتا ہے۔ اس دن جابر بن عبداللہ انصاریؓ اور اسیرانِ کربلا کی واپسی کی یاد تازہ کی جاتی ہے جو سید الشہداء کے مزار پر حاضر ہوئے تھے۔ امام حسن عسکری علیہ السلام کے فرمان کے مطابق زیارتِ اربعین مومن کی نشانیوں میں سے ایک ہے۔',
    ziyaratId: 'ziyarat-e-waritha',
    ziyaratLabel: 'Ziyarat',
    ziyaratSubtitle: 'Imam Hussain (a.s) ki ziyarat parhein',
    aamaalSubtitle: 'Ziyarat-e-Arbaeen aur azadari ki tayyari',
    aamaalSteps: [
      {
        title: 'Ziyarat-e-Imam Hussain (a.s)',
        detail: 'Mafatih-ul-Jinan mein 20 Safar ko Imam Hussain (a.s) ki Ziyarat parhne ki khaas takeed hai.',
        arabic: 'السَّلَامُ عَلَى وَلِيِّ اللَّهِ وَحَبِيبِهِ، السَّلَامُ عَلَى خَلِيلِ اللَّهِ وَنَجِيبِهِ',
        roman: 'As-salaamu ‘alaa waliyyillaahi wa habeebih, as-salaamu ‘alaa khaleelillaahi wa najeeebih.',
        urdu: 'سلام ہو اللہ کے ولی اور اس کے حبیب پر، سلام ہو اللہ کے خلیل اور اس کے برگزیدہ بندے پر۔',
        reference: 'Mafatih-ul-Jinan (Ziyarat-e-Arbaeen aaghaz)',
      },
      {
        title: 'Namaz-e-Ziyarat aur Dua',
        detail: 'Ziyarat ke baad 2 rakat Namaz-e-Ziyarat ada karein aur maghfirat aur qabooliyat ki dua karein.',
      },
      {
        title: 'Azadari aur nazar-o-niyaz',
        detail: 'Ghar mein majlis aur momineen ki khidmat/niyaz ka ehtamam karein aur Imam-e-Zamana (a.t.f.s) ki salamat aur zahoor ke liye dua karein.',
      },
    ],
  },
  {
    id: '28-safar',
    day: 28,
    month: 2,
    hijriLabel: '28 Safar',
    title: 'Shahadat-e-Rasool Allah (s.a.w.w) aur Imam Hasan (a.s)',
    type: 'shahadat',
    aboutUrdu:
      '28 صفر کو سرکارِ دو عالم حضرت محمد مصطفیٰ صلی اللہ علیہ وآلہ وسلم کا یومِ رحلت اور نواسۂ رسول حضرت امام حسن مجتبیٰ علیہ السلام کی شہادت کا دن ہے۔ یہ پورا عالمِ اسلام کے لیے نہایت غم اور ادب کا دن ہے۔ اس دن درود و سلام، قرآن کی تلاوت اور دونوں عظیم ہستیوں کی زیارت پڑھنا بہت باعثِ اجر ہے۔',
    ziyaratId: 'salam-roza-e-rasool',
    ziyaratLabel: 'Ziyarat',
    ziyaratSubtitle: 'Rasool Allah (s.a.w.w) par salam aur ziyarat',
    aamaalSubtitle: 'Salam, darood, ziyarat aur majlis',
    aamaalSteps: [
      {
        title: 'Ghusl aur Ziyarat-e-Rasool Allah (s.a.w.w)',
        detail: 'Mafatih-ul-Jinan ke mutabiq 28 Safar ko ghusl kar ke Rasool-e-Khuda (s.a.w.w) ki ziyarat door ya qareeb se parhein.',
        arabic: 'السَّلَامُ عَلَيْكَ يَا رَسُولَ اللَّهِ، السَّلَامُ عَلَيْكَ يَا نَبِيَّ اللَّهِ',
        roman: 'As-salaamu ‘alaika yaa Rasoolallaah, as-salaamu ‘alaika yaa Nabiyyallaah.',
        urdu: 'سلام ہو آپ پر اے اللہ کے رسولﷺ! سلام ہو آپ پر اے اللہ کے نبیﷺ!',
        reference: 'Mafatih-ul-Jinan',
      },
      {
        title: 'Kasrat se Salawat',
        detail: 'Is din Rasool Allah (s.a.w.w) aur un ki Ahl-e-Bait (a.s) par zyada se zyada darood bhejein.',
        arabic: 'اَللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ',
        roman: 'Allahumma salli ‘alaa Muhammadin wa Aali Muhammad',
        urdu: 'اے اللہ! حضرت محمدؐ اور ان کی آلؑ پر درود بھیج۔',
      },
      {
        title: 'Imam Hasan Mujtaba (a.s) ko yaad karein',
        detail: 'Majlis aur Quran khwani ka ehtamam karein aur Imam Hasan (a.s) ki seerat aur sabr ko yaad karein.',
      },
    ],
  },
  {
    id: '8-rabi-ul-awwal',
    day: 8,
    month: 3,
    hijriLabel: '8 Rabi-ul-Awwal',
    title: 'Shahadat-e-Imam Hasan Askari (a.s)',
    type: 'shahadat',
    aboutUrdu:
      '8 ربیع الاول کو گیارہویں امام حضرت امام حسن عسکری علیہ السلام کی شہادت ہوئی، اور اسی دن بارہویں امام حضرت امام مہدی علیہ السلام کی امامت کا آغاز ہوا۔ اس دن امام حسن عسکری علیہ السلام کی زیارت پڑھنا اور امامِ زمانہ (عج) سے عہدِ تجدید اور سلامتی کی دعا کرنا بہت مستحب ہے۔',
    ziyaratId: 'ziyarat-aale-yasin',
    ziyaratLabel: 'Ziyarat',
    ziyaratSubtitle: 'Ziyarat-e-Aale-Yasin aur Imam-e-Zamana (a.s) ki ziyarat',
    aamaalSubtitle: 'Imam Hasan Askari (a.s) aur Imam-e-Zamana (a.s) ke aamaal',
    aamaalSteps: [
      {
        title: 'Dua-e-Faraj parhein',
        detail: 'Imam-e-Zamana (a.t.f.s) ki imamat ke aaghaz ke din un ki hifazat aur zahoor ke liye Dua-e-Faraj parhein.',
        arabic: 'اللَّهُمَّ كُنْ لِوَلِيِّكَ الْحُجَّةِ بْنِ الْحَسَنِ صَلَوَاتُكَ عَلَيْهِ وَعَلَى آبَائِهِ فِي هَذِهِ السَّاعَةِ وَفِي كُلِّ سَاعَةٍ',
        roman: 'Allahumma kun li-waliyyikal Hujjatibnil Hasan, salawaatuka ‘alaihi wa ‘alaa aabaa-ihi, fee haazihis saa‘ati wa fee kulli saa‘ah.',
        urdu: 'اے اللہ! اپنے ولی حجت ابن الحسنؑ کا اس گھڑی اور ہر گھڑی سرپرست اور نگہبان بن جا۔',
        reference: 'Mafatih-ul-Jinan',
      },
      {
        title: 'Ziyarat aur ta‘ziyat',
        detail: 'Imam Hasan Askari (a.s) ki shahadat par Imam-e-Zamana (a.t.f.s) ki khidmat mein ta‘ziyat pesh karein aur Ziyarat-e-Aale-Yasin parhein.',
      },
    ],
  },
  {
    id: '17-rabi-ul-awwal',
    day: 17,
    month: 3,
    hijriLabel: '17 Rabi-ul-Awwal',
    title: 'Wiladat-e-Rasool Allah (s.a.w.w) aur Imam Jafar Sadiq (a.s)',
    type: 'wiladat',
    aboutUrdu:
      '17 ربیع الاول کا بابرکت دن دو عظیم ولادتوں کا دن ہے: رحمت للعالمین حضرت محمد مصطفیٰ صلی اللہ علیہ وآلہ وسلم اور چھٹے امام حضرت امام جعفر صادق علیہ السلام۔ مفاتیح الجنان کے مطابق یہ سال کے بہترین اور بابرکت ایام میں سے ہے جس میں روزہ، غسل، درود اور خوشی کے اعمال بیان ہوئے ہیں۔',
    ziyaratId: 'salam-roza-e-rasool',
    ziyaratLabel: 'Ziyarat',
    ziyaratSubtitle: 'Rasool Allah (s.a.w.w) ki ziyarat aur salam parhein',
    aamaalSubtitle: 'Ghusl, roza, 2 rakat namaz aur 1000 Salawat',
    aamaalSteps: [
      {
        title: 'Ghusl aur Roza',
        detail: 'Is din ghusl karna aur roza rakhna nihayat ba-barkat hai (1 saal ke roze ke barabar sawab bayan hua hai).',
      },
      {
        title: '1000 dafa Salawat',
        detail: 'Mafatih-ul-Jinan ke mutabiq 17 Rabi-ul-Awwal ko hazar dafa ya hasb-e-taufeeq Salawat parhein.',
        arabic: 'اَللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ',
        roman: 'Allahumma salli ‘alaa Muhammadin wa Aali Muhammad',
        urdu: 'اے اللہ! حضرت محمدؐ اور ان کی آلؑ پر درود بھیج۔',
        reference: 'Mafatih-ul-Jinan',
      },
      {
        title: '2 Rakat Khaas Namaz (Chasht ke waqt)',
        detail: 'Har rakat mein Surah Al-Fatiha ke baad 10 dafa Surah Al-Qadr aur 10 dafa Surah Al-Ikhlas parhein.',
      },
      {
        title: 'Sadqa aur Khushi',
        detail: 'Momineen ko khana khilayein, sadqa dein aur aapas mein khushiyan baantein.',
      },
    ],
  },
  {
    id: '13-rajab',
    day: 13,
    month: 7,
    hijriLabel: '13 Rajab',
    title: 'Wiladat-e-Imam Ali (a.s)',
    type: 'wiladat',
    aboutUrdu:
      '13 رجب المرجب کو امیر المؤمنین حضرت علی ابن ابی طالب علیہ السلام کی ولادتِ باسعادت خانۂ کعبہ کے اندر ہوئی۔ یہ دن ایامِ بیض (13، 14 اور 15 رجب) کا پہلا دن بھی ہے۔ اس مبارک موقع پر روزہ رکھنا، غسل کرنا، درود پڑھنا اور مومنین کو مبارکباد دینا بہت مستحب ہے۔',
    ziyaratId: 'ziyarat-e-waritha',
    ziyaratLabel: 'Ziyarat',
    ziyaratSubtitle: 'Ahl-e-Bait (a.s) ki ziyarat parhein',
    aamaalSubtitle: 'Ayyam-e-Beez ka roza, darood aur Rajab ki dua',
    aamaalSteps: [
      {
        title: 'Ayyam-e-Beez ka Roza',
        detail: '13, 14 aur 15 Rajab ko roza rakhna Mafatih-ul-Jinan mein behad fazilat wala amal bataya gaya hai.',
      },
      {
        title: 'Rajab ki Rozana Dua',
        detail: 'Har wajib namaz ke baad ye mashhoor Rajab ki dua parhein:',
        arabic: 'يَا مَنْ أَرْجُوهُ لِكُلِّ خَيْرٍ، وَآمَنُ سَخَطَهُ عِنْدَ كُلِّ شَرٍّ',
        roman: 'Yaa man arjoohu li-kulli khair, wa aamanu sakhaatahu ‘inda kulli sharr.',
        urdu: 'اے وہ ذات جس سے میں ہر بھلائی کی امید رکھتا ہوں اور ہر برائی کے وقت اس کے غضب سے پناہ چاہتا ہوں۔',
        reference: 'Mafatih-ul-Jinan',
      },
      {
        title: 'Salawat aur Sadqa',
        detail: 'Imam Ali (a.s) ki mohabbat aur khushi mein darood bhejein, sadqa dein aur logon ki madad karein.',
      },
    ],
  },
  {
    id: '25-rajab',
    day: 25,
    month: 7,
    hijriLabel: '25 Rajab',
    title: 'Shahadat-e-Imam Musa Kazim (a.s)',
    type: 'shahadat',
    aboutUrdu:
      '25 رجب المرجب کو ساتویں امام حضرت امام موسیٰ کاظم علیہ السلام کی شہادت ہوئی۔ آپؑ نے ظلم کے خلاف حق کا پرچم بلند رکھا اور طویل عرصے تک قید خانے میں صبر اور عبادت کی بے مثال تاریخ رقم کی۔ آپؑ کو باب الحوائج بھی کہا جاتا ہے اور آج کے دن آپؑ کی زیارت اور توسل پڑھنا بہت بابرکت ہے۔',
    ziyaratId: 'ziyarat-e-waritha',
    ziyaratLabel: 'Ziyarat',
    ziyaratSubtitle: 'Us Imam (a.s) ki ziyarat parhein',
    aamaalSubtitle: 'Namaz, darood aur azadari ki tayyari',
    aamaalSteps: [
      {
        title: 'Salam aur Ziyarat-e-Imam Musa Kazim (a.s)',
        detail: 'Qibla rukh (Kazmain ki taraf dhyan kar ke) Imam Musa Kazim (a.s) par salam bhejein.',
        arabic: 'السَّلَامُ عَلَيْكَ يَا بَابَ الْحَوَائِجِ، السَّلَامُ عَلَيْكَ يَا مُوسَى بْنَ جَعْفَرٍ الْكَاظِمَ',
        roman: 'As-salaamu ‘alaika yaa Baabal Hawaa-ij, as-salaamu ‘alaika yaa Moosabna Ja‘faril Kaazim.',
        urdu: 'سلام ہو آپ پر اے حاجتوں کے دروازے! سلام ہو آپ پر اے موسیٰ بن جعفر کاظمؑ!',
        reference: 'Mafatih-ul-Jinan',
      },
      {
        title: 'Rajab ki Dua (Ya Man Arjuhu)',
        detail: 'Namaz ke baad Mafatih-ul-Jinan ki mashhoor Rajab dua parhein:',
        arabic: 'يَا مَنْ أَرْجُوهُ لِكُلِّ خَيْرٍ، وَآمَنُ سَخَطَهُ عِنْدَ كُلِّ شَرٍّ، يَا مَنْ يُعْطِي الْكَثِيرَ بِالْقَلِيلِ، يَا مَنْ يُعْطِي مَنْ سَأَلَهُ، يَا مَنْ يُعْطِي مَنْ لَمْ يَسْأَلْهُ وَمَنْ لَمْ يَعْرِفْهُ تَحَنُّناً مِنْهُ وَرَحْمَةً',
        roman: 'Yaa man arjoohu li-kulli khair, wa aamanu sakhaatahu ‘inda kulli sharr, yaa man yu‘til katheera bil-qaleel, yaa man yu‘tee man sa-alah, yaa man yu‘tee man lam yas-alhu wa man lam ya‘rifhu tahannunan minhu wa rahmah.',
        urdu: 'اے وہ جس سے میں ہر خیر کی امید رکھتا ہوں اور ہر شر کے وقت اس کے غضب سے امان چاہتا ہوں، اے وہ جو تھوڑے کے بدلے بہت عطا کرتا ہے، اے مانگنے والے کو دینے والے، اور اے مہربانی و رحمت سے نہ مانگنے والے اور نہ پہچاننے والے کو بھی عطا کرنے والے۔',
        reference: 'Mafatih-ul-Jinan',
      },
      {
        title: 'Roza aur Azadari',
        detail: 'Rajab ka roza rakhna aur Imam Musa Kazim (a.s) ke sabr ko yaad kar ke majlis aur dua-e-tawassul ka ehtamam karein.',
      },
    ],
  },
  {
    id: '27-rajab',
    day: 27,
    month: 7,
    hijriLabel: '27 Rajab',
    title: "Mab'as",
    type: 'wiladat',
    aboutUrdu:
      '27 رجب یومِ مبعث ہے جب اللہ تعالیٰ نے حضرت محمد مصطفیٰ صلی اللہ علیہ وآلہ وسلم کو پہلی وحی نازل فرما کر اعلانِ نبوت کا شرف بخشا۔ یہ دن انسانیت کے لیے ہدایت اور روشنی کا آغاز ہے۔ مفاتیح الجنان کے مطابق سال کے جن چار دنوں میں روزہ رکھنے کی سب سے زیادہ فضیلت ہے ان میں یومِ مبعث بھی شامل ہے۔',
    ziyaratId: 'salam-roza-e-rasool',
    ziyaratLabel: 'Ziyarat',
    ziyaratSubtitle: 'Rasool Allah (s.a.w.w) ki ziyarat parhein',
    aamaalSubtitle: 'Ghusl, roza, kasrat se Salawat aur dua',
    aamaalSteps: [
      {
        title: 'Ghusl aur Roza',
        detail: 'Yum-e-Mab‘as ko ghusl karna aur roza rakhna 70 saal ke roze ke barabar sawab rakhta hai (Mafatih-ul-Jinan).',
      },
      {
        title: 'Kasrat se Salawat',
        detail: 'Is din Rasool Allah (s.a.w.w) aur un ki Ahl-e-Bait (a.s) par kasrat se Salawat parhein.',
        arabic: 'اَللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ',
        roman: 'Allahumma salli ‘alaa Muhammadin wa Aali Muhammad',
        urdu: 'اے اللہ! حضرت محمدؐ اور ان کی آلؑ پر درود بھیج۔',
      },
      {
        title: 'Surah Al-Alaq aur Rajab ki Dua',
        detail: 'Pehli wahi ki yaad mein Surah Al-Alaq ki tilawat karein aur Rajab ki rozana dua “Yaa man arjoohu li-kulli khair...” parhein.',
      },
    ],
  },
  {
    id: '3-shaban',
    day: 3,
    month: 8,
    hijriLabel: '3 Shaban',
    title: 'Wiladat-e-Imam Hussain (a.s)',
    type: 'wiladat',
    aboutUrdu:
      '3 شعبان المعظم کو سید الشہداء حضرت امام حسین علیہ السلام کی ولادتِ باسعادت مدینہ منورہ میں ہوئی۔ یہ نہایت بابرکت اور خوشی کا دن ہے۔ اس دن روزہ رکھنا، امام حسین علیہ السلام کی زیارت پڑھنا اور دعا و درود کا اہتمام کرنا مستحب ہے۔',
    ziyaratId: 'ziyarat-e-ashura',
    ziyaratLabel: 'Ziyarat',
    ziyaratSubtitle: 'Imam Hussain (a.s) ki ziyarat parhein',
    aamaalSubtitle: 'Roza, ziyarat aur 3 Shaban ki ibadat',
    aamaalSteps: [
      {
        title: 'Roza aur Shukr',
        detail: '3 Shaban ko roza rakhna aur Allah ka shukr ada karna Mafatih-ul-Jinan mein mustahab bataya gaya hai.',
      },
      {
        title: 'Imam Hussain (a.s) ki Ziyarat aur Salawat',
        detail: 'Ziyarat-e-Ashura ya Imam Hussain (a.s) par salam bhejein aur Salawat parhein.',
        arabic: 'السَّلَامُ عَلَيْكَ يَا أَبَا عَبْدِ اللَّهِ',
        roman: 'As-salaamu ‘alaika yaa Abaa ‘Abdillaah.',
        urdu: 'سلام ہو آپ پر اے ابا عبداللہؑ!',
        reference: 'Mafatih-ul-Jinan',
      },
    ],
  },
  {
    id: '4-shaban',
    day: 4,
    month: 8,
    hijriLabel: '4 Shaban',
    title: 'Wiladat-e-Hazrat Abbas (a.s)',
    type: 'wiladat',
    aboutUrdu:
      '4 شعبان المعظم کو علمدارِ کربلا حضرت عباس بن علی علیہ السلام (قمرِ بنی ہاشم) کی ولادت کا دن ہے۔ آپؑ وفا، بہادری، ادب اور قربانی کی روشن مثال ہیں۔ اس دن درود و سلام، صدقہ اور دعا کے ذریعے اللہ تعالیٰ سے ثابت قدمی اور حاجت کی توفیق مانگنی چاہیے۔',
    ziyaratId: 'ziyarat-e-ashura',
    ziyaratLabel: 'Ziyarat',
    ziyaratSubtitle: 'Imam Hussain (a.s) aur Shuhada-e-Karbala ki ziyarat',
    aamaalSubtitle: 'Salawat, sadqa aur wafa ki dua',
    noStandaloneMafatihDua: true,
    aamaalSteps: [
      {
        title: 'Aam Mustahab Aamaal (Salawat & Sadqa)',
        detail: 'Mafatih-ul-Jinan mein 4 Shaban ke liye koi alag makhsoos Arabic dua nahi likhi gayi hai; is liye is din kasrat se Salawat, sadqa, shukr aur Ahl-e-Bait (a.s) ke naam khairat karein.',
        arabic: 'اَللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ',
        roman: 'Allahumma salli ‘alaa Muhammadin wa Aali Muhammad',
        urdu: 'اے اللہ! حضرت محمدؐ اور ان کی آلؑ پر درود بھیج۔',
      },
      {
        title: 'Ziyarat aur Dua-e-Hajat',
        detail: 'Ahl-e-Bait (a.s) ki khidmat mein salam pesh karein aur apni jaiz hajat ke liye 2 rakat Namaz-e-Hajat parhein.',
      },
    ],
  },
  {
    id: '15-shaban',
    day: 15,
    month: 8,
    hijriLabel: '15 Shaban',
    title: 'Wiladat-e-Imam Mahdi (a.s)',
    type: 'wiladat',
    aboutUrdu:
      '15 شعبان المعظم بارہویں امام حضرت امام مہدی علیہ السلام (عجل اللہ تعالیٰ فرجہ الشریف) کی ولادت کا عظیم دن ہے۔ اس کی رات (شبِ برات) شبِ قدر کے بعد سب سے افضل راتوں میں شمار ہوتی ہے۔ اس موقع پر زیارتِ امام حسینؑ، دعائے فرج، دعائے کمیل اور عبادت کا بہت بڑا اجر ہے۔',
    ziyaratId: 'ziyarat-aale-yasin',
    ziyaratLabel: 'Ziyarat',
    ziyaratSubtitle: 'Ziyarat-e-Aale-Yasin (Imam Mahdi a.s) parhein',
    aamaalSubtitle: 'Ghusl, Dua-e-Faraj, Ziyarat aur shab-bedari',
    aamaalSteps: [
      {
        title: 'Ghusl aur Ibadat',
        detail: '15 Shaban ki raat ghusl karein aur namaz, Quran aur dua mein shab-bedari (ihya) karein.',
      },
      {
        title: 'Imam Mahdi (a.s) ke liye Dua-e-Faraj',
        detail: 'Imam-e-Zamana (a.t.f.s) ki salamti aur jald zahoor ke liye Dua-e-Faraj parhein:',
        arabic: 'اللَّهُمَّ كُنْ لِوَلِيِّكَ الْحُجَّةِ بْنِ الْحَسَنِ صَلَوَاتُكَ عَلَيْهِ وَعَلَى آبَائِهِ فِي هَذِهِ السَّاعَةِ وَفِي كُلِّ سَاعَةٍ وَلِيًّا وَحَافِظًا وَقَائِدًا وَنَاصِرًا وَدَلِيلًا وَعَيْنًا',
        roman: 'Allahumma kun li-waliyyikal Hujjatibnil Hasan, salawaatuka ‘alaihi wa ‘alaa aabaa-ihi, fee haazihis saa‘ati wa fee kulli saa‘ah, waliyyan wa haafizan wa qaa-idan wa naasiran wa daleelan wa ‘ainaa.',
        urdu: 'اے اللہ! اپنے ولی حجت ابن الحسنؑ کا اس گھڑی اور ہر گھڑی سرپرست، محافظ، رہبر، مددگار، رہنما اور نگہبان بن جا۔',
        reference: 'Mafatih-ul-Jinan',
      },
      {
        title: 'Ziyarat-e-Imam Hussain (a.s) aur Tasbeehat',
        detail: 'Mafatih-ul-Jinan mein 15 Shaban ki raat Imam Hussain (a.s) ki ziyarat aur 100-100 dafa Subhanallah, Alhamdulillah, Allahu Akbar, La ilaha illallah parhne ki takeed hai.',
      },
    ],
  },
  {
    id: '21-ramzan',
    day: 21,
    month: 9,
    hijriLabel: '21 Ramzan',
    title: 'Shahadat-e-Imam Ali (a.s)',
    type: 'shahadat',
    aboutUrdu:
      '21 رمضان المبارک کو امیر المؤمنین حضرت علی ابن ابی طالب علیہ السلام کی شہادت ہوئی، جب آپؑ کو مسجدِ کوفہ میں حالتِ نماز میں زہر آلود تلوار سے ضربت لگائی گئی تھی۔ اس کی رات اکیسویں شبِ قدر بھی ہوتی ہے، اس لیے توبہ، استغفار، قرآن اور گریہ و زاری کے لیے یہ نہایت اہم دن ہے۔',
    ziyaratId: 'ziyarat-e-waritha',
    ziyaratLabel: 'Ziyarat',
    ziyaratSubtitle: 'Ziyarat aur Ahl-e-Bait (a.s) par salam',
    aamaalSubtitle: 'Shab-e-Qadr aamaal, istighfar aur azadari',
    aamaalSteps: [
      {
        title: 'Shab-e-Qadr aur Maghfirat ke Aamaal',
        detail: '21 Ramzan ki raat ghusl, 2 rakat namaz, Quran sar par rakh kar dua aur kasrat se Astaghfirullah parhein.',
        arabic: 'أَسْتَغْفِرُ اللَّهَ رَبِّي وَأَتُوبُ إِلَيْهِ',
        roman: 'Astaghfirullaaha rabbee wa atoobu ilaih',
        urdu: 'میں اللہ اپنے رب سے معافی مانگتا ہوں اور اسی کی طرف توبہ کرتا ہوں۔',
      },
      {
        title: '21 Ramzan ki Dua',
        detail: 'Mafatih-ul-Jinan ke mutabiq 21 Ramzan ki rozana dua parhein aur Imam Ali (a.s) ki shahadat ko yaad karein.',
      },
      {
        title: 'Azadari aur Sadqa',
        detail: 'Yateemon, zarooratmandon aur miskino ki madad karein jaisa ke Maula Ali (a.s) ka tareeqa tha.',
      },
    ],
  },
  {
    id: 'eid-ul-fitr',
    day: 1,
    month: 10,
    hijriLabel: '1 Shawwal',
    title: 'Eid-ul-Fitr',
    type: 'eid',
    usesNamazEid: true,
    aboutUrdu:
      'یکم شوال کو عید الفطر منائی جاتی ہے جو رمضان المبارک کے روزوں کی تکمیل پر اللہ تعالیٰ کا خاص انعام ہے۔ اس دن نمازِ عید سے پہلے فطرانہ ادا کرنا واجب ہے، اور غسل کرنا، اچھے کپڑے پہننا، تکبیرات پڑھنا اور اہلِ خانہ اور مومنین کے ساتھ خوشیاں بانٹنا مستحب ہے۔',
    ziyaratId: 'salam-roza-e-rasool',
    ziyaratLabel: 'Ziyarat',
    ziyaratSubtitle: 'Salam aur shukrana ada karein',
    aamaalSubtitle: 'Ghusl, Fitrana, Takbeerat aur Namaz-e-Eid',
    aamaalSteps: [
      {
        title: 'Ghusl aur Fitra ada karein',
        detail: 'Namaz-e-Eid se pehle ghusl karein, khushbu lagayein aur wajib Fitrana (sadqa-e-fitr) ada karein.',
      },
      {
        title: 'Eid ki Takbeerat',
        detail: 'Maghrib, Isha, Fajr aur Namaz-e-Eid ke baad ye takbeerat parhein (Mafatih-ul-Jinan):',
        arabic: 'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ لَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ وَلِلَّهِ الْحَمْدُ',
        roman: 'Allahu Akbar Allahu Akbar, laa ilaaha illallaahu wallaahu Akbar, Allahu Akbar wa lillaahil hamd.',
        urdu: 'اللہ سب سے بڑا ہے، اللہ سب سے بڑا ہے، اللہ کے سوا کوئی معبود نہیں اور اللہ سب سے بڑا ہے، تمام تعریفیں اللہ ہی کے لیے ہیں۔',
        reference: 'Mafatih-ul-Jinan',
      },
      {
        title: '2 Rakat Namaz-e-Eid-ul-Fitr',
        detail: 'Neeche diye gaye button se Namaz-e-Eid ka mukammal Ahl-e-Tashayyu tareeqa aur Mafatih Qunut parhein.',
      },
    ],
  },
  {
    id: '25-shawwal',
    day: 25,
    month: 10,
    hijriLabel: '25 Shawwal',
    title: 'Shahadat-e-Imam Jafar Sadiq (a.s)',
    type: 'shahadat',
    aboutUrdu:
      '25 شوال المکرم کو چھٹے امام حضرت امام جعفر صادق علیہ السلام کی شہادت ہوئی۔ آپؑ نے دینِ اسلام، علم اور فقہِ جعفری کی بنیادیں مضبوط فرمائیں اور ہزاروں شاگردوں کی تربیت کی۔ آج کے دن آپؑ کی زیارت پڑھنا اور مجالسِ عزا میں شرکت کرنا بہت باعثِ برکت ہے۔',
    ziyaratId: 'salam-roza-e-rasool',
    ziyaratLabel: 'Ziyarat',
    ziyaratSubtitle: 'Imam Jafar Sadiq (a.s) aur Madina par salam',
    aamaalSubtitle: 'Ziyarat, salawat aur ilm-o-azadari',
    aamaalSteps: [
      {
        title: 'Salam aur Ziyarat-e-Imam Jafar Sadiq (a.s)',
        detail: 'Madina-e-Munawwara (Jannat-ul-Baqi) ki taraf rukh kar ke Imam Sadiq (a.s) par salam bhejein.',
        arabic: 'السَّلَامُ عَلَيْكَ يَا أَبَا عَبْدِ اللَّهِ جَعْفَرَ بْنَ مُحَمَّدٍ الصَّادِقَ',
        roman: 'As-salaamu ‘alaika yaa Abaa ‘Abdillaahi Ja‘farabna Muhammadinis Saadiq.',
        urdu: 'سلام ہو آپ پر اے ابا عبداللہ جعفر بن محمد صادقؑ!',
        reference: 'Mafatih-ul-Jinan',
      },
      {
        title: 'Majlis aur Dua',
        detail: 'Imam Sadiq (a.s) ki shahadat par majlis karein aur ilm, iman aur sabit qadmi ki dua maangein.',
      },
    ],
  },
  {
    id: 'eid-ul-adha',
    day: 10,
    month: 12,
    hijriLabel: '10 Zil Hajj',
    title: 'Eid-ul-Adha',
    type: 'eid',
    usesNamazEid: true,
    aboutUrdu:
      '10 ذوالحجہ کو عید الاضحیٰ حضرت ابراہیم علیہ السلام اور حضرت اسماعیل علیہ السلام کی عظیم قربانی کی یاد میں منائی جاتی ہے۔ یہ دن اللہ کے حکم پر مکمل تسلیم و رضا اور ایثار کا پیغام دیتا ہے۔ اس دن غسل کرنا، نمازِ عید پڑھنا، قربانی اور غربا کی مدد کرنا بہت فضیلت رکھتا ہے۔',
    ziyaratId: 'salam-roza-e-rasool',
    ziyaratLabel: 'Ziyarat',
    ziyaratSubtitle: 'Salam aur shukrana ada karein',
    aamaalSubtitle: 'Ghusl, Takbeerat, Qurbani aur Namaz-e-Eid',
    aamaalSteps: [
      {
        title: 'Ghusl aur Namaz-e-Eid ki tayyari',
        detail: 'Saaf suthre libas pehnein, khushbu lagayein aur Namaz-e-Eid-ul-Adha ada karein.',
      },
      {
        title: 'Eid-ul-Adha ki Takbeerat',
        detail: 'Mafatih-ul-Jinan ke mutabiq 10 Zil Hajj ko har namaz ke baad takbeerat parhein:',
        arabic: 'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ لَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ وَلِلَّهِ الْحَمْدُ',
        roman: 'Allahu Akbar Allahu Akbar, laa ilaaha illallaahu wallaahu Akbar, Allahu Akbar wa lillaahil hamd.',
        urdu: 'اللہ سب سے بڑا ہے، اللہ سب سے بڑا ہے، اللہ کے سوا کوئی معبود نہیں اور اللہ سب سے بڑا ہے، تمام تعریفیں اللہ ہی کے لیے ہیں۔',
        reference: 'Mafatih-ul-Jinan',
      },
      {
        title: 'Qurbani aur Sadqa',
        detail: 'Istita‘at rakhne wale qurbani karein aur zarooratmandon aur padosiyon mein gosht taqseem karein.',
      },
    ],
  },
  {
    id: 'eid-e-ghadeer',
    day: 18,
    month: 12,
    hijriLabel: '18 Zil Hajj',
    title: 'Eid-e-Ghadeer',
    type: 'eid',
    aboutUrdu:
      '18 ذوالحجہ عیدِ غدیرِ خم ہے جسے عیدِ اکبر کہا جاتا ہے۔ اسی دن حجۃ الوداع سے واپسی پر غدیرِ خم کے مقام پر رسولِ خدا صلی اللہ علیہ وآلہ وسلم نے اللہ کے حکم سے حضرت علی علیہ السلام کو اپنا جانشین اور مومنین کا مولا مقرر فرمایا۔ مفاتیح الجنان کے مطابق یہ دن عبادت، روزہ، شکر اور محبت بانٹنے کا عظیم دن ہے۔',
    ziyaratId: 'ziyarat-e-waritha',
    ziyaratLabel: 'Ziyarat',
    ziyaratSubtitle: 'Ahl-e-Bait (a.s) ki ziyarat parhein',
    aamaalSubtitle: 'Ghusl, roza, 100 dafa shukr ka zikr aur sadqa',
    aamaalSteps: [
      {
        title: 'Ghusl aur Roza',
        detail: 'Eid-e-Ghadeer ko ghusl karna aur roza rakhna nihayat afzal hai (60 saal ke roze ka sawab bayan hua hai).',
      },
      {
        title: '100 dafa Shukr ka Zikr (Mafatih-ul-Jinan)',
        detail: 'Is mubarak din ye alfaz 100 martaba parhne ki takeed hai:',
        arabic: 'اَلْحَمْدُ لِلَّهِ الَّذِي جَعَلَ كَمَالَ دِينِهِ وَتَمَامَ نِعْمَتِهِ بِوِلَايَةِ أَمِيرِ الْمُؤْمِنِينَ عَلِيِّ بْنِ أَبِي طَالِبٍ عَلَيْهِ السَّلَامُ',
        roman: 'Alhamdu lillaahil lazee ja‘ala kamaala deenihi wa tamaama ni‘matihi bi-wilaayati Ameeril Mu’mineena ‘Aliyyibni Abee Taalibin ‘alaihis salaam.',
        urdu: 'تمام تعریفیں اس اللہ کے لیے ہیں جس نے اپنے دین کا کمال اور اپنی نعمت کی تکمیل امیر المؤمنین علی ابن ابی طالب علیہ السلام کی ولایت سے فرمائی۔',
        reference: 'Mafatih-ul-Jinan',
      },
      {
        title: 'Momineen ko khush karna aur 2 rakat Namaz-e-Shukr',
        detail: 'Naye kapde pehnein, doston ko mubarakbad dein aur shukre ke liye 2 rakat namaz ada karein.',
      },
    ],
  },
  {
    id: 'eid-e-mubahila',
    day: 24,
    month: 12,
    hijriLabel: '24 Zil Hajj',
    title: 'Eid-e-Mubahila',
    type: 'eid',
    aboutUrdu:
      '24 ذوالحجہ یومِ مباہلہ ہے جب رسول اللہ صلی اللہ علیہ وآلہ وسلم نصارائے نجران کے سامنے حضرت علیؑ، حضرت فاطمہؑ، حضرت حسنؑ اور حضرت حسینؑ کو لے کر میدان میں تشریف لائے۔ حق کی روشن دلیل دیکھ کر مخالفین پیچھے ہٹ گئے۔ اسی دن حضرت علیؑ نے حالتِ رکوع میں انگوٹھی صدقہ فرمائی تھی۔',
    ziyaratId: 'salam-roza-e-rasool',
    ziyaratLabel: 'Ziyarat',
    ziyaratSubtitle: 'Rasool Allah (s.a.w.w) aur Ahl-e-Bait par salam',
    aamaalSubtitle: 'Ghusl, roza, sadqa aur 70 dafa Istighfar',
    aamaalSteps: [
      {
        title: 'Ghusl aur Roza',
        detail: 'Eid-e-Mubahila ko ghusl karna, roza rakhna aur saaf libas pehnna mustahab hai.',
      },
      {
        title: '2 Rakat Namaz aur 70 dafa Istighfar',
        detail: 'Namaz mein har rakat Surah Al-Fatiha ke baad 10 dafa Ayat-ul-Kursi aur 10 dafa Surah Al-Ikhlas parhein, phir 70 dafa Istighfar karein:',
        arabic: 'أَسْتَغْفِرُ اللَّهَ رَبِّي وَأَتُوبُ إِلَيْهِ',
        roman: 'Astaghfirullaaha rabbee wa atoobu ilaih',
        urdu: 'میں اللہ اپنے رب سے معافی مانگتا ہوں اور اسی کی طرف توبہ کرتا ہوں۔',
        reference: 'Mafatih-ul-Jinan',
      },
      {
        title: 'Sadqa dein',
        detail: 'Maula Ali (a.s) ki ruku mein anguthi sadqa karne ki yaad mein aaj zarooratmandon ki madad karein.',
      },
    ],
  },
];

/**
 * Offline Hijri lookup: finds today's Khaas Din or the next upcoming one automatically.
 * Works 100% offline in Airplane Mode via getHijriDateParts().
 */
export function getUpcomingKhaasDin(now: Date = new Date()): UpcomingKhaasDin {
  const base = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);

  for (let offset = 0; offset <= 366; offset++) {
    const candidate = new Date(base.getTime() + offset * 86_400_000);
    const hijri = getHijriDateParts(candidate);
    const match = KHAAS_DIN_LIST.find(
      (item) => item.day === hijri.day && item.month === hijri.month
    );
    if (match) {
      return {
        occasion: match,
        daysLeft: offset,
        isToday: offset === 0,
      };
    }
  }

  return {
    occasion: KHAAS_DIN_LIST[0],
    daysLeft: 0,
    isToday: false,
  };
}

export function getKhaasDinDaysLabel(daysLeft: number): string {
  if (daysLeft <= 0) return 'Aaj hai';
  return `${daysLeft} din baaki`;
}

export function getKhaasDinIcon(type: KhaasDinType): string {
  return type === 'shahadat' ? '🏴' : '🌙';
}

export function buildKhaasDinShareText(upcoming: UpcomingKhaasDin): string {
  const { occasion, daysLeft } = upcoming;
  const icon = getKhaasDinIcon(occasion.type);
  const when = getKhaasDinDaysLabel(daysLeft);
  return [
    `${icon} ${occasion.hijriLabel} — ${occasion.title}`,
    `(${when})`,
    '',
    occasion.aboutUrdu,
    '',
    'Ye tareeqa Ahl-e-Tashayyu ke mutabiq hai (Mafatih-ul-Jinan).',
    'Al-Quran Kareem App',
  ].join('\n');
}
