import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { connect, type Db } from '../db/client.ts';
import { migrate } from '../db/migrate.ts';
import { BookingError, cancelBooking, createBooking, findSlots, getBooking, listDay, listServices } from '../lib/bookings.ts';
import { clock, freeSlots, isDay, tomorrow } from '../lib/slots.ts';

// TEST_DATABASE_URL runs the same tests on a real Postgres; it must name an empty database.
let db: Db;
before(async () => {
  db = await connect(process.env.TEST_DATABASE_URL ?? '', 'memory://');
  await migrate(db);
});
after(() => db.close());

const day = tomorrow();
const booking = (over: Record<string, unknown> = {}) => ({
  service_id: 'cut', day, start_minute: 600, customer_name: 'Ada', ...over,
});
const refused = (status: number) => (error: unknown) => error instanceof BookingError && error.status === status;

test('migrations run once', async () => {
  assert.deepEqual(await migrate(db), []);
  assert.equal((await listServices(db)).length, 3);
});

test('slots leave out times that overlap a booking', () => {
  const slots = freeSlots([{ start_minute: 600, minutes: 60 }], 60);
  assert.deepEqual(slots.slice(0, 2), [540, 660]);
  assert.equal(slots.at(-1), 960);
});

test('a booking takes its time, and cancelling frees it', async () => {
  const id = await createBooking(db, booking());
  assert.deepEqual(await getBooking(db, id), {
    id, service: 'Cut and style', customer_name: 'Ada', day, start_minute: 600, minutes: 60, note: null, status: 'booked',
  });
  assert.ok(!(await findSlots(db, 'trim', day)).includes(630));
  await assert.rejects(createBooking(db, booking({ service_id: 'trim', start_minute: 630 })), refused(409));
  await cancelBooking(db, id);
  assert.ok((await findSlots(db, 'trim', day)).includes(630));
  assert.deepEqual(await listDay(db, day), []);
});

test('two requests for one time give one booking', async () => {
  const results = await Promise.allSettled([1, 2].map(() => createBooking(db, booking({ start_minute: 780 }))));
  assert.deepEqual(results.map((r) => r.status).sort(), ['fulfilled', 'rejected']);
});

test('a note is kept with its booking and shown in the schedule', async () => {
  const id = await createBooking(db, booking({ start_minute: 900, note: ' Allergic to lavender ' }));
  assert.equal((await getBooking(db, id))?.note, 'Allergic to lavender');
  assert.ok((await listDay(db, day)).some((row) => row.id === id && row.note === 'Allergic to lavender'));
  await assert.rejects(createBooking(db, booking({ start_minute: 840, note: 'x'.repeat(201) })), refused(400));
});

test('bad input is refused with a reason', async () => {
  await assert.rejects(createBooking(db, booking({ customer_name: '  ' })), refused(400));
  await assert.rejects(createBooking(db, booking({ service_id: 'nope' })), refused(400));
  await assert.rejects(createBooking(db, booking({ start_minute: 601 })), refused(400));
  await assert.rejects(createBooking(db, booking({ day: '2020-01-01' })), refused(400));
  await assert.rejects(cancelBooking(db, 'nope'), refused(404));
  assert.equal(await getBooking(db, 'nope'), null);
});

test('days and times read as people write them', () => {
  assert.ok(isDay('2028-02-29'));
  assert.ok(!isDay('2027-02-29'));
  assert.equal(clock(540), '9:00 am');
  assert.equal(clock(750), '12:30 pm');
});
