import { NAMAZEIN_LIST, type NamazItem } from '../data/namazein';

function cleanQuery(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670]/g, '')
    .replace(/[-_.,!?؟،'"()]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function findMatchingNamazByQuery(raw: string): NamazItem | null {
  const q = cleanQuery(raw);
  if (!q) return null;

  // 1. Exact alias or exact name match
  for (const namaz of NAMAZEIN_LIST) {
    const nName = cleanQuery(namaz.name);
    if (q === nName) return namaz;
    for (const alias of namaz.voiceAliases) {
      const aClean = cleanQuery(alias);
      if (q === aClean) return namaz;
    }
  }

  // 2. Substring match on aliases (prioritize longer alias matches)
  const scored: { namaz: NamazItem; score: number }[] = [];
  for (const namaz of NAMAZEIN_LIST) {
    const nName = cleanQuery(namaz.name);
    if (q.includes(nName) || (q.length >= 4 && nName.includes(q))) {
      scored.push({ namaz, score: nName.length + 10 });
      continue;
    }
    for (const alias of namaz.voiceAliases) {
      const aClean = cleanQuery(alias);
      if (aClean.length >= 3 && (q.includes(aClean) || (q.length >= 4 && aClean.includes(q)))) {
        scored.push({ namaz, score: aClean.length });
        break;
      }
    }
  }

  if (scored.length === 0) return null;
  scored.sort((a, b) => b.score - a.score);
  return scored[0].namaz;
}

export function filterNamazeinByText(raw: string): NamazItem[] {
  const q = cleanQuery(raw);
  if (!q) return NAMAZEIN_LIST;
  return NAMAZEIN_LIST.filter((n) => {
    const hay = [n.name, n.shortDesc, n.purpose, ...n.voiceAliases].map(cleanQuery).join(' ');
    return hay.includes(q);
  });
}
