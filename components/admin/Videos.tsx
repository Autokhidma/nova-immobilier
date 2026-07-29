'use client';

import { useRef, useState } from 'react';
import { css } from '@/lib/css';
import Hov from '@/components/Hov';
import { mediaUrl } from '@/lib/site';
import type { Bien, Reel } from '@/lib/types';
import { BTN_GOLD, FIELD, H1, MICRO, PANEL } from './tokens';
import { useSupabase, type LoadState } from './useAdminData';

type Preview = { platform: 'tiktok' | 'instagram'; external_id: string; titre: string; author_name: string; cover: string | null; duration_s: number | null; source_url: string };

/** Recognises a TikTok / Instagram permalink and pulls out the post id. */
function parseReelUrl(raw: string): { platform: 'tiktok' | 'instagram'; external_id: string } | null {
  try {
    const url = new URL(raw.trim());
    const host = url.hostname.replace(/^www\./, '');
    if (host.endsWith('tiktok.com')) {
      const id = url.pathname.match(/\/video\/(\d+)/)?.[1] ?? url.pathname.split('/').filter(Boolean).pop();
      return id ? { platform: 'tiktok', external_id: id } : null;
    }
    if (host.endsWith('instagram.com')) {
      const id = url.pathname.match(/\/(?:reel|reels|p)\/([^/]+)/)?.[1];
      return id ? { platform: 'instagram', external_id: id } : null;
    }
  } catch {
    return null;
  }
  return null;
}

const swStyle = (on: boolean) =>
  `width:38px;height:20px;border-radius:999px;border:1px solid ${on ? '#D9BC85' : 'rgba(250,247,244,.25)'};background:${on ? 'rgba(217,188,133,.3)' : 'none'};position:relative;cursor:pointer;transition:background .12s,border-color .12s;padding:0`;
const knobStyle = (on: boolean) =>
  `position:absolute;top:2px;left:${on ? '19px' : '2px'};width:14px;height:14px;border-radius:50%;background:${on ? '#D9BC85' : 'rgba(250,247,244,.5)'};transition:left .12s,background .12s;display:block`;

