'use client';

import { useEffect, useRef, useState } from 'react';
import { css } from '@/lib/css';
import Hov from '@/components/Hov';
import { formatDate, mediaUrl, slugify } from '@/lib/site';
import type { Bien, BienDeal, BienMedia, BienStatus, BienType } from '@/lib/types';
import { BTN_GHOST, BTN_GOLD, FIELD, LABEL, STATUS_PILL } from './tokens';
import { useSupabase } from './useAdminData';

const QUARTIERS = ['Kiffane', 'Les Dahlias', 'Milka', 'Imama', 'Mansourah', 'Centre-ville', 'Chetouane'];
const TYPES: [BienType, string][] = [
  ['appartement', 'Appartement'], ['villa', 'Villa'], ['maison', 'Maison'],
  ['terrain', 'Terrain'], ['local', 'Local commercial'], ['bureau', 'Bureau'],
];
const DEALS: [BienDeal, string][] = [
  ['vente', 'Vente'], ['location_longue', 'Location'], ['location_vacances', 'Nuitée'],
];
const EQUIPEMENTS = ['Garage', 'Jardin', 'Terrasse', 'Ascenseur', 'Cuisine équipée', 'Climatisation', 'Chauffage central', 'Meublé', 'Parking'];
const MAX_PHOTOS = 9;

const chipStyle = (on: boolean) =>
  `background:${on ? 'rgba(217,188,133,.16)' : 'none'};border:1px solid ${on ? '#D9BC85' : 'rgba(250,247,244,.2)'};color:${on ? '#D9BC85' : 'rgba(250,247,244,.7)'};font-size:11px;letter-spacing:.1em;padding:8px 14px;border-radius:999px;cursor:pointer;transition:background .12s,border-color .12s,color .12s`;

/** Re-encodes an upload to WebP in the browser so storage only ever holds WebP. */
async function toWebp(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1920 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('encode failed'))), 'image/webp', 0.85),
  );
}

