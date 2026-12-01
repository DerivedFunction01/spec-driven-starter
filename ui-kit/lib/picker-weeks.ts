// picker-weeks — the date picker's pure layout function:
// the full weeks containing a month, as day cells. Pure
// ISO string math (YYYY-MM-DD) — no date library, no
// clock: the caller owns "today" and passes it in, and
// bounds compare lexicographically, which is exact for
// the ISO form. Out-of-month days are part of the grid
// (they complete the weeks) and stay pickable — only the
// min/max bounds disable a day.

export type PickerDay = {
  /** The day as an ISO date string, YYYY-MM-DD. */
  iso: string;
  /** Day of the month, 1–31. */
  day: number;
  /** False for the leading/trailing days of the
   *  neighbouring months that complete the weeks. */
  inMonth: boolean;
  /** The day is the caller's `todayISO`. */
  isToday: boolean;
  /** Outside the min/max bounds (out-of-month alone
   *  never disables). */
  disabled: boolean;
};

export type PickerWeeksInput = {
  year: number;
  /** 0-based month (0 = January). */
  month: number;
  /** First day of the week: 1 = Monday (the default),
   *  0 = Sunday. */
  weekStartsOn?: 0 | 1;
  todayISO?: string;
  minISO?: string;
  maxISO?: string;
};

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function toISO(year: number, month: number, day: number): string {
  return `${year}-${pad2(month + 1)}-${pad2(day)}`;
}

function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
}

/** The full weeks containing the month: whole 7-day rows
 *  from the week containing the 1st through the week
 *  containing the last day, neighbouring months' days
 *  included. */
export function buildPickerWeeks(input: PickerWeeksInput): PickerDay[][] {
  const { year, month, todayISO, minISO, maxISO } = input;
  const weekStartsOn = input.weekStartsOn ?? 1;
  const firstWeekday = new Date(Date.UTC(year, month, 1)).getUTCDay();
  const lead = (firstWeekday - weekStartsOn + 7) % 7;
  const total = Math.ceil((lead + daysInMonth(year, month)) / 7) * 7;
  const cursor = new Date(Date.UTC(year, month, 1 - lead));
  const days: PickerDay[] = [];
  for (let i = 0; i < total; i += 1) {
    const y = cursor.getUTCFullYear();
    const m = cursor.getUTCMonth();
    const d = cursor.getUTCDate();
    const iso = toISO(y, m, d);
    days.push({
      iso,
      day: d,
      inMonth: y === year && m === month,
      isToday: todayISO !== undefined && iso === todayISO,
      disabled: (minISO !== undefined && iso < minISO) || (maxISO !== undefined && iso > maxISO),
    });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  const weeks: PickerDay[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }
  return weeks;
}

/** The ISO date `delta` months from `iso`, the day
 *  clamped to the target month's length (Jan 31 + 1
 *  month is Feb 28/29, never Mar 3). The picker's month
 *  navigation rides this. */
export function addMonths(iso: string, delta: number): string {
  const year = Number(iso.slice(0, 4));
  const month = Number(iso.slice(5, 7)) - 1;
  const day = Number(iso.slice(8, 10));
  const totalMonths = year * 12 + month + delta;
  const y = Math.floor(totalMonths / 12);
  const m = totalMonths - y * 12;
  return toISO(y, m, Math.min(day, daysInMonth(y, m)));
}
