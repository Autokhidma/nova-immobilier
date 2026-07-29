'use client';

import { useEffect, useState } from 'react';
import { css } from '@/lib/css';
import Hov from '@/components/Hov';
import { mediaUrl } from '@/lib/site';
import { H1, MICRO, PANEL, segStyle } from './tokens';
import { useOverview } from './useAdminData';
import type { AdminView } from './AdminApp';

const PERIODS: [number, string][] = [[7, '7j'], [30, '30j'], [90, '90j']];

function delta(now: number, prev: number) {
  if (prev === 0) return now === 0 ? '±0 %' : '+100 %';
  const pct = Math.round(((now - prev) / prev) * 100);
  return `${pct >= 0 ? '+' : ''}${pct} %`;
}

const deltaStyle = (now: number, prev: number) =>
  `font-size:11px;letter-spacing:.1em;margin-top:10px;color:${now >= prev ? '#4E7A4A' : '#C98B72'}`;

function CountUp({ value }: { value: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setN(value);
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 900);
      setN(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{new Intl.NumberFormat('fr-DZ').format(n)}</>;
}

/** Builds the two polylines for the 30-day inline sparkline. */
function sparkPoints(series: { n: number }[]) {
  if (!series.length) return { line: '', area: '' };
  const max = Math.max(1, ...series.map((p) => p.n));
  const step = 560 / Math.max(1, series.length - 1);
  const pts = series.map((p, i) => `${(i * step).toFixed(1)},${(68 - (p.n / max) * 60).toFixed(1)}`);
  return { line: pts.join(' '), area: `0,72 ${pts.join(' ')} 560,72` };
}

export default function Overview({ go }: { go: (v: AdminView) => void }) {
  const [days, setDays] = useState(30);
  const { data, state } = useOverview(days);

  if (state === 'error') {
    return <p role="alert" style={css('font-size:14px;color:#C98B72')}>Impossible de charger les statistiques.</p>;
  }
  if (!data) {
    return <div aria-label="Chargement" style={css('height:200px;background:rgba(250,247,244,.04);animation:nvSk 1.4s ease infinite')} />;
  }

  const spark = sparkPoints(data.sparkline);
  const from = data.sparkline[0]?.d;
  const to = data.sparkline[data.sparkline.length - 1]?.d;
  const fmtDay = (d?: string) =>
    d ? new Intl.DateTimeFormat('fr-DZ', { day: '2-digit', month: 'short' }).format(new Date(d)).toUpperCase() : '';

  const kpis = [
    { label: 'VUES', value: data.vues.value, prev: data.vues.prev },
    { label: 'VISITEURS UNIQUES', value: data.uniques.value, prev: data.uniques.prev },
    { label: 'RÉSERVATIONS', value: data.reservations.value, prev: data.reservations.prev },
    { label: 'AVIS EN ATTENTE', value: data.avis.value, prev: data.avis.prev },
  ];

  const queue: [string, number, AdminView][] = [
    [`${data.queue.reservations_nouvelles} nouvelle(s) réservation(s)`, data.queue.reservations_nouvelles, 'resa'],
    [`${data.queue.avis_en_attente} avis à modérer`, data.queue.avis_en_attente, 'avis'],
    [`${data.queue.questions_en_attente} question(s) sans réponse`, data.queue.questions_en_attente, 'questions'],
    [`${data.queue.biens_brouillon} bien(s) en brouillon`, data.queue.biens_brouillon, 'biens'],
    [`${data.queue.reels_casses} reel(s) au lien cassé`, data.queue.reels_casses, 'videos'],
  ];
  const pending = queue.filter(([, n]) => n > 0);

  return (
    <>
      <header style={css('display:flex;align-items:flex-end;justify-content:space-between;gap:20px;flex-wrap:wrap;margin-bottom:32px')}>
        <div>
          <div style={css('display:flex;align-items:center;gap:14px;margin-bottom:14px')}>
            <span style={css('font-size:10px;letter-spacing:.3em;color:#D9BC85')}>01</span>
            <span style={css('width:32px;height:1px;background:rgba(250,247,244,.25)')} />
            <span style={css('font-size:10px;letter-spacing:.3em;color:rgba(250,247,244,.55)')}>VUE D&rsquo;ENSEMBLE</span>
          </div>
          <h1 style={css(H1)}>Bonjour, votre agence en un coup d&rsquo;œil.</h1>
        </div>
        <div role="group" aria-label="Période" style={css('display:flex;border:1px solid rgba(250,247,244,.18);border-radius:999px;overflow:hidden')}>
          {PERIODS.map(([d, label]) => (
            <button key={d} onClick={() => setDays(d)} aria-pressed={days === d} style={css(segStyle(days === d))}>
              {label}
            </button>
          ))}
        </div>
      </header>

      <div data-kpis style={css('display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:rgba(250,247,244,.12);border:1px solid rgba(250,247,244,.12);margin-bottom:28px')}>
        {kpis.map((k) => (
          <div key={k.label} style={css('background:#131007;padding:22px 22px 20px')}>
            <div style={css(MICRO)}>{k.label}</div>
            <div style={css("font-family:'Cormorant Garamond',serif;font-size:clamp(34px,3.4vw,48px);line-height:1.1;color:#D9BC85;margin-top:10px")}>
              <CountUp value={k.value} />
            </div>
            <div style={css(deltaStyle(k.value, k.prev))}>
              {delta(k.value, k.prev)}
              <span style={css('color:rgba(250,247,244,.45);letter-spacing:.06em')}> vs période préc.</span>
            </div>
          </div>
        ))}
      </div>

      <div data-cols style={css('display:grid;grid-template-columns:1.5fr 1fr;gap:24px;margin-bottom:28px')}>
        <section aria-label="Trafic sur 30 jours" style={css(PANEL)}>
          <div style={css('display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:16px')}>
            <span style={css(MICRO)}>TRAFIC — 30 DERNIERS JOURS</span>
            <span style={css('font-size:11px;color:rgba(250,247,244,.5)')}>{data.sparkline_total} vues</span>
          </div>
          <svg viewBox="0 0 560 72" preserveAspectRatio="none" style={css('width:100%;height:72px;display:block')} role="img" aria-label="Courbe des vues quotidiennes sur 30 jours">
            <polyline points={spark.area} fill="rgba(217,188,133,.1)" stroke="none" />
            <polyline points={spark.line} fill="none" stroke="#D9BC85" strokeWidth="1.5" />
          </svg>
          <div style={css('display:flex;justify-content:space-between;font-size:9px;letter-spacing:.2em;color:rgba(250,247,244,.4);margin-top:8px')}>
            <span>{fmtDay(from)}</span><span>{fmtDay(to)}</span>
          </div>
        </section>

        <section aria-label="À traiter" style={css(PANEL)}>
          <div style={css(`${MICRO};margin-bottom:14px`)}>À TRAITER</div>
          <div style={css('display:flex;flex-direction:column')}>
            {pending.length === 0 && (
              <p style={css('margin:0;font-size:13px;font-weight:300;color:rgba(250,247,244,.5)')}>Rien à traiter — tout est à jour.</p>
            )}
            {pending.map(([label, , view]) => (
              <Hov
                key={label}
                as="button"
                onClick={() => go(view)}
                style="display:flex;justify-content:space-between;align-items:center;gap:12px;background:none;border:none;border-top:1px solid rgba(250,247,244,.08);color:#FAF7F4;text-align:left;padding:12px 2px;font-size:13px;font-weight:300;cursor:pointer;transition:color .12s"
                hover="color:#D9BC85"
              >
                <span>{label}</span>
                <span aria-hidden="true" style={css('color:#D9BC85')}>&rarr;</span>
              </Hov>
            ))}
          </div>
        </section>
      </div>

      <section aria-label="Biens les plus vus" style={css(`${PANEL};margin-bottom:8px`)}>
        <div style={css(`${MICRO};margin-bottom:6px`)}>BIENS LES PLUS VUS</div>
        {data.top_biens.map((b, i) => (
          <Hov
            key={b.id}
            as="button"
            onClick={() => go('biens')}
            style="display:grid;grid-template-columns:36px 44px 1fr auto;align-items:center;gap:14px;width:100%;background:none;border:none;border-top:1px solid rgba(250,247,244,.08);color:#FAF7F4;text-align:left;padding:11px 2px;cursor:pointer;transition:background .12s"
            hover="background:rgba(250,247,244,.03)"
          >
            <span style={css('font-size:11px;letter-spacing:.2em;color:#D9BC85')}>{String(i + 1).padStart(2, '0')}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mediaUrl(b.cover_path) ?? '/assets/logo-dark.png'} alt="" style={css('width:44px;height:34px;object-fit:cover')} />
            <span style={css('font-size:13px;font-weight:300')}>
              {b.titre} <span style={css('color:rgba(250,247,244,.5)')}>— {b.quartier}</span>
            </span>
            <span style={css('font-size:12px;color:rgba(250,247,244,.6)')}>{b.vues} vues</span>
          </Hov>
        ))}
      </section>
    </>
  );
}
