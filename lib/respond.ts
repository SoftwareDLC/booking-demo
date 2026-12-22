import { BookingError } from './bookings.ts';

/** Runs a route's work and turns a BookingError into its status and message. */
export async function respond(work: () => Promise<unknown>, status = 200) {
  try {
    return Response.json(await work(), { status });
  } catch (error) {
    if (error instanceof BookingError) return Response.json({ error: error.message }, { status: error.status });
    console.error(error);
    return Response.json({ error: 'Something went wrong. Try again.' }, { status: 500 });
  }
}
