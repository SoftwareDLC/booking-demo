import type { Db } from '../db/client.ts';
import { freeSlots, isDay, type Busy } from './slots.ts';

export type Service = { id: string; name: string; minutes: number; price_cents: number };
export type Booking = {
  id: string;
  service: string;
  customer_name: string;
  day: string;
  start_minute: number;
  minutes: number;
  note: string | null;
  status: 'booked' | 'cancelled';
};

/** A refusal the caller can show to the person, with the HTTP status that fits it. */
export class BookingError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const BOOKING = `
  select b.id, s.name as service, b.customer_name, b.day::text as day, b.start_minute, b.minutes, b.note, b.status
  from bookings b join services s on s.id = b.service_id`;

export const listServices = (db: Db) =>
  db.query<Service>('select id, name, minutes, price_cents from services order by price_cents');

async function getService(db: Db, id: unknown) {
  const [service] =
    typeof id === 'string'
      ? await db.query<Service>('select id, name, minutes, price_cents from services where id = $1', [id])
      : [];
  if (!service) throw new BookingError(400, 'Choose a service.');
  return service;
}

const busyOn = (db: Db, day: string) =>
  db.query<Busy>(`select start_minute, minutes from bookings where day = $1::text::date and status = 'booked'`, [day]);

export async function findSlots(db: Db, serviceId: unknown, day: unknown) {
  if (!isDay(day)) throw new BookingError(400, 'Choose a day.');
  const service = await getService(db, serviceId);
  return freeSlots(await busyOn(db, day), service.minutes);
}

export async function createBooking(db: Db, input: Record<string, unknown>) {
  const { service_id, day, start_minute } = input;
  const name = typeof input.customer_name === 'string' ? input.customer_name.trim() : '';
  if (!name || name.length > 80) throw new BookingError(400, 'Enter a name of up to 80 characters.');
  const note = typeof input.note === 'string' ? input.note.trim() : '';
  if (note.length > 200) throw new BookingError(400, 'Keep the note to 200 characters.');
  if (!isDay(day)) throw new BookingError(400, 'Choose a day.');
  if (day < new Date().toISOString().slice(0, 10)) throw new BookingError(400, 'Choose a day that has not passed.');
  const service = await getService(db, service_id);
  if (!freeSlots([], service.minutes).includes(start_minute as number))
    throw new BookingError(400, 'Choose one of the listed times.');

  try {
    const [row] = await db.query<{ id: string }>(
      `insert into bookings (service_id, customer_name, day, start_minute, minutes, note)
       values ($1, $2, $3::text::date, $4, $5, $6) returning id`,
      [service.id, name, day, start_minute, service.minutes, note || null]
    );
    return row.id;
  } catch (error) {
    // The database's overlap rule decides, so two people can never get the same time.
    if ((error as { code?: string }).code === '23P01')
      throw new BookingError(409, 'That time was just taken. Choose another.');
    throw error;
  }
}

export async function getBooking(db: Db, id: string) {
  const [booking] = await db.query<Booking>(`${BOOKING} where b.id::text = $1`, [id]);
  return booking ?? null;
}

export async function cancelBooking(db: Db, id: string) {
  const rows = await db.query(`update bookings set status = 'cancelled' where id::text = $1 returning id`, [id]);
  if (!rows.length) throw new BookingError(404, 'That booking does not exist.');
}

export const listDay = (db: Db, day: string) =>
  db.query<Booking>(`${BOOKING} where b.day = $1::text::date and b.status = 'booked' order by b.start_minute`, [day]);
