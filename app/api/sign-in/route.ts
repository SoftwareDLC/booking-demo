import { cookies } from 'next/headers';
import { db } from '../../../db/client.ts';
import { SESSION_COOKIE, SESSION_HOURS, signIn } from '../../../lib/staff.ts';

export async function POST(request: Request) {
  const form = await request.formData().catch(() => new FormData());
  const token = await signIn(await db(), form.get('email'), form.get('password'));
  if (token) {
    (await cookies()).set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: Boolean(process.env.VERCEL),
      maxAge: SESSION_HOURS * 3600,
    });
  }
  return new Response(null, { status: 303, headers: { Location: token ? '/schedule' : '/sign-in?failed=1' } });
}
