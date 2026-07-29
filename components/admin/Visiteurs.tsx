'use client';

import { useEffect, useState } from 'react';
import { css } from '@/lib/css';
import type { Visiteurs as VisiteursData } from '@/lib/types';
import { H1, MICRO, PANEL, segStyle } from './tokens';
import { useSupabase } from './useAdminData';

const MODES: [string, string][] = [['jour', 'Jour'], ['semaine', 'Semaine'], ['mois', 'Mois']];
const CONV_LABELS: [string, string][] = [
  ['whatsapp_click', 'Clics WhatsApp'],
  ['call_click', 'Clics Appeler'],
  ['reel_play', 'Lectures de reels'],
  ['form_submit', 'Formulaires envoyés'],
];

export default function Visiteurs() {
  const supabase = useSupabase();
  const [mode, setMode] = useState('jour');
  const [data, setData] = useState<VisiteursData | null>(null);

  useEffect(() => {
    let live = true;
    supabase.rpc('admin_visiteurs', { p_mode: mode }).then(({ data: d }) => {
      if (live) setData(d as unknown as VisiteursData);
    });
    return () => { live = false; };
  }, [supabase, mode]);

  if (!data) {
    return <div aria-label="Chargement" style={css('height:200px;background:rgba(250,247,244,.04);animation:nvSk 1.4s ease infinite')} />;
  }

  const max = Math.max(1, ...data.series.map((p) => Number(p.n)));
  const label = mode === 'mois' ? '12 DERNIERS MOIS' : mode === 'semaine' ? '12 DERNIÈRES SEMAINES' : '14 DERNIERS JOURS';
  const fmtBucket = (t: string) =>
    new Intl.DateTimeFormat('fr-DZ', mode === 'mois' ? { month: 'short', year: '2-digit' } : { day: '2-digit', month: 'short' })
      .format(new Date(t));
  const devices = Object.entries(data.devices).sort((a, b) => Number(b[1]) - Number(a[1]));

  return (
    <>
      <header style={css('display:flex;align-items:flex-end;justify-content:space-between;gap:20px;flex-wrap:wrap;margin-bottom:26px')}>
        <div>
          <div style={css('display:flex;align-items:center;gap:14px;margin-bottom:14px')}>
            <span style={css('font-size:10px;letter-spacing:.3em;color:#D9BC85')}>07</span>
            <span style={css('width:32px;height:1px;background:rgba(250,247,244,.25)')} />
            <span style={css('font-size:10px;letter-spacing:.3em;color:rgba(250,247,244,.55)')}>VISITEURS</span>
          </div>
          <h1 style={css(H1)}>Qui visite votre site.</h1>
        </div>
        <div role="group" aria-label="Granularité" style={css('display:flex;border:1px solid rgba(250,247,244,.18);border-radius:999px;overflow:hidden')}>
          {MODES.map(([v, l]) => (
            <button key={v} onClick={() => setMode(v)} aria-pressed={mode === v} style={css(segStyle(mode === v))}>{l}</button>
          ))}
        </div>
      </header>

      <div data-cols style={css('display:grid;grid-template-columns:1.5fr 1fr;gap:24px;margin-bottom:24px')}>
        <section aria-label="Visites dans le temps" style={css(PANEL)}>
          <div style={css('display:flex;justify-content:space-between;align-items:baseline;margin-bottom:18px')}>
            <span style={css(MICRO)}>VISITES — {label}</span>
            <span style={css('font-size:12px;color:rgba(250,247,244,.6)')}>{data.uniques} visiteurs uniques</span>
          </div>
          <div style={css('display:flex;align-items:flex-end;gap:6px;height:140px')}>
            {data.series.map((p) => (
              <div
                key={p.t}
                title={`${fmtBucket(p.t)} — ${p.n} vues`}
                style={css(`flex:1;min-width:4px;height:${Math.max(2, (Number(p.n) / max) * 100)}%;background:rgba(217,188,133,.55);transition:height .12s`)}
              />
            ))}
          </div>
          <p style={css('margin:16px 0 0;font-size:11px;font-weight:300;color:rgba(250,247,244,.45)')}>
            Visiteurs comptés via une empreinte anonyme salée quotidiennement — sans cookies, sans données personnelles.
          </p>
        </section>

        <section aria-label="Conversions" style={css(PANEL)}>
          <div style={css(`${MICRO};margin-bottom:6px`)}>CONVERSIONS</div>
          {CONV_LABELS.map(([key, l]) => (
            <div key={key} style={css('display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid rgba(250,247,244,.08);padding:12px 2px')}>
              <span style={css('font-size:13px;font-weight:300')}>{l}</span>
              <span style={css("font-family:'Cormorant Garamond',serif;font-size:24px;color:#D9BC85")}>{data.conversions[key] ?? 0}</span>
            </div>
          ))}
          <div style={css('border-top:1px solid rgba(250,247,244,.08);padding:12px 2px;display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap')}>
            <span style={css('font-size:13px;font-weight:300')}>Appareils</span>
            <span style={css('font-size:12px;color:rgba(250,247,244,.7)')}>
              {devices.length ? devices.map(([d, p]) => `${d.charAt(0).toUpperCase()}${d.slice(1)} ${p}%`).join(' · ') : '—'}
            </span>
          </div>
        </section>
      </div>

      <div data-cols style={css('display:grid;grid-template-columns:1fr 1fr;gap:24px')}>
        <section aria-label="Pages les plus vues" style={css(PANEL)}>
          <div style={css(`${MICRO};margin-bottom:6px`)}>PAGES LES PLUS VUES</div>
          {data.top_pages.length === 0 && <p style={css('margin:10px 0 0;font-size:12px;font-weight:300;color:rgba(250,247,244,.5)')}>Aucune donnée pour cette période.</p>}
          {data.top_pages.map((p) => (
            <div key={p.path} style={css('display:flex;justify-content:space-between;gap:12px;border-top:1px solid rgba(250,247,244,.08);padding:11px 2px')}>
              <span style={css('font-size:12px;font-weight:300;color:rgba(250,247,244,.8)')}>{p.path}</span>
              <span style={css('font-size:12px;color:rgba(250,247,244,.55)')}>{p.n}</span>
            </div>
          ))}
        </section>

        <section aria-label="Sources de trafic" style={css(PANEL)}>
          <div style={css(`${MICRO};margin-bottom:16px`)}>SOURCES</div>
          <div style={css('display:flex;flex-direction:column;gap:14px')}>
            {data.referrers.length === 0 && <p style={css('margin:0;font-size:12px;font-weight:300;color:rgba(250,247,244,.5)')}>Aucune donnée pour cette période.</p>}
            {data.referrers.map((r) => (
              <div key={r.name}>
                <div style={css('display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px')}>
                  <span style={css('font-weight:300')}>{r.name}</span>
                  <span style={css('color:rgba(250,247,244,.55)')}>{r.pct}%</span>
                </div>
                <div style={css('height:4px;background:rgba(250,247,244,.08)')}>
                  <div style={css(`height:4px;background:#D9BC85;width:${r.pct}%`)} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
