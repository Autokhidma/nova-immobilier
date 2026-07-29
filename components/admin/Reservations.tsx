'use client';

import { useEffect, useMemo, useState } from 'react';
import { css } from '@/lib/css';
import Hov from '@/components/Hov';
import { relativeAge, telHref, waHref } from '@/lib/site';
import type { Bien, ResaStatus, Reservation } from '@/lib/types';
import { H1, MICRO, PANEL, SKEL, tabStyle } from './tokens';
import { useReservations, useSupabase } from './useAdminData';

const TABS: [ResaStatus, string][] = [
  ['nouvelle', 'Nouvelle'],
  ['contactee', 'Contactée'],
  ['confirmee', 'Confirmée'],
  ['terminee', 'Terminée'],
  ['annulee', 'Annulée'],
];

const COLS = 'grid-template-columns:1.1fr 1.3fr 1fr .5fr .7fr .7fr 1.4fr';
const CELL = 'font-size:12px;font-weight:300;color:rgba(250,247,244,.75)';
const ACT_GHOST = 'border:1px solid rgba(250,247,244,.25);color:rgba(250,247,244,.8);font-size:9px;letter-spacing:.2em;padding:8px 14px;border-radius:999px;display:inline-flex;align-items:center;transition:border-color .12s,color .12s';
const ACT_GOLD = 'background:#D9BC85;color:#131007;font-size:9px;letter-spacing:.2em;font-weight:500;padding:8px 14px;border-radius:999px;display:inline-flex;align-items:center;transition:background .12s';

const fmt = (d: string | null) =>
  d ? new Intl.DateTimeFormat('fr-DZ', { day: '2-digit', month: '2-digit' }).format(new Date(d)) : null;

function MonthCalendar({ reservations, biens }: { reservations: Reservation[]; biens: Bien[] }) {
  const seasonal = biens.find((b) => b.deal === 'location_vacances');
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const lead = (first.getDay() + 6) % 7; // Monday-first grid

  const booked = new Set<number>();
  const conflict = new Set<number>();
  reservations
    .filter((r) => (!seasonal || r.bien_id === seasonal.id) && r.date_debut)
    .forEach((r) => {
      const start = new Date(r.date_debut!);
      const end = r.date_fin ? new Date(r.date_fin) : start;
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        if (d.getFullYear() !== year || d.getMonth() !== month) continue;
        const day = d.getDate();
        if (r.status === 'confirmee') booked.add(day);
        else if (booked.has(day)) conflict.add(day);
      }
    });

  const cellStyle = (day: number) => {
    if (conflict.has(day)) return 'background:oklch(0.42 0.13 25);color:#FAF7F4;text-align:center;padding:7px 0;font-size:11px';
    if (booked.has(day)) return 'background:rgba(217,188,133,.35);border:1px solid #D9BC85;color:#FAF7F4;text-align:center;padding:6px 0;font-size:11px';
    return 'color:rgba(250,247,244,.7);text-align:center;padding:7px 0;font-size:11px';
  };

  return (
    <section aria-label="Calendrier location saisonnière" style={css(`${PANEL};max-width:460px`)}>
      <div style={css('display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px')}>
        <span style={css(MICRO)}>{(seasonal?.titre ?? 'LOCATION NUITÉE').toUpperCase()} — {(seasonal?.quartier ?? 'TLEMCEN').toUpperCase()}</span>
        <span style={css("font-size:12px;font-family:'Cormorant Garamond',serif;font-style:italic")}>
          {new Intl.DateTimeFormat('fr-DZ', { month: 'long', year: 'numeric' }).format(first)}
        </span>
      </div>
      <div style={css('display:grid;grid-template-columns:repeat(7,1fr);gap:4px;font-size:9px;letter-spacing:.14em;color:rgba(250,247,244,.45);text-align:center;margin-bottom:6px')}>
        {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i}>{d}</span>)}
      </div>
      <div style={css('display:grid;grid-template-columns:repeat(7,1fr);gap:4px')}>
        {Array.from({ length: lead }).map((_, i) => <span key={`x${i}`} />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const title = conflict.has(day) ? 'Conflit bloqué' : booked.has(day) ? 'Réservé' : 'Libre';
          return <span key={day} title={title} style={css(cellStyle(day))}>{day}</span>;
        })}
      </div>
      <div style={css('display:flex;gap:16px;margin-top:14px;font-size:10px;font-weight:300;color:rgba(250,247,244,.6);flex-wrap:wrap')}>
        <span style={css('display:flex;align-items:center;gap:6px')}>
          <span style={css('width:10px;height:10px;background:rgba(217,188,133,.35);border:1px solid #D9BC85')} />Réservé
        </span>
        <span style={css('display:flex;align-items:center;gap:6px')}>
          <span style={css('width:10px;height:10px;background:oklch(0.42 0.13 25)')} />Conflit bloqué
        </span>
      </div>
    </section>
  );
}

