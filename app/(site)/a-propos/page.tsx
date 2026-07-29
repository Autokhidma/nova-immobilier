import type { Metadata } from 'next';
import Link from 'next/link';
import { css } from '@/lib/css';
import Hov from '@/components/Hov';
import Grain from '@/components/site/Grain';
import SubNav from '@/components/site/SubNav';
import SubFooter from '@/components/site/SubFooter';
import Track from '@/components/site/Track';
import { getSettings } from '@/lib/queries';

export const metadata: Metadata = {
  title: 'À propos — Nova Immobilier, Tlemcen',
  description:
    'Agence immobilière indépendante installée à Kiffane, Tlemcen. Nos engagements, nos chiffres et notre façon de travailler.',
};

const STAT = 'border-left:1px solid rgba(250,247,244,.16);padding-left:22px';
const STAT_N = "font-family:'Cormorant Garamond',serif;font-size:clamp(44px,5vw,72px);line-height:1;color:#D9BC85";
const STAT_L = 'margin:12px 0 0;font-size:10px;letter-spacing:.26em;color:rgba(250,247,244,.6)';
const CARD = 'background:#131007;padding:clamp(26px,4vw,44px)';
const CARD_N = 'font-size:10px;letter-spacing:.26em;color:#D9BC85';
const CARD_H = "margin:14px 0 12px;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:25px";
const CARD_P = 'margin:0;font-size:14px;font-weight:300;line-height:1.8;color:rgba(250,247,244,.65)';
const BODY_P = 'margin:0;font-size:15px;font-weight:300;line-height:1.85;color:rgba(250,247,244,.78)';

const ENGAGEMENTS = [
  ['01', 'Confiance & transparence', '« Investissez à Tlemcen en toute confiance » n’est pas un slogan : c’est la promesse de la maison, de la première visite à la signature.'],
  ['02', 'Maîtrise locale', 'Kiffane, Les Dahlias, Milka… chaque annonce est ancrée à un quartier nommé de Tlemcen — jamais une localisation vague.'],
  ['03', 'Toujours joignables', 'Deux lignes mobiles, WhatsApp et Viber, disponibles h24 — pour Tlemcen comme pour la diaspora, quel que soit le fuseau horaire.'],
  ['04', 'Estimation réaliste', 'L’estimation est gratuite et sans complaisance : type, quartier, surface, état — pour vendre ou louer au juste prix.'],
];

