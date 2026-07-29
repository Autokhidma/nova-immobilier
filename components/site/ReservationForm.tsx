'use client';

import { useState } from 'react';
import { css } from '@/lib/css';
import { createClient } from '@/lib/supabase/client';

const FIELD = 'background:rgba(250,247,244,.04);border:1px solid rgba(250,247,244,.16);color:#FAF7F4;font-size:14px;font-weight:300;padding:12px;border-radius:2px;width:100%;box-sizing:border-box';
const LABEL = 'display:flex;flex-direction:column;gap:6px;font-size:10px;letter-spacing:.2em;color:rgba(250,247,244,.55)';

export default function ReservationForm({ bienId, seasonal }: { bienId: string; seasonal: boolean }) {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const nom = String(form.get('nom') ?? '').trim();
    const telephone = String(form.get('telephone') ?? '').trim();

    if (nom.length < 2 || nom.length > 120) return setError('Merci d’indiquer votre nom.'), setState('error');
    if (telephone.length < 6 || telephone.length > 20) return setError('Numéro de téléphone invalide.'), setState('error');

    setState('sending');
    setError('');

    const supabase = createClient();
    const { error: err } = await supabase.from('reservations').insert({
      bien_id: bienId,
      nom,
      telephone,
      email: String(form.get('email') ?? '').trim() || null,
      date_debut: String(form.get('date_debut') ?? '') || null,
      date_fin: String(form.get('date_fin') ?? '') || null,
      personnes: form.get('personnes') ? Number(form.get('personnes')) : null,
      message: String(form.get('message') ?? '').trim() || null,
      source: 'site',
      status: 'nouvelle',
    });

    if (err) {
      setError('L’envoi a échoué. Réessayez ou contactez-nous sur WhatsApp.');
      setState('error');
      return;
    }
    setState('done');
    navigator.sendBeacon?.(
      '/api/track',
      new Blob([JSON.stringify({ kind: 'event', name: 'form_submit', bien_id: bienId })], { type: 'application/json' }),
    );
  }

  if (state === 'done') {
    return (
      <div style={css('border:1px solid rgba(217,188,133,.5);padding:28px;text-align:center')}>
        <p style={css("margin:0;font-family:'Cormorant Garamond',serif;font-size:24px;color:#D9BC85")}>Demande envoyée.</p>
        <p style={css('margin:10px 0 0;font-size:13px;font-weight:300;color:rgba(250,247,244,.7)')}>
          Nous vous rappelons rapidement — en français ou en arabe.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} style={css('display:flex;flex-direction:column;gap:14px')}>
      <div style={css('display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:14px')}>
        <label style={css(LABEL)}>NOM<input name="nom" required maxLength={120} style={css(FIELD)} /></label>
        <label style={css(LABEL)}>TÉLÉPHONE<input name="telephone" required maxLength={20} inputMode="tel" style={css(FIELD)} /></label>
      </div>
      <label style={css(LABEL)}>EMAIL (FACULTATIF)<input name="email" type="email" style={css(FIELD)} /></label>
      {seasonal && (
        <div style={css('display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:14px')}>
          <label style={css(LABEL)}>ARRIVÉE<input name="date_debut" type="date" style={css(FIELD)} /></label>
          <label style={css(LABEL)}>DÉPART<input name="date_fin" type="date" style={css(FIELD)} /></label>
          <label style={css(LABEL)}>PERSONNES<input name="personnes" type="number" min={1} max={20} style={css(FIELD)} /></label>
        </div>
      )}
      <label style={css(LABEL)}>MESSAGE<textarea name="message" rows={3} maxLength={1000} style={css(`${FIELD};resize:vertical`)} /></label>
      {error && <p role="alert" style={css('margin:0;font-size:12px;color:#C98B72')}>{error}</p>}
      <button
        type="submit"
        disabled={state === 'sending'}
        style={css('align-self:flex-start;background:#D9BC85;color:#131007;border:none;font-size:11px;letter-spacing:.22em;font-weight:500;padding:15px 32px;border-radius:999px;cursor:pointer')}
      >
        {state === 'sending' ? 'ENVOI…' : 'ENVOYER LA DEMANDE'}
      </button>
    </form>
  );
}
