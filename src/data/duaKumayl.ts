import type { DuaItem } from '../types';
import { arabicWordToRomanUrdu } from '../utils/arabicRomanUrdu';

const makeWords = (arabic: string) =>
  arabic
    .split(/\s+/)
    .filter(Boolean)
    .map((ar) => ({ ar, roman: arabicWordToRomanUrdu(ar) }));

// Dua-e-Kumayl — Full Supplication (Thursday night / Shab-e-Juma)
const KUMAYL_AUDIO = 'https://archive.org/download/duas_arabic_audio_mp3/Dua_e_Kumail.mp3';

const KUMAYL_FULL_ARABIC = `اللَّهُمَّ إِنِّي أَسْأَلُكَ بِرَحْمَتِكَ الَّتِي وَسِعَتْ كُلَّ شَيْءٍ، وَبِقُوَّتِكَ الَّتِي قَهَرْتَ بِهَا كُلَّ شَيْءٍ، وَخَضَعَ لَهَا كُلُّ شَيْءٍ، وَذَلَّ لَهَا كُلُّ شَيْءٍ، وَبِجَبَرُوتِكَ الَّتِي غَلَبْتَ بِهَا كُلَّ شَيْءٍ، وَبِعِزَّتِكَ الَّتِي لَا يَقُومُ لَهَا شَيْءٌ، وَبِعَظَمَتِكَ الَّتِي مَلَأَتْ كُلَّ شَيْءٍ، وَبِسُلْطَانِكَ الَّذِي عَلَا كُلَّ شَيْءٍ، وَبِوَجْهِكَ الْبَاقِي بَعْدَ فَنَاءِ كُلِّ شَيْءٍ، وَبِأَسْمَائِكَ الَّتِي مَلَأَتْ أَرْكَانَ كُلِّ شَيْءٍ، وَبِعِلْمِكَ الَّذِي أَحَاطَ بِكُلِّ شَيْءٍ، وَبِنُورِ وَجْهِكَ الَّذِي أَضَاءَ لَهُ كُلُّ شَيْءٍ.
يَا نُورُ يَا قُدُّوسُ، يَا أَوَّلَ الْأَوَّلِينَ وَيَا آخِرَ الْآخِرِينَ.
اللَّهُمَّ اغْفِرْ لِيَ الذُّنُوبَ الَّتِي تَهْتِكُ الْعِصَمَ، اللَّهُمَّ اغْفِرْ لِيَ الذُّنُوبَ الَّتِي تُنْزِلُ النِّقَمَ، اللَّهُمَّ اغْفِرْ لِيَ الذُّنُوبَ الَّتِي تُغَيِّرُ النِّعَمَ، اللَّهُمَّ اغْفِرْ لِيَ الذُّنُوبَ الَّتِي تَحْبِسُ الدُّعَاءَ، اللَّهُمَّ اغْفِرْ لِيَ الذُّنُوبَ الَّتِي تُنْزِلُ الْبَلَاءَ.
اللَّهُمَّ اغْفِرْ لِي كُلَّ ذَنْبٍ أَذْنَبْتُهُ، وَكُلَّ خَطِيئَةٍ أَخْطَأْتُهَا.
اللَّهُمَّ إِنِّي أَتَقَرَّبُ إِلَيْكَ بِذِكْرِكَ، وَأَسْتَشْفِعُ بِكَ إِلَى نَفْسِكَ، وَأَسْأَلُكَ بِجُودِكَ أَنْ تُدْنِيَنِي مِنْ قُرْبِكَ، وَأَنْ تُوزِعَنِي شُكْرَكَ، وَأَنْ تُلْهِمَنِي ذِكْرَكَ.
اللَّهُمَّ إِنِّي أَسْأَلُكَ سُؤَالَ خَاضِعٍ مُتَذَلِّلٍ خَاشِعٍ أَنْ تُسَامِحَنِي وَتَرْحَمَنِي وَتَجْعَلَنِي بِقِسْمِكَ رَاضِيًا قَانِعًا وَفِي جَمِيعِ الْأَحْوَالِ مُتَوَاضِعًا.
اللَّهُمَّ إِنِّي أَسْأَلُكَ سُؤَالَ مَنِ اشْتَدَّتْ فَاقَتُهُ، وَأَنْزَلَ بِكَ عِنْدَ الشَّدَائِدِ حَاجَتَهُ، وَعَظُمَ فِيمَا عِنْدَكَ رَغْبَتُهُ.
اللَّهُمَّ عَظُمَ سُلْطَانُكَ وَعَلَا مَكَانُكَ وَخَفِيَ مَكْرُكَ وَظَهَرَ أَمْرُكَ وَغَلَبَ قَهْرُكَ وَجَرَتْ قُدْرَتُكَ وَلَا يُمْكِنُ الْفِرَارُ مِنْ حُكُومَتِكَ.
اللَّهُمَّ لَا أَجِدُ لِذُنُوبِي غَافِرًا، وَلَا لِقَبَائِحِي سَاتِرًا، وَلَا لِشَيْءٍ مِنْ عَمَلِيَ الْقَبِيحِ بِالْحَسَنِ مُبَدِّلًا غَيْرَكَ، لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ وَبِحَمْدِكَ، ظَلَمْتُ نَفْسِي، وَتَجَرَّأْتُ بِجَهْلِي، وَسَكَنْتُ إِلَى قَدِيمِ ذِكْرِكَ لِي وَمَنِّكَ عَلَيَّ.
اللَّهُمَّ مَوْلَايَ كَمْ مِنْ قَبِيحٍ سَتَرْتَهُ، وَكَمْ مِنْ فَادِحٍ مِنَ الْبَلَاءِ أَقَلْتَهُ، وَكَمْ مِنْ عِثَارٍ وَقَيْتَهُ، وَكَمْ مِنْ مَكْرُوهٍ دَفَعْتَهُ، وَكَمْ مِنْ ثَنَاءٍ جَمِيلٍ لَسْتُ أَهْلًا لَهُ نَشَرْتَهُ.
اللَّهُمَّ عَظُمَ بَلَائِي وَأَفْرَطَ بِي سُوءُ حَالِي، وَقَصُرَتْ بِي أَعْمَالِي، وَقَعَدَتْ بِي أَغْلَالِي، وَحَبَسَنِي عَنْ نَفْعِي بُعْدُ أَمَلِي، وَخَدَعَتْنِي الدُّنْيَا بِغُرُورِهَا، وَنَفْسِي بِجِنَايَتِهَا وَمِطَالِي.
يَا سَيِّدِي فَأَسْأَلُكَ بِعِزَّتِكَ أَنْ لَا يَحْجُبَ عَنْكَ دُعَائِي سُوءُ عَمَلِي وَفِعَالِي، وَلَا تَفْضَحْنِي بِخَفِيِّ مَا اطَّلَعْتَ عَلَيْهِ مِنْ سِرِّي، وَلَا تُعَاجِلْنِي بِالْعُقُوبَةِ عَلَى مَا عَمِلْتُهُ فِي خَلَوَاتِي مِنْ سُوءِ فِعْلِي وَإِسَاءَتِي وَدَوَامِ تَفْرِيطِي وَجَهَالَتِي وَكَثْرَةِ شَهَوَاتِي وَغَفْلَتِي.
وَكُنِ اللَّهُمَّ بِعِزَّتِكَ لِي فِي كُلِّ الْأَحْوَالِ رَؤُوفًا، وَعَلَيَّ فِي جَمِيعِ الْأُمُورِ عَطُوفًا.
إِلَهِي وَرَبِّي مَنْ لِي غَيْرُكَ أَسْأَلُهُ كَشْفَ ضُرِّي وَالنَّظَرَ فِي أَمْرِي.
إِلَهِي وَمَوْلَايَ أَجْرَيْتَ عَلَيَّ حُكْمًا اتَّبَعْتُ فِيهِ هَوَى نَفْسِي، وَلَمْ أَحْتَرِسْ فِيهِ مِنْ تَزْيِينِ عَدُوِّي، فَغَرَّنِي بِمَا أَهْوَى وَأَسْعَدَهُ عَلَى ذَلِكَ الْقَضَاءُ، فَتَجَاوَزْتُ بِمَا جَرَى عَلَيَّ مِنْ ذَلِكَ بَعْضَ حُدُودِكَ، وَخَالَفْتُ بَعْضَ أَوَامِرِكَ، فَلَكَ الْحَمْدُ عَلَيَّ فِي جَمِيعِ ذَلِكَ وَلَا حُجَّةَ لِي فِيمَا جَرَى عَلَيَّ فِيهِ قَضَاؤُكَ وَأَلْزَمَنِي حُكْمُكَ وَبَلَاؤُكَ.
وَقَدْ أَتَيْتُكَ يَا إِلَهِي بَعْدَ تَقْصِيرِي وَإِسْرَافِي عَلَى نَفْسِي مُعْتَذِرًا نَادِمًا مُنْكَسِرًا مُسْتَقِيلًا مُسْتَغْفِرًا مُنِيبًا مُقِرًّا مُذْعِنًا مُعْتَرِفًا، لَا أَجِدُ مَفَرًّا مِمَّا كَانَ مِنِّي وَلَا مَفْزَعًا أَتَوَجَّهُ إِلَيْهِ فِي أَمْرِي، غَيْرَ قَبُولِكَ عُذْرِي وَإِدْخَالِكَ إِيَّايَ فِي سَعَةِ رَحْمَتِكَ.
اللَّهُمَّ فَاقْبَلْ عُذْرِي وَارْحَمْ شِدَّةَ ضُرِّي وَفُكَّنِي مِنْ شَدِّ وَثَاقِي.
يَا رَبِّ ارْحَمْ ضَعْفَ بَدَنِي وَرِقَّةَ جِلْدِي وَدِقَّةَ عَظْمِي.
يَا مَنْ بَدَأَ خَلْقِي وَذِكْرِي وَتَرْبِيَتِي وَبِرِّي وَتَغْذِيَتِي، هَبْنِي لِابْتِدَاءِ كَرَمِكَ وَسَالِفِ بِرِّكَ بِي.
يَا إِلَهِي وَسَيِّدِي وَرَبِّي، أَتُرَاكَ مُعَذِّبِي بِنَارِكَ بَعْدَ تَوْحِيدِكَ، وَبَعْدَ مَا انْطَوَى عَلَيْهِ قَلْبِي مِنْ مَعْرِفَتِكَ، وَلَهِجَ بِهِ لِسَانِي مِنْ ذِكْرِكَ، وَاعْتَقَدَهُ ضَمِيرِي مِنْ حُبِّكَ، وَبَعْدَ صِدْقِ اعْتِرَافِي وَدُعَائِي خَاضِعًا لِرُبُوبِيَّتِكَ.
هَيْهَاتَ أَنْتَ أَكْرَمُ مِنْ أَنْ تُضَيِّعَ مَنْ رَبَّيْتَهُ، أَوْ تُبَعِّدَ مَنْ أَدْنَيْتَهُ، أَوْ تُشَرِّدَ مَنْ آوَيْتَهُ، أَوْ تُسَلِّمَ إِلَى الْبَلَاءِ مَنْ كَفَيْتَهُ وَرَحِمْتَهُ.
فَبِالْيَقِينِ أَقْطَعُ، لَوْلَا مَا حَكَمْتَ بِهِ مِنْ تَعْذِيبِ جَاحِدِيكَ، وَقَضَيْتَ بِهِ مِنْ إِخْلَادِ مُعَانِدِيكَ، لَجَعَلْتَ النَّارَ كُلَّهَا بَرْدًا وَسَلَامًا، وَمَا كَانَ لِأَحَدٍ فِيهَا مَقَرًّا وَلَا مُقَامًا.
وَتَعَلَّمُ ضَعْفِي عَنْ قَلِيلٍ مِنْ بَلَاءِ الدُّنْيَا وَعُقُوبَاتِهَا، وَمَا يَجْرِي فِيهَا مِنَ الْمَكَارِهِ عَلَى أَهْلِهَا، فَكَيْفَ احْتِمَالِي لِبَلَاءِ الْآخِرَةِ وَجَلِيلِ وُقُوعِ الْمَكَارِهِ فِيهَا، وَهُوَ بَلَاءٌ تَطُولُ مُدَّتُهُ وَيَدُومُ مَقَامُهُ وَلَا يُخَفَّفُ عَنْ أَهْلِهِ.
يَا إِلَهِي وَسَيِّدِي وَمَوْلَايَ وَرَبِّي، صَبَرْتُ عَلَى عَذَابِكَ فَكَيْفَ أَصْبِرُ عَلَى فِرَاقِكَ، وَهَبْنِي صَبَرْتُ عَلَى حَرِّ نَارِكَ فَكَيْفَ أَصْبِرُ عَنِ النَّظَرِ إِلَى كَرَامَتِكَ، أَمْ كَيْفَ أَسْكُنُ فِي النَّارِ وَرَجَائِي عَفْوُكَ.
فَبِعِزَّتِكَ يَا سَيِّدِي وَمَوْلَايَ أُقْسِمُ صَادِقًا، لَئِنْ تَرَكْتَنِي نَاطِقًا لَأَضِجَّنَّ إِلَيْكَ بَيْنَ أَهْلِهَا ضَجِيجَ الْآمِلِينَ، وَلَأَصْرُخَنَّ إِلَيْكَ صُرَاخَ الْمُسْتَصْرِخِينَ، وَلَأَبْكِيَنَّ عَلَيْكَ بُكَاءَ الْفَاقِدِينَ، وَلَأُنَادِيَنَّكَ أَيْنَ كُنْتَ يَا وَلِيَّ الْمُؤْمِنِينَ، يَا غَايَةَ آمَالِ الْعَارِفِينَ، يَا غِيَاثَ الْمُسْتَغِيثِينَ، يَا حَبِيبَ قُلُوبِ الصَّادِقِينَ، وَيَا إِلَهَ الْعَالَمِينَ.
اللَّهُمَّ رَبِّ فَبِحَقِّكَ وَقُدْسِكَ وَأَعْظَمِ صِفَاتِكَ وَأَسْمَائِكَ، أَنْ تَجْعَلَ أَوْقَاتِي مِنَ اللَّيْلِ وَالنَّهَارِ بِذِكْرِكَ مَعْمُورَةً، وَبِخِدْمَتِكَ مَوْصُولَةً، وَأَعْمَالِي عِنْدَكَ مَقْبُولَةً، حَتَّى تَكُونَ أَعْمَالِي وَأَوْرَادِي كُلُّهَا وِرْدًا وَاحِدًا، وَحَالِي فِي خِدْمَتِكَ سَرْمَدًا.
يَا سَيِّدِي يَا مَنْ عَلَيْهِ مُعَوَّلِي، يَا مَنْ إِلَيْهِ شَكَوْتُ أَحْوَالِي، يَا رَبِّ يَا رَبِّ يَا رَبِّ.
قَوِّ عَلَى خِدْمَتِكَ جَوَارِحِي، وَاشْدُدْ عَلَى الْعَزِيمَةِ جَوَانِحِي، وَهَبْ لِيَ الْجِدَّ فِي خَشْيَتِكَ، وَالدَّوَامَ فِي الِاتِّصَالِ بِخِدْمَتِكَ.
وَاذْكُرْ عَفْوَكَ وَغُفْرَانَكَ يَا رَحِيمُ، وَامْنُنْ عَلَيَّ بِعَظِيمِ إحْسَانِكَ، وَصَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ، وَافْعَلْ بِي مَا أَنْتَ أَهْلُهُ، يَا سَرِيعَ الرِّضَا، اغْفِرْ لِمَنْ لَا يَمْلِكُ إِلَّا الدُّعَاءَ، فَإِنَّكَ فَعَّالٌ لِمَا تَشَاءُ، يَا مَنِ اسْمُهُ دَوَاءٌ، وَذِكْرُهُ شِفَاءٌ، وَطَاعَتُهُ غِنًى، ارْحَمْ مَنْ رَأْسُ مَالِهِ الرَّجَاءُ، وَسِلَاحُهُ الْبُكَاءُ، يَا سَابِغَ النِّعَمِ، يَا دَافِعَ النِّقَمِ، يَا نُورَ الْمُسْتَوْحِشِينَ فِي الظُّلَمِ، يَا عَالِمًا لَا يُعَلَّمُ، صَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ، وَافْعَلْ بِي مَا أَنْتَ أَهْلُهُ، وَصَلَّى اللَّهُ عَلَى رَسُولِهِ وَالْأَئِمَّةِ الْمَيَامِينِ مِنْ آلِهِ وَسَلَّمَ تَسْلِيمًا كَثِيرًا.`;

