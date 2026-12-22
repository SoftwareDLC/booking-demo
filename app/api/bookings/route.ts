import { db } from '../../../db/client.ts';
import { createBooking } from '../../../lib/bookings.ts';
import { respond } from '../../../lib/respond.ts';

export async function POST(request: Request) {
  const input = await request.json().catch(() => null);
  return respond(async () => ({ id: await createBooking(await db(), input ?? {}) }), 201);
}
