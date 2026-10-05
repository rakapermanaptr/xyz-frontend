/** Business time zone of PT XYZ. */
export const BUSINESS_TZ = 'Asia/Jakarta';

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Calendar date without time or zone (`YYYY-MM-DD`). Kept as a string end to end so a browser in
 * another zone can never shift it by a day (no `new Date(iso).toISOString()` round trips).
 */
export type LocalDate = string;

export function isLocalDate(value: string): boolean {
  const m = ISO.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const probe = new Date(Date.UTC(y, mo - 1, d));
  return probe.getUTCFullYear() === y && probe.getUTCMonth() === mo - 1 && probe.getUTCDate() === d;
}

/** The business date of an instant (defaults to Jakarta), e.g. "today" for a new document. */
export function localDateOf(instant: Date, timeZone: string = BUSINESS_TZ): LocalDate {
  return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(instant);
}

/** Whole days from `from` to `to` (negative when `to` is earlier). */
export function daysBetween(from: LocalDate, to: LocalDate): number {
  return Math.round((toUtc(to) - toUtc(from)) / 86_400_000);
}

export function addDays(date: LocalDate, days: number): LocalDate {
  return new Date(toUtc(date) + days * 86_400_000).toISOString().slice(0, 10);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

/** "2026-10-01" → "01 Okt 2026" (pure string work, zone independent). */
export function formatLocalDate(date: LocalDate | null | undefined): string {
  if (!date) return '';
  const m = ISO.exec(date.slice(0, 10));
  if (!m) return date;
  return `${m[3]} ${MONTHS[Number(m[2]) - 1]} ${m[1]}`;
}

function toUtc(date: LocalDate): number {
  const m = ISO.exec(date);
  if (!m) throw new RangeError(`Tanggal tidak valid: "${date}"`);
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

/** ISO instant (e.g. an approval event's `at`) → "02 Okt 2026 · 14:05" in business time. */
export function formatInstant(iso: string | null | undefined, timeZone: string = BUSINESS_TZ): string {
  if (!iso) return '';
  const instant = new Date(iso);
  if (Number.isNaN(instant.getTime())) return iso;
  const time = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(instant);
  return `${formatLocalDate(localDateOf(instant, timeZone))} · ${time}`;
}
