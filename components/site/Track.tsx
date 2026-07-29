'use client';

import { useEffect } from 'react';

/**
 * Cookie-less analytics beacon. The client only reports what page it is on;
 * the visitor fingerprint is derived server-side from a daily-rotating salt.
 */
export default function Track({ path, bienId }: { path: string; bienId?: string }) {
  useEffect(() => {
    const send = (body: Record<string, unknown>) =>
      navigator.sendBeacon?.('/api/track', new Blob([JSON.stringify(body)], { type: 'application/json' })) ??
      fetch('/api/track', { method: 'POST', body: JSON.stringify(body), keepalive: true });

    send({ kind: 'view', path, bien_id: bienId, referrer: document.referrer || null });

    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.('[data-nv-event]');
      if (!el) return;
      send({
        kind: 'event',
        name: el.getAttribute('data-nv-event'),
        bien_id: el.getAttribute('data-nv-bien') ?? bienId,
        reel_id: el.getAttribute('data-nv-reel'),
        path,
      });
    };

    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, [path, bienId]);

  return null;
}