const KUMAYL_FULL_ROMAN = `Allahumma innee as-aluka bi-rahmatikal latee wasi‘at kulla shay, wa bi-quwwatikal latee qaharta bihaa kulla shay, wa khada‘a lahaa kullu shay, wa zalla lahaa kullu shay, wa bi-jabarootikal latee ghalabta bihaa kulla shay, wa bi-‘izzatikal latee laa yaqoomu lahaa shay, wa bi-‘azamatikal latee mala-at kulla shay, wa bi-sultaanikal lazee ‘alaa kulla shay, wa bi-wajhikal baaqee ba‘da fanaa-i kulli shay, wa bi-asmaa-ikal latee mala-at arkaana kulli shay, wa bi-‘ilmikal lazee ahaata bi-kulli shay, wa bi-noori wajhikal lazee adaa-a lahoo kullu shay.
Yaa Nooru Yaa Quddoos, Yaa Awwalal awwaleen wa Yaa Aakhiral aakhireen.
Allahummaghfir liyaz zunoobal latee tahtikul ‘isam. Allahummaghfir liyaz zunoobal latee tunzilun niqam. Allahummaghfir liyaz zunoobal latee tughayyirun ni‘am. Allahummaghfir liyaz zunoobal latee tahbisud du‘aa. Allahummaghfir liyaz zunoobal latee tunzilul balaa. Allahummaghfir lee kulla zambin aznabtuh, wa kulla khatee-atin akhta’tuhaa.
Allahumma innee ataqarrabu ilaika bi-zikrik, wa astashfi‘u bika ilaa nafsik, wa as-aluka bi-joodika an tudniyanee min qurbik, wa an toozi‘anee shukrak, wa an tulhimanee zikrak.
Allahumma innee as-aluka su-aala khaadi‘in mutazallilin khaashi‘in an tusaamihanee wa tarhamanee wa taj‘alanee bi-qismika raadiyan qaani‘an wa fee jamee‘il ahwaali mutawaadi‘aa.
Allahumma innee as-aluka su-aala manish-taddat faaqatuh, wa anzala bika ‘indash shadaa-idi haajatah, wa ‘azuma feemaa ‘indaka raghbatuh.
Allahumma ‘azuma sultaanuka wa ‘alaa makaanuka wa khafiya makruka wa zahara amruka wa ghalaba qahruka wa jarat qudratuka wa laa yumkinul firaaru min hukoomatik.
Allahumma laa ajidu li-zunoobee ghaafiraa, wa laa li-qabaa-ihee saatiraa, wa laa li-shay-in min ‘amaliyal qabeehi bil-hasani mubaddilan ghairak. Laa ilaaha illaa Anta subhaanaka wa bi-hamdik, zalamtu nafsee, wa tajarra’tu bi-jahlee, wa sakantu ilaa qadeemi zikrika lee wa mannika ‘alayya.
Allahumma Mawlaaya kam min qabeehin satartah, wa kam min faadihin minal balaa-i aqaltah, wa kam min ‘ithaarin waqaitah, wa kam min makroohin dafa‘tah, wa kam min thanaa-in jameelin lastu ahlan lahoo nashartah.
Allahumma ‘azuma balaa-ee wa afrata bee soo-u haalee, wa qasurat bee a‘maalee, wa qa‘adat bee aghlaalee, wa habasanee ‘an naf‘ee bu‘du amalee, wa khada‘atnid dunyaa bi-ghuroorihaa, wa nafsee bi-jinaayatihaa wa mitaalee.
Yaa Sayyidee fa-as-aluka bi-‘izzatika an laa yahjuba ‘anka du‘aa-ee soo-u ‘amalee wa fi‘aalee, wa laa tafdahnee bi-khafiyyi mat-tala‘ta ‘alaihi min sirree, wa laa tu‘aajilnee bil-‘uqoobati ‘alaa maa ‘amiltuhoo fee khalawaatee min soo-i fi‘lee wa isaa-atee wa dawaami tafreetee wa jahaalatee wa kathrati shahawaatee wa ghaflatee.
Wa kunillaahumma bi-‘izzatika lee fee kullil ahwaali ra-oofaa, wa ‘alayya fee jamee‘il umoori ‘atoofaa.
Ilaahee wa Rabbee man lee ghairuka as-aluhoo kashfa durree wan-nazara fee amree.
Ilaahee wa Mawlaaya ajraita ‘alayya hukmanit-taba‘tu feehi hawaa nafsee, wa lam ahtaris feehi min tazyini ‘aduwwee, fa-gharranee bimaa ahwaa wa as‘adahoo ‘alaa zaalikal qadaa, fa-tajaawaztu bimaa jaraa ‘alayya min zaalika ba‘da hudoodik, wa khaalftu ba‘da awaamirik, fa-lakal hamdu ‘alayya fee jamee‘i zaalika wa laa hujjata lee feemaa jaraa ‘alayya feehi qadaa-uka wa alzamanee hukmuka wa balaa-uk.
Wa qad ataituka Yaa Ilaahee ba‘da taqseeree wa israafee ‘alaa nafsee mu‘taziran naadiman munkasiran mustaqeelan mustaghfiran muneeban muqirran muz‘inan mu‘tarifaa, laa ajidu mafarran mimmaa kaana minnee wa laa mafza‘an atawajjahu ilaihi fee amree, ghaira qaboolika ‘uzree wa idkhaalika iyyaaya fee sa‘ati rahmatik.
Allahumma faqbal ‘uzree warham shiddata durree wa fukkanee min shaddi wathaaqee. Yaa Rabbir-ham da‘fa badanee wa riqqata jildee wa diqqata ‘azmee.
Yaa man bada-a khalqee wa zikree wa tarbiyatee wa birree wa taghziyatee, habnee libtidaa-i karamika wa saalifi birrika bee.
Yaa Ilaahee wa Sayyidee wa Rabbee, aturaaka mu‘azzibee bi-naarika ba‘da tawheedik, wa ba‘da man-tawaa ‘alaihi qalbee min ma‘rifatik, wa lahija bihee lisaanee min zikrik, wa‘taqadahoo dameeree min hubbik, wa ba‘da sidqi‘tiraafee wa du‘aa-ee khaadi‘an li-ruboobiyyatik.
Haihaata Anta akramu min an tudayyi‘a man rabbaitah, aw tuba‘‘ida man adnaitah, aw tusharrida man aawaitah, aw tusallima ilal balaa-i man kafaitahoo wa rahimtah.
Fa-bil-yaqeeni aqta‘, law laa maa hakamta bihee min ta‘zeebi jaahideek, wa qadaita bihee min ikhlaadi mu‘aanideek, la-ja‘altan naara kullahaa bardan wa salaamaa, wa maa kaana li-ahadin feehaa maqarran wa laa muqaamaa.
Wa ta‘lamu da‘fee ‘an qaleelin min balaa-id dunyaa wa ‘uqoobaatihaa, fa-kaifahtimaalee li-balaa-il aakhirati wa jaleeli wuqoo‘il makaarihi feehaa.
Yaa Ilaahee wa Sayyidee wa Mawlaaya wa Rabbee, sabartu ‘alaa ‘azaabika fa-kaifa asbiru ‘alaa firaaqik, wa habnee sabartu ‘alaa harri naarika fa-kaifa asbiru ‘anin nazari ilaa karaamatik, am kaifa askunu fin naari wa rajaa-ee ‘afwuk.
Fa-bi-‘izzatika Yaa Sayyidee wa Mawlaaya uqsimu saadiqaa, la-in taraktanee naatiqan la-adijjanna ilaika baina ahlihaa dajeejal aamileen, wa la-asrukhanna ilaika suraakhal mustasrikheen, wa la-abkiyanna ‘alaika bukaa-al faaqideen, wa la-unaadiyannaka aina kunta Yaa Waliyyal mu’mineen, Yaa Ghaayata aamaalil ‘aarifeen, Yaa Ghiyaathal mustagheetheen, Yaa Habeeba quloobis saadiqeen, wa Yaa Ilaahal ‘aalameen.
Allahumma Rabbi fa-bi-haqqika wa qudsika wa a‘zami sifaatika wa asmaa-ik, an taj‘ala awqaatee minal laili wan-nahaari bi-zikrika ma‘moorah, wa bi-khidmatika mawsoolah, wa a‘maalee ‘indaka maqboolah, hattaa takoona a‘maalee wa awraadee kulluhaa wirdan waahidaa, wa haalee fee khidmatika sarmadaa.
Yaa Sayyidee Yaa man ‘alaihi mu‘awwalee, Yaa man ilaihi shakawtu ahwaalee, Yaa Rabbi Yaa Rabbi Yaa Rabbi.
Qawwi ‘alaa khidmatika jawaarihee, washdud ‘alal ‘azeemati jawaanihee, wa hab liyal jidda fee khashyatik, wad-dawaama fil ittisaali bi-khidmatik.
Salli ‘alaa Muhammadin wa Aali Muhammad, waf‘al bee maa Anta ahluh. Yaa Saree‘ar ridaa, ighfir li-man laa yamliku illad du‘aa, fa-innaka fa‘‘aalun limaa tashaa. Yaa manis-muhoo dawaa, wa zikruhoo shifaa, wa taa‘atuhoo ghinaa, irham man ra’su maalihir rajaa, wa silaahuhul bukaa. Yaa Saabighan ni‘am, Yaa Daafi‘an niqam, Yaa Nooral mustawhisheena fiz zulam, Yaa ‘Aaliman laa yu‘allam, salli ‘alaa Muhammadin wa Aali Muhammad, waf‘al bee maa Anta ahluh, wa sallallaahu ‘alaa Rasoolihee wal a-immatil mayaameeni min aalihee wa sallama tasleeman katheeraa.`;

