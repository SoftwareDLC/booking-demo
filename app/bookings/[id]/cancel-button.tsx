'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function CancelButton({ id }: { id: string }) {
  const router = useRouter();
  const [state, setState] = useState<'idle' | 'saving' | 'failed'>('idle');

  async function cancel() {
    setState('saving');
    const response = await fetch(`/api/bookings/${id}/cancel`, { method: 'POST' }).catch(() => null);
    if (response?.ok) router.refresh();
    else setState('failed');
  }

  return (
    <>
      <button className="quiet" onClick={cancel} disabled={state === 'saving'}>
        {state === 'saving' ? 'Cancelling…' : 'Cancel booking'}
      </button>
      {state === 'failed' && <p role="alert" className="error">Could not cancel. Try again.</p>}
    </>
  );
}
