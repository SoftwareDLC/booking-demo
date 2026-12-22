import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { connect, type Db } from '../db/client.ts';
import { migrate } from '../db/migrate.ts';
import { currentStaff, signIn, signOut } from '../lib/staff.ts';

let db: Db;
before(async () => {
  db = await connect('', 'memory://');
  await migrate(db);
});
after(() => db.close());

const demo = () => signIn(db, ' Demo@CornerSalon.example ', 'demo-staff');

test('the right email and password sign in, and signing out ends only that sign-in', async () => {
  const [first, second] = [await demo(), await demo()];
  assert.ok(first && second && first !== second);
  assert.deepEqual(await currentStaff(db, first), { name: 'Demo stylist' });
  await signOut(db, first);
  assert.equal(await currentStaff(db, first), null);
  assert.deepEqual(await currentStaff(db, second), { name: 'Demo stylist' });
});

test('anything else is refused', async () => {
  assert.equal(await signIn(db, 'demo@cornersalon.example', 'wrong'), null);
  assert.equal(await signIn(db, 'nobody@cornersalon.example', 'demo-staff'), null);
  assert.equal(await signIn(db, null, null), null);
  assert.equal(await currentStaff(db, undefined), null);
  assert.equal(await currentStaff(db, 'made-up'), null);
});

test('a sign-in ends after 12 hours, and its token is not stored', async () => {
  const token = await demo();
  assert.ok(token);
  const [row] = await db.query<{ hours: number }>(
    'select round(extract(epoch from max(expires_at) - now()) / 3600)::int as hours from staff_sessions'
  );
  assert.equal(row.hours, 12);
  assert.deepEqual(await db.query('select 1 from staff_sessions where token_hash = $1', [token]), []);
  await db.query(`update staff_sessions set expires_at = now() - interval '1 second'`);
  assert.equal(await currentStaff(db, token), null);
});
