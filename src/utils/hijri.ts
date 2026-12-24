const HIJRI_MONTHS = [
  'Muharram',
  'Safar',
  'Rabi-ul-Awwal',
  'Rabi-us-Sani',
  'Jamadi-ul-Awwal',
  'Jamadi-us-Sani',
  'Rajab',
  'Shaban',
  'Ramadan',
  'Shawwal',
  'Zilqad',
  'Zilhaj',
] as const;

export interface HijriDateParts {
  day: number;
  month: number; // 1..12 (9 = Ramadan)
  year: number;
  monthName: string;
}

export function getHijriDateParts(date: Date = new Date()): HijriDateParts {
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    });
    const calendar = fmt.resolvedOptions().calendar || '';
    if (calendar.startsWith('islamic')) {
      const parts = fmt.formatToParts(date);
      const dayRaw = parts.find((p) => p.type === 'day')?.value ?? '';
      const monthRaw = parts.find((p) => p.type === 'month')?.value ?? '';
      const yearRaw = parts.find((p) => p.type === 'year')?.value ?? '';

      const day = parseInt(dayRaw.replace(/\D/g, ''), 10);
      const month = parseInt(monthRaw.replace(/\D/g, ''), 10);
      const year = parseInt(yearRaw.replace(/\D/g, ''), 10);

      if (
        Number.isFinite(day) &&
        day >= 1 &&
        day <= 30 &&
        Number.isFinite(month) &&
        month >= 1 &&
        month <= 12 &&
        Number.isFinite(year) &&
        year >= 1400 &&
        year <= 1600
      ) {
        return {
          day,
          month,
          year,
          monthName: HIJRI_MONTHS[month - 1],
        };
      }
    }
  } catch {
    // Fall back to tabular Islamic date algorithm below
  }

  // Kuwaiti tabular fallback (100% offline, zero external deps)
  const jd =
    Math.floor((1461 * (date.getFullYear() + 4800 + Math.floor((date.getMonth() + 1 - 14) / 12))) / 4) +
    Math.floor((367 * (date.getMonth() + 1 - 2 - 12 * Math.floor((date.getMonth() + 1 - 14) / 12))) / 12) -
    Math.floor((3 * Math.floor((date.getFullYear() + 4900 + Math.floor((date.getMonth() + 1 - 14) / 12)) / 100)) / 4) +
    date.getDate() -
    32075;

  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * l) / 709);
  const day = l - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  const safeMonth = ((month - 1) % 12 + 12) % 12;
  return {
    day: Math.min(30, Math.max(1, day)),
    month: safeMonth + 1,
    year,
    monthName: HIJRI_MONTHS[safeMonth],
  };
}

export function formatHijriDate(date: Date = new Date()): string {
  const { day, monthName, year } = getHijriDateParts(date);
  return `${day} ${monthName} ${year} AH`;
}

export function formatEnglishDate(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).formatToParts(date);

  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? '';
  const day = parts.find((p) => p.type === 'day')?.value ?? '';
  const month = parts.find((p) => p.type === 'month')?.value ?? '';
  const year = parts.find((p) => p.type === 'year')?.value ?? '';

  if (weekday && day && month && year) {
    return `${weekday}, ${day} ${month} ${year}`;
  }

  return date.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
