import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import type { Db } from '../db/client.ts';

export const SESSION_COOKIE = 'staff_session';
export const SESSION_HOURS = 12;

const derive = promisify<string, Buffer, number, Buffer>(scrypt);
const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
// Checked when no account matches, so an unknown email takes as long as a wrong password.
const NO_ACCOUNT = `${'00'.repeat(16)}:${'00'.repeat(32)}`;

async function matches(password: string, stored: string) {
  const [salt, key] = stored.split(':').map((part) => Buffer.from(part, 'hex'));
  return timingSafeEqual(await derive(password, salt, key.length), key);
}

/** A new sign-in's token, or null when the email and password do not match an account. */
export async function signIn(db: Db, email: unknown, password: unknown) {
  if (typeof email !== 'string' || typeof password !== 'string' || password.length > 200) return null;
  const [account] = await db.query<{ id: string; password_hash: string }>(
    'select id, password_hash from staff where email = $1',
    [email.trim().toLowerCase()]
  );
  const right = await matches(password, account?.password_hash ?? NO_ACCOUNT);
  if (!account || !right) return null;

  const token = randomBytes(32).toString('base64url');
  await db.query('delete from staff_sessions where expires_at <= now()');
  await db.query(
    'insert into staff_sessions (token_hash, staff_id, expires_at) values ($1, $2, now() + make_interval(hours => $3::int))',
    [hashToken(token), account.id, SESSION_HOURS]
  );
  return token;
}

/** Who a token belongs to, or null when it is missing, unknown or expired. */
export async function currentStaff(db: Db, token: string | undefined) {
  if (!token) return null;
  const [staff] = await db.query<{ name: string }>(
    `select s.name from staff_sessions t join staff s on s.id = t.staff_id
     where t.token_hash = $1 and t.expires_at > now()`,
    [hashToken(token)]
  );
  return staff ?? null;
}

export async function signOut(db: Db, token: string | undefined) {
  if (token) await db.query('delete from staff_sessions where token_hash = $1', [hashToken(token)]);
}
