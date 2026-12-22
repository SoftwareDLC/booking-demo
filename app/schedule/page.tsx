import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from '../../db/client.ts';
import { listDay } from '../../lib/bookings.ts';
import { clock, isDay, tomorrow } from '../../lib/slots.ts';
import { currentStaff, SESSION_COOKIE } from '../../lib/staff.ts';

export default async function SchedulePage({ searchParams }: { searchParams: Promise<{ day?: string }> }) {
  const staff = await currentStaff(await db(), (await cookies()).get(SESSION_COOKIE)?.value);
  if (!staff) redirect('/sign-in');
  const asked = (await searchParams).day;
  const day = isDay(asked) ? asked : tomorrow();
  const bookings = await listDay(await db(), day);
  return (
    <>
      <h1>Schedule</h1>
      <form className="row">
        <label className="field">
          Day
          <input key={day} type="date" name="day" required defaultValue={day} />
        </label>
        <button className="quiet">Show</button>
      </form>
      {bookings.length === 0 ? (
        <p className="muted">Nothing booked.</p>
      ) : (
        <table>
          <thead>
            <tr><th>Time</th><th>Customer</th><th>Service</th><th>Note</th></tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td>{clock(booking.start_minute)}</td>
                <td>{booking.customer_name}</td>
                <td>{booking.service}</td>
                <td>{booking.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <form method="post" action="/api/sign-out" className="signed-in">
        <span className="muted">Signed in as {staff.name}</span>
        <button className="quiet">Sign out</button>
      </form>
    </>
  );
}
