import type { Metadata } from 'next';
import { css } from '@/lib/css';
import Hov from '@/components/Hov';
import Grain from '@/components/site/Grain';
import SubNav from '@/components/site/SubNav';
import SubFooter from '@/components/site/SubFooter';
import Track from '@/components/site/Track';
import { getSettings } from '@/lib/queries';
import { telHref, waHref } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Contact — Nova Immobilier, Tlemcen',
  description:
    'Contactez Nova Immobilier à Tlemcen : deux lignes, WhatsApp et Viber disponibles h24, agence à Kiffane, Les Dahlias.',
};

const CARD = 'background:#131007;padding:clamp(24px,3vw,36px)';
const LABEL = 'margin:0 0 14px;font-size:10px;letter-spacing:.3em;color:#D9BC85';
const SOCIAL = 'color:rgba(250,247,244,.75);transition:color .3s';

export default async function ContactPage() {
  const s = await getSettings();

  return (
    <>
      <Track path="/contact" />
      <Grain />
      <SubNav current="contact" whatsapp={s.whatsapp} />

      <header style={css('padding:clamp(150px,20vw,220px) clamp(20px,5vw,72px) clamp(40px,6vw,70px)')}>
        <div style={css('max-width:1280px;margin:0 auto')}>
          <div style={css('display:flex;align-items:center;gap:18px;margin-bottom:26px;opacity:0;animation:nvFade .8s ease .2s forwards')}>
            <span style={css('font-size:11px;letter-spacing:.3em;color:#D9BC85')}>CONTACT</span>
            <span style={css('display:inline-block;width:40px;height:1px;background:rgba(250,247,244,.25)')} />
            <span style={css('font-size:11px;letter-spacing:.3em;color:rgba(250,247,244,.6)')}>DISPONIBLE H24 — FR / AR</span>
          </div>
          <h1 style={css("margin:0;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:clamp(38px,6.4vw,88px);line-height:1.08;opacity:0;animation:nvUp .9s cubic-bezier(.22,1,.36,1) .35s forwards")}>
            Parlons de votre projet,<br />
            <span style={css('color:rgba(250,247,244,.55)')}>ici ou depuis l&rsquo;étranger.</span>
          </h1>
        </div>
      </header>

      <section style={css('padding:clamp(30px,4vw,50px) clamp(20px,5vw,72px) clamp(80px,11vw,150px)')}>
        <div style={css('max-width:1280px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:clamp(24px,4vw,48px)')}>
          <div style={css('display:flex;flex-direction:column;gap:1px;background:rgba(250,247,244,.12);border:1px solid rgba(250,247,244,.12)')}>
            <div style={css(CARD)}>
              <p style={css(LABEL)}>TÉLÉPHONE — WHATSAPP / VIBER</p>
              <a href={telHref(s.telephone)} style={css("display:block;font-family:'Cormorant Garamond',serif;font-size:clamp(24px,2.6vw,32px);transition:color .3s")}>
                {s.telephone}
              </a>
              <a href={telHref(s.telephone2)} style={css('display:block;font-size:15px;font-weight:300;color:rgba(250,247,244,.7);margin-top:8px;transition:color .3s')}>
                2e ligne — {s.telephone2}
              </a>
            </div>
            <div style={css(CARD)}>
              <p style={css(LABEL)}>EMAIL</p>
              <a href={`mailto:${s.email}`} style={css('font-size:15px;font-weight:300;transition:color .3s')}>{s.email}</a>
            </div>
            <div style={css(CARD)}>
              <p style={css(LABEL)}>AGENCE</p>
              <p style={css('margin:0;font-size:15px;font-weight:300;line-height:1.9;color:rgba(250,247,244,.8)')}>
                Kiffane, Les Dahlias<br />à côté du Café Arabica<br />Tlemcen — Algérie
              </p>
              <p style={css('margin:14px 0 0;font-size:13px;font-weight:300;color:rgba(250,247,244,.55)')}>
                Ouvert du samedi au jeudi, {s.horaires}<br />WhatsApp disponible h24
              </p>
            </div>
            <div style={css(CARD)}>
              <p style={css(LABEL)}>SUIVRE</p>
              <div style={css('display:flex;flex-direction:column;gap:9px;font-size:14px;font-weight:300')}>
                <a href={`https://www.instagram.com/${s.instagram}`} target="_blank" rel="noopener" style={css(SOCIAL)}>
                  Instagram — @{s.instagram}
                </a>
                <a href={`https://www.tiktok.com/@${s.tiktok}`} target="_blank" rel="noopener" style={css(SOCIAL)}>
                  TikTok — @{s.tiktok}
                </a>
                <a href={s.ouedkniss} target="_blank" rel="noopener" style={css(SOCIAL)}>
                  Boutique Ouedkniss — {s.stat_biens} annonces
                </a>
              </div>
            </div>
            <div style={css(`${CARD};display:flex;gap:12px;flex-wrap:wrap`)}>
              <Hov
                as="a"
                href={waHref(s.whatsapp)}
                target="_blank"
                rel="noopener"
                data-nv-event="whatsapp_click"
                style="flex:1 1 180px;text-align:center;background:#D9BC85;color:#131007;padding:15px 24px;font-size:11px;letter-spacing:.22em;border-radius:999px;font-weight:500;transition:background .3s"
                hover="background:#FAF7F4"
              >
                ÉCRIRE SUR WHATSAPP
              </Hov>
              <Hov
                as="a"
                href={telHref(s.telephone)}
                data-nv-event="call_click"
                style="flex:1 1 180px;text-align:center;border:1px solid rgba(250,247,244,.35);padding:15px 24px;font-size:11px;letter-spacing:.22em;border-radius:999px;transition:border-color .3s,color .3s"
                hover="border-color:#D9BC85;color:#D9BC85"
              >
                APPELER
              </Hov>
            </div>
          </div>

          <div style={css('display:flex;flex-direction:column;border:1px solid rgba(250,247,244,.12)')}>
            <div style={css('display:flex;justify-content:space-between;align-items:center;gap:12px;padding:18px 22px;border-bottom:1px solid rgba(250,247,244,.12)')}>
              <span style={css('font-size:10px;letter-spacing:.3em;color:rgba(250,247,244,.55)')}>NOUS TROUVER — KIFFANE, TLEMCEN</span>
              <a
                href="https://www.openstreetmap.org/?mlat=34.8983&mlon=-1.3169#map=15/34.8983/-1.3169"
                target="_blank"
                rel="noopener"
                style={css('font-size:10px;letter-spacing:.22em;color:#D9BC85')}
              >
                OUVRIR LA CARTE
              </a>
            </div>
            <div style={css('position:relative;flex:1;min-height:420px;background:#0D0A05')}>
              <iframe
                title="Carte — Nova Immobilier, Kiffane, Tlemcen"
                src="https://www.openstreetmap.org/export/embed.html?bbox=-1.3419%2C34.8843%2C-1.2919%2C34.9123&layer=mapnik&marker=34.8983%2C-1.3169"
                loading="lazy"
                style={css('position:absolute;inset:0;width:100%;height:100%;border:0;filter:invert(.88) grayscale(.85) contrast(.92) sepia(.28)')}
              />
              <span style={css('position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 0 1px rgba(250,247,244,.08),inset 0 0 90px rgba(13,10,5,.55)')} />
            </div>
            <p style={css('margin:0;padding:14px 22px;font-size:12px;font-weight:300;color:rgba(250,247,244,.55);border-top:1px solid rgba(250,247,244,.12)')}>
              Repère : à côté du Café Arabica, quartier Les Dahlias, Kiffane.
            </p>
          </div>
        </div>
      </section>

      <section style={css('border-top:1px solid rgba(250,247,244,.12);background:#0D0A05;padding:clamp(60px,9vw,110px) clamp(20px,5vw,72px);text-align:center')}>
        <p style={css('margin:0 0 18px;font-size:11px;letter-spacing:.34em;color:#D9BC85')}>ESTIMATION GRATUITE</p>
        <h2 style={css("margin:0;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:clamp(28px,4.4vw,54px);line-height:1.15")}>
          Envoyez le quartier, le type et la surface —<br />
          <em style={css('color:#D9BC85')}>on vous répond rapidement.</em>
        </h2>
      </section>

      <SubFooter other="apropos" />
    </>
  );
}