export default function BienEditor({
  bien, onClose, onSaved, onDeleted,
}: {
  bien: Bien;
  onClose: () => void;
  onSaved: (b: Bien) => void;
  onDeleted: (id: string) => void;
}) {
  const supabase = useSupabase();
  const [form, setForm] = useState<Bien>(bien);
  const [medias, setMedias] = useState<BienMedia[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);
  const [delOpen, setDelOpen] = useState(false);
  const [delText, setDelText] = useState('');
  const [toast, setToast] = useState('');
  const [slugTouched, setSlugTouched] = useState(bien.slug !== '');
  const fileInput = useRef<HTMLInputElement>(null);
  const dragFrom = useRef<number | null>(null);

  useEffect(() => {
    supabase.from('bien_medias').select('*').eq('bien_id', bien.id).order('position')
      .then(({ data }) => setMedias((data as BienMedia[]) ?? []));
  }, [supabase, bien.id]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const set = <K extends keyof Bien>(k: K, v: Bien[K]) => setForm((f) => ({ ...f, [k]: v }));
  const num = (v: string) => (v.trim() === '' ? null : Number(v));

  async function save(status?: BienStatus) {
    const payload = {
      ...form,
      status: status ?? form.status,
      slug: form.slug || slugify(form.titre),
      cover_path: medias[0] ? medias[0].storage_path : form.cover_path,
    };
    const { data, error } = await supabase.from('biens').update({
      titre: payload.titre, slug: payload.slug, quartier: payload.quartier, type: payload.type,
      deal: payload.deal, status: payload.status, prix: payload.prix, prix_unite: payload.prix_unite,
      surface_m2: payload.surface_m2, pieces: payload.pieces, chambres: payload.chambres, sdb: payload.sdb,
      etage: payload.etage, description: payload.description, equipements: payload.equipements,
      cover_path: payload.cover_path, seo_title: payload.seo_title, seo_description: payload.seo_description,
    }).eq('id', bien.id).select().single();

    if (error) return setToast('Échec de l’enregistrement.');
    setForm(data as Bien);
    onSaved(data as Bien);
    setToast(status === 'publie' ? 'Bien publié.' : 'Brouillon enregistré.');
  }

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    const room = MAX_PHOTOS - medias.length;
    const batch = Array.from(files).slice(0, Math.max(0, room));
    if (!batch.length) return setToast(`Maximum ${MAX_PHOTOS} photos.`);

    setUploading(true);
    setUploadPct(0);
    const added: BienMedia[] = [];

    for (let i = 0; i < batch.length; i++) {
      try {
        const webp = await toWebp(batch[i]);
        const path = `${bien.id}/${Date.now()}-${i}.webp`;
        const { error } = await supabase.storage.from('biens').upload(path, webp, { contentType: 'image/webp' });
        if (error) throw error;
        const { data } = await supabase.from('bien_medias')
          .insert({ bien_id: bien.id, kind: 'image', storage_path: path, position: medias.length + i })
          .select().single();
        if (data) added.push(data as BienMedia);
      } catch {
        setToast('Une photo n’a pas pu être envoyée.');
      }
      setUploadPct(Math.round(((i + 1) / batch.length) * 100));
    }

    const next = [...medias, ...added];
    setMedias(next);
    setUploading(false);
    if (next[0] && !form.cover_path) {
      set('cover_path', next[0].storage_path);
      await supabase.from('biens').update({ cover_path: next[0].storage_path }).eq('id', bien.id);
    }
  }

  async function reorder(to: number) {
    const from = dragFrom.current;
    dragFrom.current = null;
    if (from == null || from === to) return;
    const next = [...medias];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setMedias(next);
    await Promise.all(next.map((m, i) => supabase.from('bien_medias').update({ position: i }).eq('id', m.id)));
    await supabase.from('biens').update({ cover_path: next[0].storage_path }).eq('id', bien.id);
    set('cover_path', next[0].storage_path);
  }

  async function removePhoto(m: BienMedia) {
    setMedias(medias.filter((x) => x.id !== m.id));
    await supabase.from('bien_medias').delete().eq('id', m.id);
    await supabase.storage.from('biens').remove([m.storage_path]);
  }

  async function confirmDelete() {
    const { error } = await supabase.from('biens').delete().eq('id', bien.id);
    if (error) return setToast('Suppression impossible.');
    if (medias.length) await supabase.storage.from('biens').remove(medias.map((m) => m.storage_path));
    onDeleted(bien.id);
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Éditeur de bien" style={css('position:fixed;inset:0;z-index:130;background:#131007;display:flex;flex-direction:column')}>
      <div style={css('display:flex;align-items:center;justify-content:space-between;gap:16px;padding:18px clamp(20px,3vw,40px);border-bottom:1px solid rgba(250,247,244,.12)')}>
        <div style={css('display:flex;align-items:center;gap:14px')}>
          <Hov as="button" onClick={onClose} aria-label="Fermer l'éditeur"
            style="background:none;border:1px solid rgba(250,247,244,.25);color:rgba(250,247,244,.8);width:36px;height:36px;border-radius:50%;cursor:pointer;font-size:15px"
            hover="border-color:#D9BC85;color:#D9BC85">&larr;</Hov>
          <span style={css("font-family:'Cormorant Garamond',serif;font-size:20px")}>{form.titre || 'Nouveau bien'}</span>
          <span style={css(STATUS_PILL[form.status])}>{form.status === 'publie' ? 'Publié' : form.status === 'brouillon' ? 'Brouillon' : form.status}</span>
        </div>
        <span style={css('font-size:10px;letter-spacing:.24em;color:rgba(250,247,244,.45)')} data-mhide>
          MODIFIÉ {formatDate(form.updated_at)}
        </span>
      </div>

      <div data-cols style={css('flex:1;overflow-y:auto;display:grid;grid-template-columns:1.2fr .8fr;gap:clamp(20px,3vw,40px);padding:clamp(20px,3vw,40px)')}>
        <div style={css('display:flex;flex-direction:column;gap:14px;max-width:640px')}>
          <label style={css(LABEL)}>TITRE
            <input value={form.titre} onChange={(e) => { set('titre', e.target.value); if (!slugTouched) set('slug', slugify(e.target.value)); }} style={css(`${FIELD};font-size:14px`)} />
          </label>
          <label style={css(LABEL)}>SLUG
            <input value={form.slug} onChange={(e) => { setSlugTouched(true); set('slug', slugify(e.target.value)); }} style={css(`${FIELD};color:rgba(250,247,244,.7)`)} />
          </label>

          <div data-cols style={css('display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px')}>
            <label style={css(LABEL)}>QUARTIER
              <select value={form.quartier} onChange={(e) => set('quartier', e.target.value)} style={css(FIELD)}>
                {QUARTIERS.map((q) => <option key={q}>{q}</option>)}
              </select>
            </label>
            <label style={css(LABEL)}>TYPE
              <select value={form.type} onChange={(e) => set('type', e.target.value as BienType)} style={css(FIELD)}>
                {TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
            <label style={css(LABEL)}>TRANSACTION
              <select value={form.deal} onChange={(e) => set('deal', e.target.value as BienDeal)} style={css(FIELD)}>
                {DEALS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </label>
          </div>

          <div data-cols style={css('display:grid;grid-template-columns:2fr 1fr;gap:12px')}>
            <label style={css(LABEL)}>PRIX (DA)
              <input inputMode="numeric" value={form.prix ?? ''} onChange={(e) => set('prix', num(e.target.value))} style={css(`${FIELD};font-size:14px`)} />
            </label>
            <label style={css(LABEL)}>UNITÉ
              <select value={form.prix_unite ?? 'DA'} onChange={(e) => set('prix_unite', e.target.value)} style={css(FIELD)}>
                <option value="DA">Prix total</option>
                <option value="DA/mois">DA / mois</option>
                <option value="DA/nuit">DA / nuit</option>
              </select>
            </label>
          </div>

          <div data-cols style={css('display:grid;grid-template-columns:repeat(5,1fr);gap:12px')}>
            <label style={css(LABEL)}>SURFACE M²<input inputMode="numeric" value={form.surface_m2 ?? ''} onChange={(e) => set('surface_m2', num(e.target.value))} style={css(FIELD)} /></label>
            <label style={css(LABEL)}>PIÈCES<input inputMode="numeric" value={form.pieces ?? ''} onChange={(e) => set('pieces', num(e.target.value))} style={css(FIELD)} /></label>
            <label style={css(LABEL)}>CHAMBRES<input inputMode="numeric" value={form.chambres ?? ''} onChange={(e) => set('chambres', num(e.target.value))} style={css(FIELD)} /></label>
            <label style={css(LABEL)}>SDB<input inputMode="numeric" value={form.sdb ?? ''} onChange={(e) => set('sdb', num(e.target.value))} style={css(FIELD)} /></label>
            <label style={css(LABEL)}>ÉTAGE<input inputMode="numeric" value={form.etage ?? ''} onChange={(e) => set('etage', num(e.target.value))} style={css(FIELD)} /></label>
          </div>

          <label style={css(LABEL)}>DESCRIPTION
            <textarea rows={5} value={form.description ?? ''} onChange={(e) => set('description', e.target.value)} style={css(`${FIELD};line-height:1.7;resize:vertical`)} />
          </label>

          <div>
            <div style={css('font-size:10px;letter-spacing:.2em;color:rgba(250,247,244,.55);margin-bottom:10px')}>ÉQUIPEMENTS</div>
            <div style={css('display:flex;gap:8px;flex-wrap:wrap')}>
              {EQUIPEMENTS.map((eq) => {
                const on = form.equipements.includes(eq);
                return (
                  <button key={eq} aria-pressed={on} onClick={() => set('equipements', on ? form.equipements.filter((x) => x !== eq) : [...form.equipements, eq])} style={css(chipStyle(on))}>
                    {eq}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={css('border-top:1px solid rgba(250,247,244,.1);padding-top:16px;display:flex;flex-direction:column;gap:14px')}>
            <div style={css('font-size:10px;letter-spacing:.26em;color:rgba(250,247,244,.55)')}>SEO</div>
            <label style={css(LABEL)}>TITRE SEO<input value={form.seo_title ?? ''} onChange={(e) => set('seo_title', e.target.value)} style={css(FIELD)} /></label>
            <label style={css(LABEL)}>DESCRIPTION SEO<textarea rows={2} value={form.seo_description ?? ''} onChange={(e) => set('seo_description', e.target.value)} style={css(`${FIELD};font-size:12px;resize:vertical`)} /></label>
          </div>

          <div style={css('border-top:1px solid rgba(201,139,114,.35);padding-top:16px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap')}>
            <span style={css('font-size:12px;font-weight:300;color:rgba(250,247,244,.55)')}>Zone dangereuse — cette action est irréversible.</span>
            <Hov as="button" onClick={() => setDelOpen(true)}
              style="background:none;border:1px solid rgba(201,139,114,.6);color:#C98B72;font-size:9px;letter-spacing:.22em;padding:10px 18px;border-radius:999px;cursor:pointer"
              hover="background:rgba(201,139,114,.12)">SUPPRIMER DÉFINITIVEMENT</Hov>
          </div>
        </div>

        <div>
          <div style={css('display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px')}>
            <span style={css('font-size:10px;letter-spacing:.26em;color:rgba(250,247,244,.55)')}>PHOTOS — GLISSER POUR RÉORDONNER</span>
            <span style={css('font-size:10px;color:rgba(250,247,244,.45)')}>{medias.length}/{MAX_PHOTOS}</span>
          </div>
          <div style={css('display:grid;grid-template-columns:repeat(3,1fr);gap:10px')}>
            {medias.map((m, i) => (
              <div
                key={m.id}
                draggable
                onDragStart={() => { dragFrom.current = i; }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => reorder(i)}
                style={css('position:relative;aspect-ratio:1;overflow:hidden;border:1px solid rgba(250,247,244,.12);cursor:grab')}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mediaUrl(m.storage_path)!} alt="Photo du bien" style={css('position:absolute;inset:0;width:100%;height:100%;object-fit:cover')} />
                {i === 0 && <span style={css('position:absolute;top:6px;left:6px;background:#D9BC85;color:#131007;font-size:8px;letter-spacing:.2em;font-weight:500;padding:4px 8px')}>COVER</span>}
                <button onClick={() => removePhoto(m)} aria-label="Supprimer la photo"
                  style={css('position:absolute;top:6px;right:6px;background:rgba(13,10,5,.7);border:1px solid rgba(250,247,244,.3);color:#FAF7F4;width:22px;height:22px;border-radius:50%;cursor:pointer;font-size:11px;line-height:1')}>×</button>
              </div>
            ))}
          </div>

          <input ref={fileInput} type="file" accept="image/*" multiple hidden onChange={(e) => upload(e.target.files)} />
          <Hov
            as="div"
            role="button"
            tabIndex={0}
            onClick={() => fileInput.current?.click()}
            onKeyDown={(e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') fileInput.current?.click(); }}
            onDragOver={(e: React.DragEvent) => e.preventDefault()}
            onDrop={(e: React.DragEvent) => { e.preventDefault(); upload(e.dataTransfer.files); }}
            style="margin-top:12px;border:1px dashed rgba(250,247,244,.25);padding:22px;text-align:center;cursor:pointer;transition:border-color .12s"
            hover="border-color:#D9BC85"
          >
            <div style={css('font-size:12px;font-weight:300;color:rgba(250,247,244,.7)')}>Déposez des photos ici ou cliquez pour parcourir</div>
            <div style={css('font-size:10px;color:rgba(250,247,244,.45);margin-top:6px')}>JPG / PNG — converties automatiquement en WebP</div>
            {uploading && (
              <div style={css('margin-top:14px')}>
                <div style={css('display:flex;justify-content:space-between;font-size:10px;letter-spacing:.14em;color:#D9BC85;margin-bottom:6px')}>
                  <span>CONVERSION WEBP…</span><span>{uploadPct}%</span>
                </div>
                <div style={css('height:3px;background:rgba(250,247,244,.1)')}>
                  <div style={css(`height:3px;background:#D9BC85;width:${uploadPct}%;transition:width .12s`)} />
                </div>
              </div>
            )}
          </Hov>
        </div>
      </div>

      <div style={css('display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:16px clamp(20px,3vw,40px);border-top:1px solid rgba(250,247,244,.12);background:#0D0A05')}>
        <span style={css('font-size:11px;font-weight:300;color:rgba(250,247,244,.45)')} data-mhide>
          Les modifications ne sont visibles qu&rsquo;après publication.
        </span>
        <div data-rowact style={css('display:flex;gap:10px;flex-wrap:wrap')}>
          <Hov as="button" onClick={() => save('brouillon')} style={BTN_GHOST} hover="border-color:#D9BC85;color:#D9BC85">ENREGISTRER LE BROUILLON</Hov>
          <Hov as="a" href={`/biens/${form.slug}`} target="_blank" rel="noopener" style={`${BTN_GHOST};display:inline-flex;align-items:center`} hover="border-color:#D9BC85;color:#D9BC85">APERÇU PUBLIC</Hov>
          <Hov as="button" onClick={() => save('publie')} style={`${BTN_GOLD};padding:12px 26px;letter-spacing:.22em`} hover="background:#FAF7F4">PUBLIER</Hov>
        </div>
      </div>

      {delOpen && (
        <div role="dialog" aria-modal="true" aria-label="Confirmer la suppression" style={css('position:fixed;inset:0;z-index:140;background:rgba(13,10,5,.8);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:20px')}>
          <div style={css('background:#131007;border:1px solid rgba(201,139,114,.5);max-width:440px;width:100%;padding:28px')}>
            <h2 style={css("margin:0;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:24px;color:#C98B72")}>Supprimer définitivement ?</h2>
            <p style={css('margin:12px 0 18px;font-size:13px;font-weight:300;line-height:1.7;color:rgba(250,247,244,.7)')}>
              Ce bien, ses photos et ses statistiques seront effacés. Pour confirmer, tapez le titre exact :
              <br /><strong style={css('font-weight:500;color:#FAF7F4')}>{form.titre}</strong>
            </p>
            <input value={delText} onChange={(e) => setDelText(e.target.value)} aria-label="Tapez le titre du bien pour confirmer" placeholder="Titre du bien…"
              style={css('width:100%;box-sizing:border-box;background:rgba(250,247,244,.04);border:1px solid rgba(250,247,244,.2);color:#FAF7F4;font-size:13px;padding:12px;border-radius:2px')} />
            <div style={css('display:flex;justify-content:flex-end;gap:10px;margin-top:18px')}>
              <button onClick={() => { setDelOpen(false); setDelText(''); }} style={css('background:none;border:1px solid rgba(250,247,244,.25);color:rgba(250,247,244,.75);font-size:10px;letter-spacing:.22em;padding:11px 20px;border-radius:999px;cursor:pointer')}>ANNULER</button>
              <button
                onClick={confirmDelete}
                disabled={delText !== form.titre}
                style={css(delText === form.titre
                  ? 'background:#C98B72;color:#131007;border:none;font-size:10px;letter-spacing:.22em;font-weight:500;padding:11px 20px;border-radius:999px;cursor:pointer'
                  : 'background:none;border:1px solid rgba(250,247,244,.15);color:rgba(250,247,244,.3);font-size:10px;letter-spacing:.22em;padding:11px 20px;border-radius:999px;cursor:not-allowed')}
              >
                SUPPRIMER
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div role="status" style={css('position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:160;background:#0D0A05;border:1px solid #D9BC85;color:#FAF7F4;font-size:12px;font-weight:300;letter-spacing:.06em;padding:13px 24px;box-shadow:0 12px 32px rgba(0,0,0,.5)')}>
          {toast}
        </div>
      )}
    </div>
  );
}
