import { db } from '../../../../../db/client.ts';
import { cancelBooking } from '../../../../../lib/bookings.ts';
import { respond } from '../../../../../lib/respond.ts';

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return respond(async () => {
    await cancelBooking(await db(), id);
    return { id };
  });
}
