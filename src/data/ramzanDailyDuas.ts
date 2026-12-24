import { RAMZAN_DUAS } from './ramzanDuas';

export interface RamzanDailyDua {
  day: number;
  arabic: string;
  roman: string;
  urdu: string;
  english: string;
}

const ENGLISH_TRANSLATIONS: Record<number, string> = {
  1: 'O Allah, on this day make my fasts the fasts of those who fast sincerely, my standing in prayer the standing of those who pray devoutly, awaken me from the sleep of the heedless, forgive my sins O God of the worlds, and pardon me O Pardoner of wrongdoers.',
  2: 'O Allah, on this day bring me closer to Your pleasure, keep me far away from Your anger and punishment, and grant me the opportunity to recite Your verses, by Your mercy, O Most Merciful of the merciful.',
  3: 'O Allah, on this day grant me wisdom and awareness, keep me away from foolishness and deception, and grant me a share of every goodness You send down today, by Your generosity, O Most Generous of the generous.',
  4: 'O Allah, on this day strengthen me to carry out Your command, let me taste the sweetness of Your remembrance, inspire me to give thanks to You by Your generosity, and protect me with Your guard and covering, O Best of observers.',
  5: 'O Allah, on this day place me among those who seek forgiveness, make me among Your righteous and obedient servants, and place me among Your close friends, by Your kindness, O Most Merciful of the merciful.',
  6: 'O Allah, on this day do not forsake me because of exposing myself to disobedience, do not strike me with the whips of Your wrath, and keep me away from the causes of Your anger, by Your grace and blessings, O Ultimate Hope of the eager.',
  7: 'O Allah, on this day help me in its fasting and standing in prayer, keep me away from its slips and sins, and grant me continuous remembrance of You, by Your guidance, O Guide of those who stray.',
  8: 'O Allah, on this day grant me mercy toward orphans, feeding of the hungry, spreading of peace, and the company of the noble, by Your bounty, O Refuge of those who hope.',
  9: 'O Allah, on this day grant me a share of Your vast mercy, guide me toward Your radiant proofs, and lead me gently to Your complete pleasure, by Your love, O Hope of the yearning.',
  10: 'O Allah, on this day make me among those who place their trust in You, make me among the successful in Your sight, and make me among those drawn near to You, by Your favor, O Goal of seekers.',
  11: 'O Allah, on this day make goodness beloved to me, make wrongdoing and disobedience hateful to me, and forbid Your wrath and the Fire for me, by Your help, O Helper of those who cry for aid.',
  12: 'O Allah, on this day adorn me with modesty and chastity, cover me with the garment of contentment and sufficiency, lead me to justice and fairness, and keep me safe from all that I fear, by Your protection, O Protector of the fearful.',
  13: 'O Allah, on this day purify me from filth and impurity, grant me patience over whatever destiny decrees, and help me attain piety and the company of the righteous, by Your aid, O Comfort of the eyes of the needy.',
  14: 'O Allah, on this day do not take me to task for my slips, overlook my errors and shortcomings, and do not make me a target for trials and calamities, by Your might, O Might of the Muslims.',
  15: 'O Allah, on this day grant me the obedience of the humble, expand my chest with the repentance of the penitent, by Your security, O Security of those in fear.',
  16: 'O Allah, on this day grant me the grace to keep company with the righteous, keep me away from associating with the wicked, and shelter me by Your mercy in the Abode of Permanence, by Your divinity, O God of the worlds.',
  17: 'O Allah, on this day guide me toward righteous deeds, fulfill my needs and hopes, O One who needs no explanation or questioning, O Knower of what is in the hearts of the worlds, send blessings upon Muhammad and his pure family.',
  18: 'O Allah, on this day awaken me to the blessings of its dawn, illuminate my heart with the radiance of its lights, and direct all my limbs to follow its traces, by Your light, O Illuminator of the hearts of the knowledgeable.',
  19: 'O Allah, on this day multiply my share of its blessings, make easy my path to its good deeds, and do not deprive me of the acceptance of its virtues, O Guide to the clear truth.',
  20: 'O Allah, on this day open for me the gates of Paradise, close against me the gates of Hellfire, and grant me the success to recite the Quran, O Sender of tranquility into the hearts of believers.',
  21: 'O Allah, on this day make for me a guide toward Your pleasure, do not give Satan any way over me, and make Paradise my home and resting place, O Fulfiller of the needs of seekers.',
  22: 'O Allah, on this day open for me the doors of Your grace, send down Your blessings upon me, enable me to attain the means to Your pleasure, and lodge me in the center of Your gardens, O Answerer of the call of the distressed.',
  23: 'O Allah, on this day wash away my sins, purify me from defects, and test my heart with the piety of the hearts, O Overlooker of the stumbles of sinners.',
  24: 'O Allah, on this day I ask You for what pleases You, seek refuge in You from what displeases You, and ask You for the success to obey You and never disobey You, O Generous to those who ask.',
  25: 'O Allah, on this day make me a lover of Your friends, an enemy of Your enemies, and a follower of the Sunnah of the Seal of Your Prophets, O Guardian of the hearts of the Prophets.',
  26: 'O Allah, on this day make my striving appreciated, my sins forgiven, my deeds accepted, and my faults concealed, O Best Hearer of those who hear.',
  27: 'O Allah, on this day bestow upon me the grace of Laylat al-Qadr, turn my affairs from hardship to ease, accept my excuses, and relieve me of sins and burdens, O Compassionate toward Your righteous servants.',
  28: 'O Allah, on this day grant me an abundant share of voluntary prayers, honor me by fulfilling my requests, and bring my means of approach closer to You, O One whom the persistence of supplicants does not distract.',
  29: 'O Allah, on this day cover me with mercy, grant me success and protection from sin, and cleanse my heart from the darkness of suspicion, O Merciful to Your believing servants.',
  30: 'O Allah, on this day make my fast one of gratitude and acceptance in a way that pleases You and Your Messenger, with its branches firmly rooted in its principles, for the sake of our leader Muhammad and his pure family. All praise belongs to Allah, Lord of the worlds.',
};

// Build 1-indexed array: RAMZAN_DAILY_DUAS[1] = 1st Ramzan, ..., RAMZAN_DAILY_DUAS[14] = 14th Ramzan, ..., [30] = 30th Ramzan
const byDay: (RamzanDailyDua | undefined)[] = [undefined];

for (let day = 1; day <= 30; day++) {
  const source = RAMZAN_DUAS.find((d) => d.id === `ramzan-day-${day}`);
  if (source) {
    byDay[day] = {
      day,
      arabic: source.arabic,
      roman: source.roman,
      urdu: source.urdu,
      english: ENGLISH_TRANSLATIONS[day] ?? '',
    };
  }
}

export const RAMZAN_DAILY_DUAS: Record<number, RamzanDailyDua> = Object.fromEntries(
  byDay
    .filter((entry): entry is RamzanDailyDua => Boolean(entry))
    .map((entry) => [entry.day, entry])
);

export function getOrdinalSuffix(n: number): string {
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}
