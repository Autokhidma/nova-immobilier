'use client';

import { useState } from 'react';
import { css } from '@/lib/css';
import Hov from '@/components/Hov';
import { DEAL_LABEL, STATUS_LABEL, TYPE_LABEL, formatDate, formatPrix, mediaUrl, slugify } from '@/lib/site';
import type { Bien } from '@/lib/types';
import BienEditor from './BienEditor';
import { BTN_GOLD, FIELD, MENU_ITEM, SKEL, STATUS_PILL, H1 } from './tokens';
import { useBienVues, useSupabase, type LoadState } from './useAdminData';

const COLS = 'grid-template-columns:64px 1.7fr .8fr .7fr .9fr .8fr .5fr .7fr 44px';
const QUARTIERS = ['Kiffane', 'Les Dahlias', 'Milka', 'Imama', 'Mansourah', 'Centre-ville', 'Chetouane'];

export default function Biens({
  rows, setRows, state, retry,
}: {
  rows: Bien[];
  setRows: (b: Bien[]) => void;
  state: LoadState;
  retry: () => void;
}) {
  const supabase = useSupabase();
  const vues = useBienVues();
  const [q, setQ] = useState('');
  const [fStatut, setFStatut] = useState('');
  const [fType, setFType] = useState('');
  const [fDeal, setFDeal] = useState('');
  const [fQuartier, setFQuartier] = useState('');
  const [editing, setEditing] = useState<Bien | null>(null);
  const [menu, setMenu] = useState<string | null>(null);

  const filtered = rows.filter((b) =>
    (!q || `${b.titre} ${b.quartier}`.toLowerCase().includes(q.toLowerCase())) &&
    (!fStatut || b.status === fStatut) &&
    (!fType || b.type === fType) &&
    (!fDeal || b.deal === fDeal) &&
    (!fQuartier || b.quartier === fQuartier));

  async function createBien() {
    const titre = 'Nouveau bien';
    const { data, error } = await supabase.from('biens').insert({
      titre, slug: `${slugify(titre)}-${Date.now().toString(36)}`,
      quartier: 'Kiffane', type: 'appartement', deal: 'vente', status: 'brouillon',
      position: rows.length + 1,
    }).select().single();
    if (error || !data) return;
    setRows([data as Bien, ...rows]);
    setEditing(data as Bien);
  }

  async function duplicate(b: Bien) {
    const { id, created_at, updated_at, published_at, ...rest } = b;
    void id; void created_at; void updated_at; void published_at;
    const { data } = await supabase.from('biens').insert({
      ...rest,
      titre: `${b.titre} (copie)`,
      slug: `${b.slug}-copie-${Date.now().toString(36)}`,
      status: 'brouillon',
    }).select().single();
    if (data) setRows([data as Bien, ...rows]);
    setMenu(null);
  }

  async function setStatus(b: Bien, status: Bien['status']) {
    const prev = rows;
    setRows(rows.map((r) => (r.id === b.id ? { ...r, status } : r)));
    setMenu(null);
    const { error } = await supabase.from('biens').update({ status }).eq('id', b.id);
    if (error) setRows(prev);
  }

  return (
    <>
      <header style={css('display:flex;align-items:flex-end;justify-content:space-between;gap:20px;flex-wrap:wrap;margin-bottom:24px')}>
        <div>
          <div style={css('display:flex;align-items:center;gap:14px;margin-bottom:14px')}>
            <span style={css('font-size:10px;letter-spacing:.3em;color:#D9BC85')}>02</span>
            <span style={css('width:32px;height:1px;background:rgba(250,247,244,.25)')} />
            <span style={css('font-size:10px;letter-spacing:.3em;color:rgba(250,247,244,.55)')}>BIENS</span>
          </div>
          <h1 style={css(H1)}>Votre catalogue.</h1>
        </div>
        <Hov as="button" onClick={createBien} style={BTN_GOLD} hover="background:#FAF7F4">NOUVEAU BIEN</Hov>
      </header>

      <div style={css('display:flex;gap:10px;flex-wrap:wrap;margin-bottom:20px')}>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher un bien…" aria-label="Recherche" style={css(`flex:1 1 200px;${FIELD};padding:11px 14px`)} />
        <select value={fStatut} onChange={(e) => setFStatut(e.target.value)} aria-label="Filtrer par statut" style={css(`${FIELD};font-size:12px`)}>
          <option value="">Tous statuts</option>
          {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select value={fType} onChange={(e) => setFType(e.target.value)} aria-label="Filtrer par type" style={css(`${FIELD};font-size:12px`)}>
          <option value="">Tous types</option>
          {Object.entries(TYPE_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select value={fDeal} onChange={(e) => setFDeal(e.target.value)} aria-label="Filtrer par transaction" style={css(`${FIELD};font-size:12px`)}>
          <option value="">Toutes transactions</option>
          {Object.entries(DEAL_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <select value={fQuartier} onChange={(e) => setFQuartier(e.target.value)} aria-label="Filtrer par quartier" style={css(`${FIELD};font-size:12px`)}>
          <option value="">Tous quartiers</option>
          {QUARTIERS.map((qt) => <option key={qt}>{qt}</option>)}
        </select>
      </div>

      {state === 'loading' && (
        <div aria-label="Chargement des biens" style={css('border:1px solid rgba(250,247,244,.12)')}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={css('display:grid;grid-template-columns:64px 1fr .6fr .5fr;gap:16px;align-items:center;padding:14px 18px;border-top:1px solid rgba(250,247,244,.08)')}>
              <div style={css('height:40px;background:rgba(250,247,244,.08);animation:nvSk 1.4s ease infinite')} />
              <div style={css(SKEL)} /><div style={css(`${SKEL};animation-delay:.2s`)} /><div style={css(`${SKEL};animation-delay:.4s`)} />
            </div>
          ))}
        </div>
      )}

      {state === 'error' && (
        <div role="alert" style={css('border:1px solid rgba(201,139,114,.5);padding:36px;text-align:center')}>
          <p style={css("margin:0;font-family:'Cormorant Garamond',serif;font-size:24px;color:#C98B72")}>Impossible de charger vos biens.</p>
          <p style={css('margin:10px 0 20px;font-size:13px;font-weight:300;color:rgba(250,247,244,.6)')}>
            Vérifiez votre connexion, puis réessayez. Vos données n&rsquo;ont pas été modifiées.
          </p>
          <button onClick={retry} style={css('background:none;border:1px solid #D9BC85;color:#D9BC85;font-size:10px;letter-spacing:.24em;padding:11px 24px;border-radius:999px;cursor:pointer')}>RÉESSAYER</button>
        </div>
      )}

      {state === 'ready' && filtered.length === 0 && (
        <div style={css('border:1px dashed rgba(250,247,244,.2);padding:48px 36px;text-align:center')}>
          <p style={css("margin:0;font-family:'Cormorant Garamond',serif;font-size:26px")}>Aucun bien pour l&rsquo;instant.</p>
          <p style={css('margin:10px 0 22px;font-size:13px;font-weight:300;color:rgba(250,247,244,.6)')}>
            Ajoutez votre premier bien — il n&rsquo;apparaîtra sur le site qu&rsquo;une fois publié.
          </p>
          <Hov as="button" onClick={createBien} style={BTN_GOLD} hover="background:#FAF7F4">NOUVEAU BIEN</Hov>
        </div>
      )}

      {state === 'ready' && filtered.length > 0 && (
        <>
          <div style={css('border:1px solid rgba(250,247,244,.12)')}>
            <div data-thead style={css(`display:grid;${COLS};gap:16px;padding:12px 18px;font-size:9px;letter-spacing:.24em;color:rgba(250,247,244,.5)`)}>
              <span /><span>TITRE</span><span>TYPE</span><span>TRANSACTION</span><span>PRIX</span><span>STATUT</span><span>VUES 30J</span><span>MODIFIÉ LE</span><span />
            </div>
            {filtered.map((b) => (
              <Hov key={b.id} data-row style={`display:grid;${COLS};gap:16px;align-items:center;padding:12px 18px;border-top:1px solid rgba(250,247,244,.08);transition:background .12s`} hover="background:rgba(250,247,244,.03)">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mediaUrl(b.cover_path) ?? '/assets/logo-dark.png'} alt="" style={css('width:64px;height:44px;object-fit:cover;grid-row:span 2')} />
                <Hov as="button" data-cell onClick={() => setEditing(b)}
                  style="background:none;border:none;color:#FAF7F4;text-align:left;padding:0;font-size:13px;font-weight:400;cursor:pointer;transition:color .12s" hover="color:#D9BC85">
                  {b.titre}
                  <span style={css('display:block;font-size:11px;font-weight:300;color:rgba(250,247,244,.5);margin-top:2px')}>{b.quartier}</span>
                </Hov>
                <span data-cell data-mhide style={css('font-size:12px;font-weight:300;color:rgba(250,247,244,.7)')}>{TYPE_LABEL[b.type]}</span>
                <span data-cell style={css('font-size:12px;font-weight:300;color:rgba(250,247,244,.7)')}>{DEAL_LABEL[b.deal]}</span>
                <span data-cell style={css('font-size:12px;color:#FAF7F4')}>{formatPrix(b)}</span>
                <span data-cell><span style={css(STATUS_PILL[b.status])}>{STATUS_LABEL[b.status]}</span></span>
                <span data-cell data-mhide style={css('font-size:12px;color:rgba(250,247,244,.6)')}>{vues[b.id] ?? 0}</span>
                <span data-cell data-mhide style={css('font-size:11px;font-weight:300;color:rgba(250,247,244,.5)')}>{formatDate(b.updated_at)}</span>
                <span data-cell style={css('position:relative')}>
                  <button onClick={() => setMenu(menu === b.id ? null : b.id)} aria-label={`Actions pour ${b.titre}`} aria-expanded={menu === b.id}
                    style={css('cursor:pointer;width:32px;height:32px;display:flex;align-items:center;justify-content:center;border:1px solid rgba(250,247,244,.16);border-radius:50%;background:none;color:rgba(250,247,244,.7);font-size:14px;letter-spacing:.1em')}>…</button>
                  {menu === b.id && (
                    <div style={css('position:absolute;right:0;top:38px;z-index:20;background:#0D0A05;border:1px solid rgba(250,247,244,.16);min-width:170px;display:flex;flex-direction:column;padding:6px 0;box-shadow:0 12px 32px rgba(0,0,0,.5)')}>
                      <Hov as="button" onClick={() => { setEditing(b); setMenu(null); }} style={MENU_ITEM} hover="color:#D9BC85">Modifier</Hov>
                      <Hov as="button" onClick={() => duplicate(b)} style={MENU_ITEM} hover="color:#D9BC85">Dupliquer</Hov>
                      <Hov as="button" onClick={() => setStatus(b, 'publie')} style={MENU_ITEM} hover="color:#D9BC85">Publier</Hov>
                      <Hov as="a" href={`/biens/${b.slug}`} target="_blank" rel="noopener" style={MENU_ITEM} hover="color:#D9BC85">Aperçu</Hov>
                      <Hov as="button" onClick={() => setStatus(b, 'archive')}
                        style={`${MENU_ITEM};color:rgba(250,247,244,.6);border-top:1px solid rgba(250,247,244,.1)`} hover="color:#C98B72">Archiver</Hov>
                    </div>
                  )}
                </span>
              </Hov>
            ))}
          </div>
          <p style={css('font-size:11px;font-weight:300;color:rgba(250,247,244,.45);margin-top:12px')}>
            {filtered.length} bien(s) — seuls les biens « Publié » sont visibles sur le site public.
          </p>
        </>
      )}

      {editing && (
        <BienEditor
          bien={editing}
          onClose={() => setEditing(null)}
          onSaved={(b) => setRows(rows.map((r) => (r.id === b.id ? b : r)))}
          onDeleted={(id) => { setRows(rows.filter((r) => r.id !== id)); setEditing(null); }}
        />
      )}
    </>
  );
}
