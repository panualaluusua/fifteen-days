// Pure date helpers. ISO dates (YYYY-MM-DD) in, ISO dates out, all in UTC.

const DAY = 86_400_000;

function toTime(iso: string): number {
  return Date.parse(`${iso}T00:00:00Z`);
}

export function toIso(t: number): string {
  return new Date(t).toISOString().slice(0, 10);
}

export function isBusinessDay(iso: string, holidays: ReadonlySet<string>): boolean {
  const dow = new Date(toTime(iso)).getUTCDay();
  return dow !== 0 && dow !== 6 && !holidays.has(iso);
}

/** The n-th business day after start (start itself is not counted). */
export function addBusinessDays(start: string, n: number, holidays: readonly string[]): string {
  const hs = new Set(holidays);
  let t = toTime(start);
  let left = n;
  while (left > 0) {
    t += DAY;
    if (isBusinessDay(toIso(t), hs)) left -= 1;
  }
  return toIso(t);
}

/** Business days from `from` (exclusive) to `to` (inclusive); negative when `to` is before `from`. */
export function businessDaysBetween(from: string, to: string, holidays: readonly string[]): number {
  const hs = new Set(holidays);
  const a = toTime(from);
  const b = toTime(to);
  const sign = b >= a ? 1 : -1;
  let count = 0;
  for (let t = a + sign * DAY; sign > 0 ? t <= b : t >= b; t += sign * DAY) {
    if (isBusinessDay(toIso(t), hs)) count += sign;
  }
  return count;
}

export function addCalendarDays(iso: string, days: number): string {
  return toIso(toTime(iso) + days * DAY);
}

const MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];

/** "May 11, 2026" -> "2026-05-11"; returns null when not a valid date. */
export function parseLongDate(month: string, day: string, year: string): string | null {
  const m = MONTHS.indexOf(month.toLowerCase().replace(/\.$/, ''));
  const mm = m >= 0 ? m : MONTHS.findIndex((x) => x.startsWith(month.toLowerCase().slice(0, 3)));
  if (mm < 0) return null;
  const iso = `${year}-${String(mm + 1).padStart(2, '0')}-${String(Number(day)).padStart(2, '0')}`;
  return toIso(toTime(iso)) === iso ? iso : null;
}
