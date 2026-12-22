export const OPENS = 9 * 60;
export const CLOSES = 17 * 60;
const STEP = 30;

export type Busy = { start_minute: number; minutes: number };

/** Start times, in minutes after midnight, where a service fits between the day's bookings. */
export function freeSlots(busy: Busy[], minutes: number): number[] {
  const slots: number[] = [];
  for (let start = OPENS; start + minutes <= CLOSES; start += STEP) {
    const taken = busy.some((b) => start < b.start_minute + b.minutes && b.start_minute < start + minutes);
    if (!taken) slots.push(start);
  }
  return slots;
}

export function clock(minute: number): string {
  const hour = Math.floor(minute / 60);
  return `${hour % 12 || 12}:${String(minute % 60).padStart(2, '0')} ${hour < 12 ? 'am' : 'pm'}`;
}

/** A real calendar day written YYYY-MM-DD. */
export function isDay(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function tomorrow(): string {
  return new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}
