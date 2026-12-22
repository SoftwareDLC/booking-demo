import { db } from '../db/client.ts';
import { listServices } from '../lib/bookings.ts';
import { tomorrow } from '../lib/slots.ts';
import { BookingForm } from './booking-form.tsx';

export const dynamic = 'force-dynamic';

export default async function BookPage() {
  return (
    <>
      <h1>Book an appointment</h1>
      <BookingForm services={await listServices(await db())} firstDay={tomorrow()} />
    </>
  );
}
