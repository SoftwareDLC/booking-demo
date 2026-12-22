import { notFound } from 'next/navigation';
import { db } from '../../../db/client.ts';
import { getBooking } from '../../../lib/bookings.ts';
import { clock } from '../../../lib/slots.ts';
import { CancelButton } from './cancel-button.tsx';

export default async function BookingPage({ params }: { params: Promise<{ id: string }> }) {
  const booking = await getBooking(await db(), (await params).id);
  if (!booking) notFound();
  const cancelled = booking.status === 'cancelled';
  return (
    <>
      <h1>{cancelled ? 'Booking cancelled' : `You're booked, ${booking.customer_name}`}</h1>
      <dl>
        <dt>Service</dt>
        <dd>{booking.service}</dd>
        <dt>Day</dt>
        <dd>{booking.day}</dd>
        <dt>Time</dt>
        <dd>{clock(booking.start_minute)}, {booking.minutes} min</dd>
        {booking.note && (
          <>
            <dt>Note</dt>
            <dd>{booking.note}</dd>
          </>
        )}
      </dl>
      {!cancelled && <CancelButton id={booking.id} />}
    </>
  );
}
