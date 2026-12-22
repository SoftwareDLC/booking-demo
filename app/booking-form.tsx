'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import type { Service } from '../lib/bookings.ts';
import { clock } from '../lib/slots.ts';

export function BookingForm({ services, firstDay }: { services: Service[]; firstDay: string }) {
  const router = useRouter();
  const [service, setService] = useState(services[0].id);
  const [day, setDay] = useState(firstDay);
  const [slots, setSlots] = useState<number[] | null>(null);
  const [start, setStart] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const abort = new AbortController();
    setSlots(null);
    setStart(null);
    fetch(`/api/slots?${new URLSearchParams({ service, day })}`, { signal: abort.signal })
      .then(async (response) => {
        const body = await response.json();
        if (!response.ok) throw new Error(body.error);
        setSlots(body.slots);
      })
      .catch((problem: Error) => {
        if (abort.signal.aborted) return;
        setSlots([]);
        setError(problem.message);
      });
    return () => abort.abort();
  }, [service, day, refresh]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          service_id: service, day, start_minute: start, customer_name: form.get('name'), note: form.get('note'),
        }),
      });
      const body = await response.json();
      if (response.ok) return router.push(`/bookings/${body.id}`);
      setError(body.error);
      if (response.status === 409) setRefresh((count) => count + 1);
    } catch {
      setError('Could not reach the server. Try again.');
    }
    setSaving(false);
  }

  return (
    <form onSubmit={submit}>
      <fieldset>
        <legend>Service</legend>
        <div className="choices">
          {services.map((item) => (
            <label key={item.id} className="choice">
              <input type="radio" name="service" checked={service === item.id} onChange={() => { setError(''); setService(item.id); }} />
              <strong>{item.name}</strong>
              <span>{item.minutes} min · ${item.price_cents / 100}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="field">
        Day
        <input type="date" required value={day} min={firstDay} onChange={(event) => { setError(''); setDay(event.target.value); }} />
      </label>
      <fieldset>
        <legend>Time</legend>
        {slots === null && <p className="muted">Finding times…</p>}
        {slots?.length === 0 && <p className="muted">No free times. Try another day.</p>}
        <div className="slots">
          {slots?.map((slot) => (
            <label key={slot} className="slot">
              <input type="radio" name="time" required checked={start === slot} onChange={() => setStart(slot)} />
              {clock(slot)}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="field">
        Your name
        <input name="name" required maxLength={80} autoComplete="off" />
      </label>
      <label className="field">
        Note (optional)
        <textarea name="note" rows={2} maxLength={200} />
      </label>
      {error && <p role="alert" className="error">{error}</p>}
      <button disabled={saving || start === null}>{saving ? 'Booking…' : 'Book'}</button>
    </form>
  );
}