export default function Videos({
  rows, setRows, state, biens,
}: {
  rows: Reel[];
  setRows: (r: Reel[]) => void;
  state: LoadState;
  biens: Bien[];
}) {
  const supabase = useSupabase();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const dragFrom = useRef<number | null>(null);

  async function fetchMeta() {
    setError('');
    const parsed = parseReelUrl(url);
    if (!parsed) return setError('Lien TikTok ou Instagram non reconnu.');
    setLoading(true);
    try {
      const res = await fetch(`/api/reels/metadata?url=${encodeURIComponent(url)}`);
      const meta = await res.json();
      setPreview({
        platform: parsed.platform,
        external_id: parsed.external_id,
        titre: meta.title ?? 'Visite — Nova Immobilier',
        author_name: meta.author_name ?? '',
        cover: meta.thumbnail_url ?? null,
        duration_s: meta.duration ?? null,
        source_url: url.trim(),
      });
    } catch {
      setError('Impossible de récupérer les métadonnées.');
    }
    setLoading(false);
  }

  async function confirmAdd() {
    if (!preview) return;
    const { data, error: err } = await supabase.from('reels').insert({
      platform: preview.platform,
      external_id: preview.external_id,
      source_url: preview.source_url,
      titre: preview.titre,
      author_name: preview.author_name || null,
      cover_path: preview.cover,
      duration_s: preview.duration_s,
      position: rows.length + 1,
      is_published: true,
    }).select().single();
    if (err) return setError('Ce reel existe déjà ou n’a pas pu être ajouté.');
    setRows([...rows, data as Reel]);
    setPreview(null);
    setUrl('');
  }

  async function uploadMp4(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    setLoading(true);
    const path = `uploads/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;
    const { error: upErr } = await supabase.storage.from('reels').upload(path, file, { contentType: file.type });
    if (upErr) { setError('Envoi du MP4 impossible.'); setLoading(false); return; }
    const { data } = await supabase.from('reels').insert({
      platform: 'upload', video_path: path, titre: file.name.replace(/\.[^.]+$/, ''),
      position: rows.length + 1, is_published: true,
    }).select().single();
    if (data) setRows([...rows, data as Reel]);
    setLoading(false);
  }

  async function togglePublished(r: Reel) {
    const next = !r.is_published;
    setRows(rows.map((x) => (x.id === r.id ? { ...x, is_published: next } : x)));
    await supabase.from('reels').update({ is_published: next }).eq('id', r.id);
  }

  async function linkBien(r: Reel, bien_id: string) {
    setRows(rows.map((x) => (x.id === r.id ? { ...x, bien_id: bien_id || null } : x)));
    await supabase.from('reels').update({ bien_id: bien_id || null }).eq('id', r.id);
  }

  async function reorder(to: number) {
    const from = dragFrom.current;
    dragFrom.current = null;
    if (from == null || from === to) return;
    const next = [...rows];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setRows(next);
    await Promise.all(next.map((r, i) => supabase.from('reels').update({ position: i }).eq('id', r.id)));
  }

  return (
    <>
      <header style={css('margin-bottom:24px')}>
        <div style={css('display:flex;align-items:center;gap:14px;margin-bottom:14px')}>
          <span style={css('font-size:10px;letter-spacing:.3em;color:#D9BC85')}>03</span>
          <span style={css('width:32px;height:1px;background:rgba(250,247,244,.25)')} />
          <span style={css('font-size:10px;letter-spacing:.3em;color:rgba(250,247,244,.55)')}>EN VIDÉO</span>
        </div>
        <h1 style={css(H1)}>Vos reels sur le site.</h1>
      </header>

      <section aria-label="Ajouter un reel" style={css(`${PANEL};margin-bottom:26px`)}>
        <div style={css(`${MICRO};margin-bottom:12px`)}>AJOUTER UN REEL</div>
        <div style={css('display:flex;gap:10px;flex-wrap:wrap')}>
          <input type="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Collez un lien TikTok ou Instagram…" aria-label="Lien du reel" style={css(`flex:1 1 300px;${FIELD};padding:12px 14px`)} />
          <Hov as="button" onClick={fetchMeta} style={`${BTN_GOLD};padding:12px 24px`} hover="background:#FAF7F4">RÉCUPÉRER</Hov>
          <input ref={fileInput} type="file" accept="video/mp4,video/quicktime" hidden onChange={(e) => uploadMp4(e.target.files)} />
          <Hov as="button" onClick={() => fileInput.current?.click()}
            style="background:none;border:1px solid rgba(250,247,244,.25);color:rgba(250,247,244,.75);font-size:10px;letter-spacing:.24em;padding:12px 24px;border-radius:999px;cursor:pointer"
            hover="border-color:#D9BC85;color:#D9BC85">UPLOADER UN MP4</Hov>
        </div>
        <div style={css('display:flex;gap:8px;margin-top:12px')}>
          <span style={css('font-size:9px;letter-spacing:.22em;color:rgba(250,247,244,.5);border:1px solid rgba(250,247,244,.18);padding:5px 12px;border-radius:999px')}>TIKTOK</span>
          <span style={css('font-size:9px;letter-spacing:.22em;color:rgba(250,247,244,.5);border:1px solid rgba(250,247,244,.18);padding:5px 12px;border-radius:999px')}>INSTAGRAM</span>
        </div>
        {loading && <p style={css('margin:16px 0 0;font-size:12px;font-weight:300;color:rgba(250,247,244,.6)')}>Récupération des métadonnées…</p>}
        {error && <p role="alert" style={css('margin:16px 0 0;font-size:12px;color:#C98B72')}>{error}</p>}
        {preview && (
          <div style={css('display:flex;gap:16px;align-items:center;border:1px solid rgba(217,188,133,.4);padding:14px;margin-top:16px;flex-wrap:wrap')}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={preview.cover ?? '/assets/logo-dark.png'} alt="" style={css('width:54px;height:96px;object-fit:cover')} />
            <div style={css('flex:1;min-width:180px')}>
              <div style={css('font-size:9px;letter-spacing:.24em;color:#D9BC85')}>{preview.platform.toUpperCase()}</div>
              <div style={css('font-size:14px;margin-top:6px')}>{preview.titre}</div>
              <div style={css('font-size:12px;font-weight:300;color:rgba(250,247,244,.55);margin-top:4px')}>
                {preview.author_name || '—'} · {preview.duration_s ? `${preview.duration_s}s` : 'durée inconnue'}
              </div>
            </div>
            <div style={css('display:flex;gap:8px')}>
              <button onClick={confirmAdd} style={css('background:#D9BC85;color:#131007;border:none;font-size:10px;letter-spacing:.22em;font-weight:500;padding:11px 20px;border-radius:999px;cursor:pointer')}>CONFIRMER</button>
              <button onClick={() => setPreview(null)} style={css('background:none;border:1px solid rgba(250,247,244,.25);color:rgba(250,247,244,.7);font-size:10px;letter-spacing:.22em;padding:11px 20px;border-radius:999px;cursor:pointer')}>ANNULER</button>
            </div>
          </div>
        )}
      </section>

      {state === 'ready' && rows.length === 0 && (
        <div style={css('border:1px dashed rgba(250,247,244,.2);padding:44px;text-align:center')}>
          <p style={css("margin:0;font-family:'Cormorant Garamond',serif;font-size:24px")}>Aucun reel pour l&rsquo;instant.</p>
          <p style={css('margin:8px 0 0;font-size:13px;font-weight:300;color:rgba(250,247,244,.6)')}>Collez un lien TikTok ou Instagram pour commencer.</p>
        </div>
      )}

      <div style={css('display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:16px')}>
        {rows.map((r, i) => (
          <div
            key={r.id}
            draggable
            onDragStart={() => { dragFrom.current = i; }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => reorder(i)}
            style={css(`border:1px solid ${r.is_broken ? 'rgba(201,139,114,.6)' : 'rgba(250,247,244,.12)'};background:#131007;cursor:grab`)}
          >
            <div style={css('position:relative;aspect-ratio:9/16;overflow:hidden')}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mediaUrl(r.cover_path, 'reels') ?? '/assets/logo-dark.png'} alt={r.titre ?? ''} style={css('position:absolute;inset:0;width:100%;height:100%;object-fit:cover')} />
              <span style={css('position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,10,5,.4),transparent 40%,rgba(13,10,5,.8))')} />
              <span aria-hidden="true" title="Glisser pour réordonner" style={css('position:absolute;top:10px;left:10px;color:rgba(250,247,244,.8);font-size:14px;letter-spacing:2px;cursor:grab')}>⋮⋮</span>
              <span style={css('position:absolute;top:10px;right:10px;font-size:8px;letter-spacing:.2em;color:#FAF7F4;border:1px solid rgba(250,247,244,.4);padding:4px 8px;border-radius:999px')}>{r.platform.toUpperCase()}</span>
              {r.is_broken && (
                <span role="alert" style={css('position:absolute;left:10px;right:10px;bottom:64px;background:oklch(0.42 0.13 25);color:#FAF7F4;font-size:10px;letter-spacing:.14em;padding:6px 10px;text-align:center')}>
                  LIEN CASSÉ — À REMPLACER
                </span>
              )}
              <div style={css('position:absolute;left:10px;right:10px;bottom:10px')}>
                <div style={css('font-size:11px;line-height:1.4')}>{r.titre}</div>
                <div style={css('font-size:10px;font-weight:300;color:rgba(250,247,244,.6);margin-top:3px')}>
                  {r.play_count} lectures · {biens.find((b) => b.id === r.bien_id)?.titre ?? 'aucun bien'}
                </div>
              </div>
            </div>
            <div style={css('display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-top:1px solid rgba(250,247,244,.1)')}>
              <span style={css('font-size:9px;letter-spacing:.2em;color:rgba(250,247,244,.55)')}>PUBLIÉ</span>
              <button role="switch" aria-checked={r.is_published} aria-label="Publié sur le site" onClick={() => togglePublished(r)} style={css(swStyle(r.is_published))}>
                <span style={css(knobStyle(r.is_published))} />
              </button>
            </div>
            <label style={css('display:block;padding:0 12px 12px')}>
              <span style={css('font-size:9px;letter-spacing:.2em;color:rgba(250,247,244,.45)')}>BIEN LIÉ</span>
              <select value={r.bien_id ?? ''} onChange={(e) => linkBien(r, e.target.value)} style={css(`${FIELD};width:100%;box-sizing:border-box;font-size:11px;padding:7px 8px;margin-top:4px`)}>
                <option value="">Aucun</option>
                {biens.map((b) => <option key={b.id} value={b.id}>{b.titre}</option>)}
              </select>
            </label>
          </div>
        ))}
      </div>
    </>
  );
}
