'use client';

import { useEffect, useState } from 'react';
import { css } from '@/lib/css';
import Hov from '@/components/Hov';
import type { Integrations, Settings } from '@/lib/types';
import { BTN_GOLD, FIELD, H1, LABEL, MICRO, PANEL } from './tokens';
import { useSupabase } from './useAdminData';

const GRID = 'display:grid;grid-template-columns:1fr 1fr;gap:14px';

export default function Reglages({ settings, onSaved }: { settings: Settings; onSaved: (s: Settings) => void }) {
  const supabase = useSupabase();
  const [form, setForm] = useState<Settings>(settings);
  const [integrations, setIntegrations] = useState<Integrations | null>(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    supabase.from('integrations').select('*').single().then(({ data }) => setIntegrations(data as Integrations | null));
  }, [supabase]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setForm((f) => ({ ...f, [k]: v }));

  async function save() {
    const { id, ...rest } = form;
    void id;
    const { data, error } = await supabase.from('settings').update(rest).eq('id', true).select().single();
    if (error) return setToast('Échec de l’enregistrement.');
    onSaved(data as Settings);
    setToast('Réglages enregistrés.');
  }

  const expiry = integrations?.instagram_token_expires_at ? new Date(integrations.instagram_token_expires_at) : null;
  const daysLeft = expiry ? Math.ceil((expiry.getTime() - Date.now()) / 86400000) : null;
  const expiringSoon = daysLeft != null && daysLeft <= 14;

  return (
    <>
      <header style={css('margin-bottom:26px')}>
        <div style={css('display:flex;align-items:center;gap:14px;margin-bottom:14px')}>
          <span style={css('font-size:10px;letter-spacing:.3em;color:#D9BC85')}>08</span>
          <span style={css('width:32px;height:1px;background:rgba(250,247,244,.25)')} />
          <span style={css('font-size:10px;letter-spacing:.3em;color:rgba(250,247,244,.55)')}>RÉGLAGES</span>
        </div>
        <h1 style={css(H1)}>Réglages de l&rsquo;agence.</h1>
      </header>

      <div style={css('display:flex;flex-direction:column;gap:22px;max-width:720px')}>
        <section aria-label="Coordonnées" style={css(PANEL)}>
          <div style={css(`${MICRO};margin-bottom:16px`)}>COORDONNÉES PUBLIQUES</div>
          <div data-cols style={css(GRID)}>
            <label style={css(LABEL)}>TÉLÉPHONE / WHATSAPP<input value={form.telephone} onChange={(e) => set('telephone', e.target.value)} style={css(FIELD)} /></label>
            <label style={css(LABEL)}>2E LIGNE<input value={form.telephone2} onChange={(e) => set('telephone2', e.target.value)} style={css(FIELD)} /></label>
            <label style={css(LABEL)}>NUMÉRO WHATSAPP (INTERNATIONAL)<input value={form.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} style={css(FIELD)} /></label>
            <label style={css(LABEL)}>EMAIL<input value={form.email} onChange={(e) => set('email', e.target.value)} style={css(FIELD)} /></label>
            <label style={css(LABEL)}>ADRESSE<input value={form.adresse} onChange={(e) => set('adresse', e.target.value)} style={css(FIELD)} /></label>
            <label style={css(LABEL)}>HORAIRES<input value={form.horaires} onChange={(e) => set('horaires', e.target.value)} style={css(FIELD)} /></label>
          </div>
        </section>

        <section aria-label="Réseaux sociaux" style={css(PANEL)}>
          <div style={css(`${MICRO};margin-bottom:16px`)}>RÉSEAUX SOCIAUX</div>
          <div data-cols style={css(GRID)}>
            <label style={css(LABEL)}>INSTAGRAM<input value={form.instagram} onChange={(e) => set('instagram', e.target.value)} style={css(FIELD)} /></label>
            <label style={css(LABEL)}>TIKTOK<input value={form.tiktok} onChange={(e) => set('tiktok', e.target.value)} style={css(FIELD)} /></label>
            <label style={css(LABEL)}>BOUTIQUE OUEDKNISS<input value={form.ouedkniss} onChange={(e) => set('ouedkniss', e.target.value)} style={css(FIELD)} /></label>
          </div>
          {integrations && (
            <div role="status" style={css(`display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;border:1px solid ${expiringSoon ? 'rgba(201,139,114,.5)' : 'rgba(250,247,244,.16)'};padding:14px 16px;margin-top:16px`)}>
              <span style={css('font-size:12px;font-weight:300')}>
                <span style={css(`${expiringSoon ? 'color:#C98B72' : 'color:rgba(250,247,244,.55)'};letter-spacing:.14em;font-size:10px`)}>JETON INSTAGRAM</span>
                <span style={css('display:block;margin-top:4px;color:rgba(250,247,244,.8)')}>
                  {daysLeft == null
                    ? 'Aucun jeton enregistré — connectez le compte pour synchroniser les reels.'
                    : daysLeft <= 0
                      ? 'Expiré — renouvelez-le pour garder les reels synchronisés.'
                      : `Expire dans ${daysLeft} jour(s) (le ${new Intl.DateTimeFormat('fr-DZ', { day: 'numeric', month: 'long', year: 'numeric' }).format(expiry!)}) — renouvelez-le pour garder les reels synchronisés.`}
                </span>
              </span>
              <button onClick={() => setToast('Renouvellement à effectuer depuis la console Meta.')}
                style={css('background:none;border:1px solid #D9BC85;color:#D9BC85;font-size:9px;letter-spacing:.22em;padding:10px 18px;border-radius:999px;cursor:pointer')}>
                RENOUVELER
              </button>
            </div>
          )}
        </section>

        <section aria-label="Chiffres de la page d'accueil" style={css(PANEL)}>
          <div style={css(`${MICRO};margin-bottom:16px`)}>CHIFFRES AFFICHÉS SUR LE SITE</div>
          <div data-cols style={css(GRID)}>
            <label style={css(LABEL)}>BIENS ACTIFS<input value={form.stat_biens} onChange={(e) => set('stat_biens', e.target.value)} style={css(FIELD)} /></label>
            <label style={css(LABEL)}>ABONNÉS INSTAGRAM<input value={form.stat_instagram} onChange={(e) => set('stat_instagram', e.target.value)} style={css(FIELD)} /></label>
            <label style={css(LABEL)}>ABONNÉS TIKTOK<input value={form.stat_tiktok} onChange={(e) => set('stat_tiktok', e.target.value)} style={css(FIELD)} /></label>
            <label style={css(LABEL)}>LIKES TIKTOK<input value={form.stat_likes} onChange={(e) => set('stat_likes', e.target.value)} style={css(FIELD)} /></label>
          </div>
        </section>

        <section aria-label="Sécurité" style={css(PANEL)}>
          <div style={css(`${MICRO};margin-bottom:16px`)}>SÉCURITÉ</div>
          <div style={css('display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap')}>
            <span style={css('font-size:13px;font-weight:300')}>
              Double authentification
              <span style={css('display:block;font-size:11px;color:rgba(250,247,244,.5);margin-top:3px')}>
                Code demandé à chaque connexion depuis un nouvel appareil.
              </span>
            </span>
            <span style={css(integrations?.twofa_enabled
              ? 'font-size:10px;letter-spacing:.22em;color:#4E7A4A;border:1px solid rgba(78,122,74,.6);padding:7px 14px;border-radius:999px'
              : 'font-size:10px;letter-spacing:.22em;color:rgba(250,247,244,.5);border:1px solid rgba(250,247,244,.25);padding:7px 14px;border-radius:999px')}>
              {integrations?.twofa_enabled ? 'ACTIVÉE' : 'DÉSACTIVÉE'}
            </span>
          </div>
          <p style={css('margin:16px 0 0;font-size:11px;font-weight:300;color:rgba(250,247,244,.45)')}>
            Votre mot de passe n&rsquo;est jamais affiché ni stocké dans cette interface. Pour le changer, un lien
            sécurisé vous est envoyé par email.
          </p>
        </section>

        <div>
          <Hov as="button" onClick={save} style={`${BTN_GOLD};padding:14px 30px`} hover="background:#FAF7F4">ENREGISTRER LES RÉGLAGES</Hov>
        </div>
      </div>

      {toast && (
        <div role="status" style={css('position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:160;background:#0D0A05;border:1px solid #D9BC85;color:#FAF7F4;font-size:12px;font-weight:300;letter-spacing:.06em;padding:13px 24px;box-shadow:0 12px 32px rgba(0,0,0,.5)')}>
          {toast}
        </div>
      )}
    </>
  );
}