const KUMAYL_FULL_URDU = `اے اللہ! میں تجھ سے تیری اس رحمت کے واسطے سے سوال کرتا ہوں جو ہر چیز پر چھائی ہوئی ہے، اور تیری اس قوت کے ذریعے جس سے تو نے ہر شے پر غلبہ پایا اور ہر چیز اس کے آگے جھک گئی اور پست ہو گئی، اور تیرے جلال، عظمت، سلطنت، باقی رہنے والے چہرے، اسمائے حسنیٰ، محیط علم اور نور کے واسطے سے۔
اے نور، اے قدوس، اے اولوں کے اول اور اے آخروں کے آخر!
اے اللہ! میرے ان گناہوں کو بخش دے جو عزت کے پردے چاک کرتے ہیں، جو عذاب نازل کرتے ہیں، جو نعمتوں کو بدل دیتے ہیں، جو دعا کو روک لیتے ہیں اور جو بلائیں لاتے ہیں۔ میرے ہر اس گناہ اور خطا کو معاف فرما جو مجھ سے سرزد ہوئی۔
اے اللہ! میں تیرے ذکر سے تیرا قرب چاہتا ہوں اور تیرے جود و کرم کے واسطے تجھ سے سوال کرتا ہوں کہ مجھے اپنے قریب کر دے، اپنا شکر ادا کرنے کی توفیق دے اور اپنا ذکر میرے دل میں ڈال دے۔
اے اللہ! میں ایک عاجز و خاشع بندے کی طرح التجا کرتا ہوں کہ مجھے معاف فرما، مجھ پر رحم کر اور مجھے اپنی تقسیم پر راضی و قانع بنا دے۔
اے میرے مولا! تو نے کتنی ہی برائیاں چھپائیں، کتنی ہی بڑی بلائیں ٹال دیں، کتنی ہی لغزشوں سے بچایا اور کتنی ہی ایسی تعریفیں پھیلائیں جن کا میں اہل نہ تھا۔
اے اللہ! میری آزمائش بڑھ گئی، میرا حال بگڑ گیا، میرے اعمال کم پڑ گئے، لمبی امیدوں نے مجھے فائدے سے روک دیا اور دنیا نے اپنے دھوکے سے مجھے فریب دیا۔ اے میرے آقا! مجھے تیری عزت کی قسم، میرے برے اعمال میری دعا کو تجھ سے نہ روکیں۔
اے میرے رب! تیرے سوا میرا کون ہے جس سے میں اپنی تکلیف دور کرنے کی فریاد کروں؟ میں اپنی کوتاہیوں اور زیادتیوں کے بعد نادم، شرمسار اور معافی مانگتا ہوا تیرے حضور حاضر ہوا ہوں۔ میرا عذر قبول فرما اور اپنی وسیع رحمت میں داخل کر لے۔
اے میرے رب! میرے کمزور جسم، باریک جلد اور نازک ہڈیوں پر رحم فرما۔ کیا تو مجھے توحید کے اقرار اور تیری معرفت کے بعد آگ کا عذاب دے گا؟ ہرگز نہیں! تو اس سے کہیں زیادہ کریم ہے کہ جسے پالا ہو اسے ضائع کر دے۔
اے اللہ! مجھے اپنی راتیں اور دن تیرے ذکر سے آباد کرنے کی توفیق دے، میری عبادتیں قبول فرما اور میرے اعضا کو اپنی خدمت میں مضبوط بنا دے۔
اے جلد راضی ہونے والے! اس شخص کو بخش دے جس کے پاس دعا کے سوا کچھ نہیں، بے شک تو جو چاہے کر سکتا ہے۔ اے وہ ذات جس کا نام دوا، ذکر شفاء اور اطاعت بے نیازی ہے، اس پر رحم فرما جس کا سرمایہ امید اور ہتھیار رونا ہے۔
اے نعمتوں کی بارش کرنے والے اور بلاؤں کو دور کرنے والے، محمد اور آلِ محمد پر درود بھیج اور میرے ساتھ وہ سلوک فرما جس کا تو اہل ہے۔`;

export const KUMAYL_DUAS: DuaItem[] = [
  {
    id: 'dua-e-kumayl',
    title: 'Dua-e-Kumayl (Full)',
    titleUrdu: 'دعائے کمیل (شبِ جمعہ / جمعرات کی رات)',
    section: 'Dua-e-Kumayl',
    category: 'Jumerat ki Raat',
    reference: 'Mafatih al-Jinan · Imam Ali (AS)',
    arabic: KUMAYL_FULL_ARABIC,
    roman: KUMAYL_FULL_ROMAN,
    urdu: KUMAYL_FULL_URDU,
    words: makeWords(KUMAYL_FULL_ARABIC),
    audioUrl: KUMAYL_AUDIO,
    reciter: 'Authentic Arabic Recitation',
  },
];
