/** "16 April 2027" from a yyyy-mm-dd date. */
export function formatEventDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  if (!y || !m || !d) return "Date to be set";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, d, 12)),
  );
}

/**
 * "24 Nov, 10:32 am" for a timestamp. The time zone is always passed in so the
 * server and the browser print the same text.
 */
export function formatWhen(ms: number, timeZone: string): string {
  const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true };
  try {
    return new Intl.DateTimeFormat("en-GB", { ...opts, timeZone }).format(new Date(ms));
  } catch {
    return new Intl.DateTimeFormat("en-GB", { ...opts, timeZone: "UTC" }).format(new Date(ms));
  }
}

/** Whole days from now until the start of the event day in its own time zone. Negative once the day has passed. */
export function daysUntil(date: string, timeZone: string, now: number): number | null {
  const event = Date.parse(`${date}T00:00:00Z`);
  if (Number.isNaN(event)) return null;
  // Compare calendar dates, including on 23- and 25-hour days.
  const options = { year: "numeric", month: "2-digit", day: "2-digit" } as const;
  let today: string;
  try {
    today = new Intl.DateTimeFormat("sv-SE", { ...options, timeZone }).format(now);
  } catch {
    today = new Date(now).toISOString().slice(0, 10);
  }
  return (event - Date.parse(`${today}T00:00:00Z`)) / 86400_000;
}

export const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;