export default function Reservations({ biens }: { biens: Bien[] }) {
  const supabase = useSupabase();
  const { rows, setRows, state, retry } = useReservations();
  const [tab, setTab] = useState<ResaStatus>('nouvelle');
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    rows.forEach((r) => { c[r.status] = (c[r.status] ?? 0) + 1; });
    return c;
  }, [rows]);

  const visible = rows.filter((r) => r.status === tab);
  const bienOf = (id: string | null) => biens.find((b) => b.id === id);

  async function setStatus(id: string, status: ResaStatus) {
    const prev = rows;
    setRows(rows.map((r) => (r.id === id ? { ...r, status } : r)));
    const { error } = await supabase.from('reservations').update({ status }).eq('id', id);
    if (!error) return;
    setRows(prev);
    // 23P01 = exclusion_violation: the dates clash with an already-confirmed stay.
    setToast(
      error.code === '23P01'
        ? 'Dates déjà réservées pour ce bien — confirmation impossible.'
        : 'Mise à jour impossible. Réessayez.',
    );
  }

  async function saveNote(id: string, note_interne: string) {
    setRows(rows.map((r) => (r.id === id ? { ...r, note_interne } : r)));
    await supabase.from('reservations').update({ note_interne }).eq('id', id);
  }

  return (
    <>
      <header style={css('margin-bottom:24px')}>
        <div style={css('display:flex;align-items:center;gap:14px;margin-bottom:14px')}>
          <span style={css('font-size:10px;letter-spacing:.3em;color:#D9BC85')}>04</span>
          <span style={css('width:32px;height:1px;background:rgba(250,247,244,.25)')} />
          <span style={css('font-size:10px;letter-spacing:.3em;color:rgba(250,247,244,.55)')}>RÉSERVATIONS</span>
        </div>
        <h1 style={css(H1)}>Demandes &amp; séjours.</h1>
      </header>

      <div role="tablist" aria-label="Statut des réservations" style={css('display:flex;gap:8px;flex-wrap:wrap;margin-bottom:20px')}>
        {TABS.map(([value, label]) => (
          <button key={value} role="tab" aria-selected={tab === value} onClick={() => setTab(value)} style={css(tabStyle(tab === value))}>
            {label} · {counts[value] ?? 0}
          </button>
        ))}
      </div>

      {state === 'loading' && (
        <div aria-label="Chargement des réservations" style={css('border:1px solid rgba(250,247,244,.12)')}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} style={css('display:grid;grid-template-columns:1fr .7fr .5fr;gap:16px;padding:16px 18px;border-top:1px solid rgba(250,247,244,.08)')}>
              <div style={css(SKEL)} /><div style={css(`${SKEL};animation-delay:.2s`)} /><div style={css(`${SKEL};animation-delay:.4s`)} />
            </div>
          ))}
        </div>
      )}

      {state === 'error' && (
        <div role="alert" style={css('border:1px solid rgba(201,139,114,.5);padding:36px;text-align:center')}>
          <p style={css("margin:0;font-family:'Cormorant Garamond',serif;font-size:24px;color:#C98B72")}>Impossible de charger les réservations.</p>
          <button onClick={retry} style={css('margin-top:18px;background:none;border:1px solid #D9BC85;color:#D9BC85;font-size:10px;letter-spacing:.24em;padding:11px 24px;border-radius:999px;cursor:pointer')}>
            RÉESSAYER
          </button>
        </div>
      )}

      {state === 'ready' && visible.length === 0 && (
        <div style={css('border:1px dashed rgba(250,247,244,.2);padding:44px;text-align:center')}>
          <p style={css("margin:0;font-family:'Cormorant Garamond',serif;font-size:24px")}>Aucune demande dans ce statut.</p>
          <p style={css('margin:8px 0 0;font-size:13px;font-weight:300;color:rgba(250,247,244,.6)')}>
            Les nouvelles demandes du site apparaissent ici en premier.
          </p>
        </div>
      )}

      {state === 'ready' && visible.length > 0 && (
        <div style={css('border:1px solid rgba(250,247,244,.12);margin-bottom:26px')}>
          <div data-thead style={css(`display:grid;${COLS};gap:14px;padding:12px 18px;font-size:9px;letter-spacing:.24em;color:rgba(250,247,244,.5)`)}>
            <span>NOM</span><span>BIEN</span><span>DATES</span><span>PERS.</span><span>SOURCE</span><span>REÇUE</span><span>ACTIONS</span>
          </div>
          {visible.map((r) => {
            const b = bienOf(r.bien_id);
            const dates = r.date_debut ? `${fmt(r.date_debut)} → ${fmt(r.date_fin) ?? '—'}` : '—';
            return (
              <div key={r.id} data-row style={css(`display:grid;${COLS};gap:14px;align-items:center;padding:14px 18px;border-top:1px solid rgba(250,247,244,.08)`)}>
                <span data-cell style={css('grid-column:1/-1;font-size:13px')}>
                  {r.nom}
                  <span style={css('display:block;font-size:11px;font-weight:300;color:rgba(250,247,244,.5);margin-top:2px')}>{r.telephone}</span>
                </span>
                <span data-cell style={css(CELL)}>{b?.titre ?? '—'}</span>
                <span data-cell style={css(CELL)}>{dates}</span>
                <span data-cell data-mhide style={css('font-size:12px;color:rgba(250,247,244,.6)')}>{r.personnes ?? '—'}</span>
                <span data-cell data-mhide style={css('font-size:11px;letter-spacing:.14em;color:rgba(250,247,244,.6)')}>{(r.source ?? 'site').toUpperCase()}</span>
                <span data-cell style={css('font-size:11px;font-weight:300;color:#D9BC85')}>{relativeAge(r.created_at)}</span>
                <span data-cell data-rowact style={css('display:flex;gap:8px;flex-wrap:wrap')}>
                  <Hov as="a" href={telHref(r.telephone)} style={ACT_GHOST} hover="border-color:#D9BC85;color:#D9BC85">APPELER</Hov>
                  <Hov as="a" href={waHref(r.telephone)} target="_blank" rel="noopener" style={ACT_GOLD} hover="background:#FAF7F4">WHATSAPP</Hov>
                  <select
                    value={r.status}
                    onChange={(e) => setStatus(r.id, e.target.value as ResaStatus)}
                    aria-label={`Statut de la demande de ${r.nom}`}
                    style={css('background:rgba(250,247,244,.04);border:1px solid rgba(250,247,244,.16);color:#FAF7F4;font-size:11px;padding:7px 10px;border-radius:999px')}
                  >
                    {TABS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </span>
                <label data-cell style={css('grid-column:1/-1;display:block')}>
                  <span style={css('font-size:9px;letter-spacing:.24em;color:rgba(250,247,244,.45)')}>NOTE INTERNE</span>
                  <input
                    defaultValue={r.note_interne ?? ''}
                    onBlur={(e) => { if (e.target.value !== (r.note_interne ?? '')) saveNote(r.id, e.target.value); }}
                    placeholder="Visible par vous seul…"
                    style={css('margin-top:4px;width:100%;box-sizing:border-box;background:rgba(250,247,244,.04);border:1px solid rgba(250,247,244,.12);color:rgba(250,247,244,.75);font-size:11px;font-weight:300;font-style:italic;padding:8px 10px;border-radius:2px')}
                  />
                </label>
              </div>
            );
          })}
        </div>
      )}

      {state === 'ready' && <MonthCalendar reservations={rows} biens={biens} />}

      {toast && (
        <div role="status" style={css('position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:160;background:#0D0A05;border:1px solid #C98B72;color:#FAF7F4;font-size:12px;font-weight:300;letter-spacing:.06em;padding:13px 24px;box-shadow:0 12px 32px rgba(0,0,0,.5)')}>
          {toast}
        </div>
      )}
    </>
  );
}
