import { cookies } from 'next/headers';
import { db } from '../../../db/client.ts';
import { SESSION_COOKIE, signOut } from '../../../lib/staff.ts';

export async function POST() {
  const jar = await cookies();
  await signOut(await db(), jar.get(SESSION_COOKIE)?.value);
  jar.delete(SESSION_COOKIE);
  return new Response(null, { status: 303, headers: { Location: '/sign-in' } });
}