export default async function AProposPage() {
  const s = await getSettings();
  const stats: [string, string][] = [
    [s.stat_biens, 'BIENS ACTIFS'],
    ['55K+', 'ABONNÉS CUMULÉS'],
    ['9', 'QUARTIERS COUVERTS'],
    ['h24', 'JOIGNABLES — 2 LIGNES'],
  ];

  return (
    <>
      <Track path="/a-propos" />
      <Grain />
      <SubNav current="apropos" whatsapp={s.whatsapp} />

      <header style={css('position:relative;padding:clamp(150px,20vw,240px) clamp(20px,5vw,72px) clamp(70px,9vw,120px);overflow:hidden')}>
        <div style={css('position:absolute;inset:0;overflow:hidden')}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=2000&q=80"
            alt=""
            style={css('width:100%;height:100%;object-fit:cover;opacity:.22')}
          />
          <span style={css('position:absolute;inset:0;background:linear-gradient(180deg,rgba(19,16,7,.7) 0%,#131007 92%)')} />
        </div>
        <div style={css('position:relative;max-width:1280px;margin:0 auto')}>
          <div style={css('display:flex;align-items:center;gap:18px;margin-bottom:26px;opacity:0;animation:nvFade .8s ease .2s forwards')}>
            <span style={css('font-size:11px;letter-spacing:.3em;color:#D9BC85')}>À PROPOS</span>
            <span style={css('display:inline-block;width:40px;height:1px;background:rgba(250,247,244,.25)')} />
            <span style={css('font-size:11px;letter-spacing:.3em;color:rgba(250,247,244,.6)')}>TLEMCEN, ALGÉRIE</span>
          </div>
          <h1 style={css("margin:0;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:clamp(38px,6.4vw,88px);line-height:1.08;max-width:1000px;opacity:0;animation:nvUp .9s cubic-bezier(.22,1,.36,1) .35s forwards")}>
            Une agence indépendante,<br />
            <span style={css('color:rgba(250,247,244,.55)')}>née sur le terrain — et sur vos écrans.</span>
          </h1>
        </div>
      </header>

      <section style={css('padding:clamp(40px,6vw,80px) clamp(20px,5vw,72px)')}>
        <div style={css('max-width:1280px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:clamp(36px,6vw,90px)')}>
          <div>
            <h2 style={css("margin:0;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:clamp(28px,3.6vw,48px);line-height:1.15;position:sticky;top:120px")}>
              La référence immobilière<br />
              <span style={css('color:#D9BC85;font-style:italic')}>à Tlemcen.</span>
            </h2>
          </div>
          <div style={css('display:flex;flex-direction:column;gap:20px;max-width:560px')}>
            <p style={css(BODY_P)}>
              Nova Immobilier est une agence immobilière indépendante installée à Kiffane, au cœur de Tlemcen. Achat,
              vente, location longue durée, location à la nuitée et estimation gratuite : nous accompagnons les
              habitants de la wilaya comme la diaspora algérienne qui investit depuis l&rsquo;étranger.
            </p>
            <p style={css(BODY_P)}>
              Notre particularité : chaque bien est présenté en vidéo, quartier par quartier. Plus de 55&nbsp;000
              personnes suivent nos visites sur Instagram et TikTok, et notre boutique Ouedkniss compte plus de{' '}
              {s.stat_biens} annonces actives.
            </p>
            <p style={css("margin:0;border-left:1px solid rgba(217,188,133,.5);padding-left:24px;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:21px;line-height:1.5;color:#D9BC85")}>
              « Chaque bien est ancré à un quartier nommé. Jamais une ville vague. »
            </p>
          </div>
        </div>
      </section>

      <section style={css('background:#0D0A05;border-top:1px solid rgba(250,247,244,.12);border-bottom:1px solid rgba(250,247,244,.12);padding:clamp(50px,7vw,90px) clamp(20px,5vw,72px);margin-top:clamp(50px,7vw,90px)')}>
        <div style={css('max-width:1280px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:clamp(28px,4vw,48px)')}>
          {stats.map(([n, label]) => (
            <div key={label} style={css(STAT)}>
              <div style={css(STAT_N)}>{n}</div>
              <p style={css(STAT_L)}>{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section style={css('padding:clamp(70px,10vw,140px) clamp(20px,5vw,72px)')}>
        <div style={css('max-width:1280px;margin:0 auto')}>
          <div style={css('display:flex;align-items:center;gap:18px;margin-bottom:clamp(32px,5vw,56px)')}>
            <span style={css('font-size:11px;letter-spacing:.3em;color:#D9BC85')}>NOS ENGAGEMENTS</span>
            <span style={css('display:inline-block;flex:1;height:1px;background:rgba(250,247,244,.12)')} />
          </div>
          <div style={css('display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1px;background:rgba(250,247,244,.12);border:1px solid rgba(250,247,244,.12)')}>
            {ENGAGEMENTS.map(([n, title, body]) => (
              <div key={n} style={css(CARD)}>
                <span style={css(CARD_N)}>{n}</span>
                <h3 style={css(CARD_H)}>{title}</h3>
                <p style={css(CARD_P)}>{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section style={css('position:relative;overflow:hidden;border-top:1px solid rgba(250,247,244,.12)')}>
        <div style={css('position:absolute;inset:0;overflow:hidden')}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=2000&q=80"
            alt=""
            style={css('width:100%;height:100%;object-fit:cover;opacity:.2')}
          />
          <span style={css('position:absolute;inset:0;background:linear-gradient(180deg,#131007 0%,rgba(19,16,7,.45) 50%,#131007 100%)')} />
        </div>
        <div style={css('position:relative;max-width:900px;margin:0 auto;padding:clamp(90px,13vw,170px) clamp(20px,5vw,72px);text-align:center')}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/logo-dark.png" alt="" style={css('width:150px;height:auto;margin:0 auto 30px;display:block')} />
          <p style={css("margin:0;font-family:'Cormorant Garamond',serif;font-style:italic;font-weight:400;font-size:clamp(24px,3.6vw,40px);line-height:1.45")}>
            « Que vous soyez à Kiffane ou à des milliers de kilomètres, vous méritez le même accompagnement : des
            biens réels, des prix justes, un interlocuteur qui répond. »
          </p>
          <p style={css('margin:26px 0 0;font-size:11px;letter-spacing:.3em;color:#D9BC85')}>L&rsquo;ÉQUIPE NOVA IMMOBILIER</p>
        </div>
      </section>

      <section style={css('border-top:1px solid rgba(250,247,244,.12);padding:clamp(70px,10vw,130px) clamp(20px,5vw,72px);text-align:center')}>
        <h2 style={css("margin:0;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:clamp(32px,5vw,64px)")}>
          Parlons de votre projet.
        </h2>
        <div style={css('display:flex;justify-content:center;gap:16px;flex-wrap:wrap;margin-top:34px')}>
          <Hov
            as={Link}
            href="/contact"
            style="display:inline-block;background:#D9BC85;color:#131007;padding:16px 34px;font-size:11px;letter-spacing:.22em;border-radius:999px;font-weight:500;transition:background .3s"
            hover="background:#FAF7F4"
          >
            NOUS CONTACTER
          </Hov>
          <Hov
            as={Link}
            href="/#biens"
            style="display:inline-block;border:1px solid rgba(250,247,244,.35);padding:16px 34px;font-size:11px;letter-spacing:.22em;border-radius:999px;transition:border-color .3s,color .3s"
            hover="border-color:#D9BC85;color:#D9BC85"
          >
            VOIR NOS BIENS
          </Hov>
        </div>
      </section>

      <SubFooter other="contact" />
    </>
  );
}
