import { db } from '../../../db/client.ts';
import { findSlots } from '../../../lib/bookings.ts';
import { respond } from '../../../lib/respond.ts';

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  return respond(async () => ({ slots: await findSlots(await db(), params.get('service'), params.get('day')) }));
}
