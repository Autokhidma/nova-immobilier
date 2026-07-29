import Link from 'next/link';
import { css } from '@/lib/css';
import Hov from '@/components/Hov';
import Grain from '@/components/site/Grain';
import HomeNav from '@/components/site/HomeNav';
import HomeMotion from '@/components/site/HomeMotion';
import Track from '@/components/site/Track';
import { getPublishedBiens, getPublishedReels, getSettings } from '@/lib/queries';
import { bienBadge, mediaUrl, parseStat, telHref, waHref } from '@/lib/site';

export const revalidate = 60;

const ACC_HEAD = 'display:grid;grid-template-columns:clamp(40px,6vw,90px) 1fr auto;align-items:center;gap:16px;padding:clamp(22px,3.4vw,38px) 0;cursor:pointer';
const ACC_NUM = 'font-size:12px;letter-spacing:.2em;color:var(--nv-accent,#D9BC85)';
const ACC_H3 = "margin:0;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:clamp(26px,3.8vw,52px);transition:color .4s,transform .5s cubic-bezier(.22,1,.36,1)";
const ACC_IC = 'font-size:22px;font-weight:300;color:rgba(250,247,244,.5);transition:transform .5s cubic-bezier(.22,1,.36,1)';
const ACC_BODY = 'max-height:0;overflow:hidden;transition:max-height .7s cubic-bezier(.22,1,.36,1)';
const ACC_INNER = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:clamp(24px,4vw,56px);padding:6px 0 clamp(28px,4vw,48px) clamp(40px,6vw,90px)';
const ACC_P = 'margin:0;max-width:440px;font-size:15px;font-weight:300;line-height:1.8;color:rgba(250,247,244,.72)';
const LABEL_ROW = 'display:flex;align-items:center;gap:18px';
const RULE = 'display:inline-block;width:40px;height:1px;background:rgba(250,247,244,.25)';
const NUM = 'font-size:11px;letter-spacing:.3em;color:var(--nv-accent,#D9BC85)';
const CAPTION = 'font-size:11px;letter-spacing:.3em;color:rgba(250,247,244,.6)';
const H2 = "margin:0;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:clamp(32px,4.6vw,64px);line-height:1.1";
const CARD_META = 'display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:18px 2px 0;border-bottom:1px solid rgba(250,247,244,.12);padding-bottom:16px';
const CARD_H3 = "margin:0;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:26px";
const CARD_BADGE = 'font-size:10px;letter-spacing:.26em;color:var(--nv-accent,#D9BC85)';
const REEL_SCRIM = 'position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,10,5,.35) 0%,transparent 35%,transparent 55%,rgba(13,10,5,.78) 100%)';
const REEL_CHIP = 'position:absolute;top:14px;right:14px;font-size:9px;letter-spacing:.26em;color:#FAF7F4;border:1px solid rgba(250,247,244,.4);padding:6px 10px;border-radius:999px';
const REEL_PLAY = 'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:56px;height:56px;border-radius:50%;border:1px solid var(--nv-accent,#D9BC85);display:flex;align-items:center;justify-content:center;background:rgba(13,10,5,.35);backdrop-filter:blur(4px)';
const REEL_CAP = 'position:absolute;left:16px;right:16px;bottom:16px;font-size:11px;letter-spacing:.18em;color:rgba(250,247,244,.85)';
const STEP_DOT = 'position:absolute;left:calc(-1 * clamp(32px,4vw,48px) - 5px);top:6px;width:11px;height:11px;border-radius:50%;border:1px solid var(--nv-accent,#D9BC85);background:#131007';
const STEP_LBL = 'font-size:11px;letter-spacing:.3em;color:var(--nv-accent,#D9BC85)';
const STEP_H3 = "margin:12px 0 14px;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:clamp(24px,3vw,38px)";
const STEP_P = 'margin:0;max-width:460px;font-size:15px;font-weight:300;line-height:1.8;color:rgba(250,247,244,.72)';
const ENG_CARD = 'background:#131007;padding:clamp(28px,4vw,48px)';
const ENG_H3 = "margin:0 0 14px;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:26px";
const ENG_P = 'margin:0;font-size:14px;font-weight:300;line-height:1.8;color:rgba(250,247,244,.65)';
const FOOT_LBL = 'margin:0 0 18px;font-size:10px;letter-spacing:.3em;color:var(--nv-accent,#D9BC85)';
const FOOT_LINK = 'color:rgba(250,247,244,.75)';
const IMG_WRAP = 'overflow:hidden;height:clamp(200px,26vw,300px)';
const IMG = 'width:100%;height:100%;object-fit:cover;transition:transform .7s ease';

const NOVA = 'NOVA'.split('');
const IMMOBILIER = 'IMMOBILIER'.split('');

const MARQUEE = (biens: string, ig: string, tt: string, likes: string) =>
  `${biens} BIENS ACTIFS  ·  ${ig} ABONNÉS INSTAGRAM  ·  ${tt} ABONNÉS TIKTOK  ·  ${likes} LIKES  ·  KIFFANE — TLEMCEN  ·  DISPONIBLE H24  ·  `;

const SERVICES: [string, string, string, string][] = [
  ['01', 'Vente', 'Appartements F3, F4 et F5, duplex, villas et maisons R+2 — des biens haut standing, prêts à habiter, présentés en vidéo et ancrés à leur quartier.', 'photo-1600607687939-ce8a6c25118c'],
  ['02', 'Location longue durée', 'Des locations à l’année dans les quartiers de Tlemcen, pour habiter ou pour un local professionnel — chaque annonce précise le quartier, la surface et l’essentiel.', 'photo-1502005229762-cf1b2da7c5d6'],
  ['03', 'Location vacances & nuitée', 'Courts séjours, Airbnb et location à la nuitée — des biens meublés, disponibles h24, pour vos passages à Tlemcen.', 'photo-1600210492486-724fe5c67fb0'],
  ['04', 'Estimation gratuite', 'Une évaluation gratuite et réaliste de votre bien — type, quartier, surface, état — pour vendre ou louer au juste prix.', 'photo-1600585154340-be6161a56a0c'],
  ['05', 'Investissement diaspora', 'Achetez à Tlemcen depuis l’étranger : visites en vidéo, interlocuteur joignable sur WhatsApp et Viber, accompagnement à distance de bout en bout.', 'photo-1512917774080-9991f1c4c750'],
  ['06', 'Locaux commerciaux & terrains', 'Locaux commerciaux, showrooms, bureaux et terrains — pour implanter ou développer votre activité à Tlemcen.', 'photo-1441986300917-64674bd600d8'],
];

const SERVICE_ALT = ['Intérieur contemporain', 'Salon lumineux', 'Chambre meublée', 'Façade résidentielle', 'Villa avec piscine', 'Local commercial'];

const PROCESS: [string, string, string][] = [
  ['ÉTAPE 01', 'Estimation gratuite', 'Parlez-nous de votre bien ou de votre projet — type, quartier, surface, état. L’évaluation est gratuite et réaliste.'],
  ['ÉTAPE 02', 'Visite — sur place ou en vidéo', 'Visites à Tlemcen ou à distance, en vidéo verticale — le format que nous produisons chaque jour pour Instagram et TikTok.'],
  ['ÉTAPE 03', 'Accompagnement complet', 'De la première visite à la signature — un interlocuteur joignable h24, sur deux lignes, WhatsApp et Viber.'],
];

const ENGAGEMENTS: [string, string, string][] = [
  ['', 'Confiance & transparence', '« Investissez à Tlemcen en toute confiance » n’est pas un slogan : c’est la promesse de la maison.'],
  ['80', 'Maîtrise locale', 'Chaque bien est ancré à un quartier nommé de Tlemcen — jamais une localisation vague.'],
  ['160', 'Toujours joignables', 'Deux lignes mobiles, WhatsApp et Viber — disponible h24, ici et à l’étranger.'],
  ['240', 'Estimation réaliste', 'L’estimation gratuite est l’un de nos trois services phares — sans complaisance, au juste prix.'],
];

export default async function HomePage() {
  const [s, biens, reels] = await Promise.all([getSettings(), getPublishedBiens(), getPublishedReels()]);
  const wa = waHref(s.whatsapp);
  const stats = [
    { ...parseStat(s.stat_biens), label: 'BIENS ACTIFS AU CATALOGUE', delay: '' },
    { ...parseStat(s.stat_instagram), label: 'ABONNÉS INSTAGRAM', delay: '80' },
    { ...parseStat(s.stat_tiktok), label: 'ABONNÉS TIKTOK', delay: '160' },
    { ...parseStat(s.stat_likes), label: 'LIKES SUR TIKTOK', delay: '240' },
  ];
  const marquee = MARQUEE(s.stat_biens, s.stat_instagram, s.stat_tiktok, s.stat_likes);

  return (
    <>
      <Track path="/" />
      <HomeMotion />
      <Grain />

      <div data-curtain style={css('position:fixed;inset:0;z-index:200;background:#0D0A05;display:flex;align-items:center;justify-content:center;animation:nvCurtain 1s cubic-bezier(.76,0,.24,1) .9s forwards')}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/logo-dark.png" alt="Nova Immobilier" style={css('width:190px;height:auto;opacity:0;animation:nvFade .5s ease .1s forwards')} />
      </div>

      <div data-progress style={css('position:fixed;top:0;left:0;right:0;height:2px;z-index:120;background:var(--nv-accent,#D9BC85);transform:scaleX(0);transform-origin:left')} />
      <div data-cur-ring style={css('display:none;position:fixed;top:0;left:0;width:36px;height:36px;margin:-18px 0 0 -18px;border-radius:50%;background:#FAF7F4;mix-blend-mode:difference;z-index:150;pointer-events:none;transition:width .3s,height .3s,margin .3s')} />
      <div data-cur-dot style={css('display:none;position:fixed;top:0;left:0;width:5px;height:5px;margin:-2.5px 0 0 -2.5px;border-radius:50%;background:var(--nv-accent,#D9BC85);z-index:151;pointer-events:none')} />

      <HomeNav whatsapp={s.whatsapp} />

      <header id="hero" style={css('position:relative;height:100vh;min-height:640px;overflow:hidden;background:#0D0A05')}>
        <div style={css('position:absolute;inset:0;overflow:hidden')}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=2200&q=80"
            alt="Villa contemporaine au crépuscule"
            style={css('width:100%;height:100%;object-fit:cover;transform-origin:62% 42%;animation:nvKen 28s cubic-bezier(.2,.4,.4,1) forwards')}
          />
        </div>
        <div style={css('position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,10,5,.62) 0%,rgba(13,10,5,.18) 42%,rgba(13,10,5,.82) 100%)')} />
        <div style={css('position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 45%,transparent 45%,rgba(13,10,5,.72) 100%)')} />

        <div style={css('position:absolute;left:clamp(20px,5vw,72px);right:clamp(20px,5vw,72px);bottom:clamp(88px,15vh,180px)')}>
          <div style={css('display:flex;align-items:center;gap:18px;margin-bottom:clamp(20px,3vh,36px);opacity:0;animation:nvFade 1s ease 1.5s forwards')}>
            <span style={css('display:inline-block;width:52px;height:1px;background:var(--nv-accent,#D9BC85)')} />
            <span data-scramble style={css('font-size:11px;letter-spacing:.34em;color:var(--nv-accent,#D9BC85)')}>
              AGENCE IMMOBILIÈRE — TLEMCEN, ALGÉRIE
            </span>
          </div>
          <h1 style={css('margin:0')}>
            <span aria-label="NOVA" style={css("display:block;font-family:'Cormorant Garamond',serif;font-weight:500;font-size:clamp(80px,16vw,224px);line-height:.88;letter-spacing:.015em")}>
              {NOVA.map((c, i) => (
                <span key={i} style={css('display:inline-block;overflow:hidden;vertical-align:bottom')}>
                  <span style={css(`display:inline-block;transform:translateY(115%);animation:nvLetter 1.1s cubic-bezier(.22,1,.36,1) ${1.15 + i * 0.06}s forwards`)}>{c}</span>
                </span>
              ))}
            </span>
            <span aria-label="IMMOBILIER" style={css('display:flex;align-items:center;gap:clamp(14px,2.4vw,28px);margin-top:clamp(12px,2vh,22px)')}>
              <span style={css('display:inline-block;width:clamp(40px,6vw,88px);height:1px;background:var(--nv-accent,#D9BC85);opacity:0;animation:nvFade .8s ease 1.9s forwards')} />
              <span style={css('font-size:clamp(13px,2.1vw,24px);letter-spacing:.52em;font-weight:300')}>
                {IMMOBILIER.map((c, i) => (
                  <span key={i} style={css('display:inline-block;overflow:hidden;vertical-align:bottom')}>
                    <span style={css(`display:inline-block;transform:translateY(115%);animation:nvLetter .9s cubic-bezier(.22,1,.36,1) ${1.5 + i * 0.05}s forwards`)}>{c}</span>
                  </span>
                ))}
              </span>
            </span>
          </h1>
          <div style={css('display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:28px;margin-top:clamp(28px,4.5vh,52px);opacity:0;animation:nvFade 1s ease 2.15s forwards')}>
            <p style={css("margin:0;max-width:460px;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:clamp(19px,2.4vw,26px);font-weight:400;color:rgba(250,247,244,.85);line-height:1.4")}>
              La référence immobilière à Tlemcen — <span style={css('color:var(--nv-accent,#D9BC85)')}>investissez en toute confiance</span>, ici et depuis l&rsquo;étranger.
            </p>
            <div style={css('display:flex;gap:12px;flex-wrap:wrap;width:100%;max-width:520px')}>
              <a href="#biens" data-magnet data-hover style={css('flex:1 1 200px;text-align:center;white-space:nowrap;display:inline-block;background:var(--nv-accent,#D9BC85);color:#131007;padding:15px 28px;font-size:11px;letter-spacing:.22em;border-radius:999px;font-weight:500')}>VOIR NOS BIENS</a>
              <a href="#estimation" data-magnet data-hover style={css('flex:1 1 200px;text-align:center;white-space:nowrap;display:inline-block;border:1px solid rgba(250,247,244,.35);padding:15px 28px;font-size:11px;letter-spacing:.22em;border-radius:999px')}>ESTIMATION GRATUITE</a>
            </div>
          </div>
        </div>

        <div data-mq="desktop" style={css('position:absolute;left:clamp(20px,5vw,72px);bottom:64px;display:flex;flex-direction:column;align-items:center;gap:10px;opacity:0;animation:nvFade 1s ease 2.5s forwards')}>
          <span style={css('font-size:10px;letter-spacing:.3em;color:rgba(250,247,244,.6);writing-mode:vertical-rl')}>DÉFILER</span>
          <span style={css('display:block;width:1px;height:40px;background:var(--nv-accent,#D9BC85);transform-origin:top;animation:nvBreathe 2.4s ease-in-out infinite')} />
        </div>

        <div style={css('position:absolute;left:0;right:0;bottom:0;border-top:1px solid rgba(250,247,244,.14);background:rgba(13,10,5,.55);backdrop-filter:blur(6px);overflow:hidden;padding:14px 0;opacity:0;animation:nvFade 1s ease 2.3s forwards')}>
          <div style={css('display:flex;width:max-content')}>
            <span data-marquee style={css('white-space:nowrap;font-size:11px;letter-spacing:.28em;color:rgba(250,247,244,.72);animation:nvMarquee 36s linear infinite;padding-right:0')}>{marquee}</span>
            <span data-marquee style={css('white-space:nowrap;font-size:11px;letter-spacing:.28em;color:rgba(250,247,244,.72);animation:nvMarquee 36s linear infinite')}>{marquee}</span>
          </div>
        </div>
      </header>

      <section id="manifeste" style={css('padding:clamp(110px,16vw,220px) clamp(20px,5vw,72px) clamp(90px,12vw,160px)')}>
        <div style={css('max-width:1280px;margin:0 auto')}>
          <div data-rv style={css(`${LABEL_ROW};margin-bottom:clamp(36px,5vw,64px)`)}>
            <span style={css(NUM)}>01</span>
            <span style={css(RULE)} />
            <span data-scramble style={css(CAPTION)}>MANIFESTE</span>
          </div>
          <h2 style={css("margin:0;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:clamp(34px,5.4vw,78px);line-height:1.12;max-width:1080px")}>
            <span data-rv style={css('display:block')}>Une agence indépendante, née à Tlemcen,</span>
            <span data-rv="90" style={css('display:block')}>pour ceux qui achètent, vendent et louent —</span>
            <span data-rv="180" style={css('display:block;color:rgba(250,247,244,.55)')}>
              ici, et <em style={css('color:var(--nv-accent,#D9BC85);font-weight:500')}>depuis l&rsquo;étranger.</em>
            </span>
          </h2>
          <div style={css('display:flex;justify-content:flex-end;margin-top:clamp(48px,7vw,96px)')}>
            <div data-rv="120" style={css('max-width:520px;border-left:1px solid rgba(250,247,244,.18);padding-left:clamp(24px,3vw,40px)')}>
              <p style={css('margin:0 0 18px;font-size:16px;font-weight:300;line-height:1.75;color:rgba(250,247,244,.78)')}>
                Nova Immobilier accompagne les acheteurs, vendeurs et locataires de la wilaya de Tlemcen — et la
                diaspora algérienne qui investit à distance. Achat, vente, location et estimation gratuite : un
                accompagnement complet, en Algérie et depuis l&rsquo;étranger.
              </p>
              <p style={css("margin:0;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:20px;color:var(--nv-accent,#D9BC85)")}>
                Chaque bien est ancré à un quartier nommé. Jamais une ville vague.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="services" style={css('padding:0 clamp(20px,5vw,72px) clamp(110px,14vw,190px)')}>
        <div style={css('max-width:1280px;margin:0 auto')}>
          <div data-rv style={css(`${LABEL_ROW};margin-bottom:clamp(36px,5vw,64px)`)}>
            <span style={css(NUM)}>02</span>
            <span style={css(RULE)} />
            <span data-scramble style={css(CAPTION)}>SERVICES</span>
          </div>
          <div data-rv>
            {SERVICES.map(([n, title, body, photo], i) => (
              <div
                key={n}
                style={css(`border-top:1px solid rgba(250,247,244,.14)${i === SERVICES.length - 1 ? ';border-bottom:1px solid rgba(250,247,244,.14)' : ''}`)}
              >
                <div data-acc data-hover role="button" tabIndex={0} style={css(ACC_HEAD)}>
                  <span style={css(ACC_NUM)}>{n}</span>
                  <h3 style={css(ACC_H3)}>{title}</h3>
                  <span data-acc-ic style={css(ACC_IC)}>+</span>
                </div>
                <div data-acc-body style={css(ACC_BODY)}>
                  <div style={css(ACC_INNER)}>
                    <p style={css(ACC_P)}>{body}</p>
                    <div style={css(IMG_WRAP)}>
                      <Hov
                        as="img"
                        src={`https://images.unsplash.com/${photo}?auto=format&fit=crop&w=1200&q=80`}
                        alt={SERVICE_ALT[i]}
                        style={IMG}
                        hover="transform:scale(1.04)"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="biens" style={css('padding:0 0 clamp(110px,14vw,190px);overflow:hidden')}>
        <div style={css('max-width:1280px;margin:0 auto;padding:0 clamp(20px,5vw,72px)')}>
          <div data-rv style={css('display:flex;align-items:flex-end;justify-content:space-between;gap:24px;flex-wrap:wrap;margin-bottom:clamp(36px,5vw,64px)')}>
            <div>
              <div style={css(`${LABEL_ROW};margin-bottom:20px`)}>
                <span style={css(NUM)}>03</span>
                <span style={css(RULE)} />
                <span data-scramble style={css(CAPTION)}>NOS BIENS</span>
              </div>
              <h2 style={css(H2)}>
                Un catalogue vivant,<br />
                <span style={css('color:rgba(250,247,244,.55)')}>quartier par quartier.</span>
              </h2>
            </div>
            <p style={css('margin:0;font-size:12px;letter-spacing:.24em;color:rgba(250,247,244,.5)')}>
              FAITES DÉFILER &nbsp;&mdash;&mdash;&rarr;
            </p>
          </div>
        </div>
        <div data-hscroll style={css('display:flex;gap:clamp(16px,2.5vw,28px);overflow-x:auto;padding:0 clamp(20px,5vw,72px);cursor:grab')}>
          {biens.map((b) => (
            <article key={b.id} data-clip style={css('flex:0 0 auto;width:clamp(270px,56vw,480px)')}>
              <Link href={`/biens/${b.slug}`}>
                <div style={css('overflow:hidden;aspect-ratio:4/5')}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    data-gimg
                    src={mediaUrl(b.cover_path) ?? '/assets/logo-dark.png'}
                    alt={b.titre}
                    style={css('width:112%;height:100%;object-fit:cover;will-change:transform')}
                  />
                </div>
                <div style={css(CARD_META)}>
                  <h3 style={css(CARD_H3)}>{b.titre}</h3>
                  <span style={css(CARD_BADGE)}>{bienBadge(b)}</span>
                </div>
              </Link>
            </article>
          ))}
        </div>
        <div data-rv style={css('max-width:1280px;margin:clamp(28px,4vw,44px) auto 0;padding:0 clamp(20px,5vw,72px)')}>
          <p style={css('margin:0;font-size:13px;font-weight:300;color:rgba(250,247,244,.55)')}>
            Le catalogue complet — plus de {s.stat_biens} annonces actives — est disponible sur notre boutique Ouedkniss
            et présenté en vidéo sur Instagram et TikTok.
          </p>
        </div>
      </section>

      <section id="reels" style={css('padding:0 0 clamp(110px,14vw,190px);overflow:hidden')}>
        <div style={css('max-width:1280px;margin:0 auto;padding:0 clamp(20px,5vw,72px)')}>
          <div data-rv style={css('display:flex;align-items:flex-end;justify-content:space-between;gap:24px;flex-wrap:wrap;margin-bottom:clamp(36px,5vw,64px)')}>
            <div>
              <div style={css(`${LABEL_ROW};margin-bottom:20px`)}>
                <span style={css(NUM)}>04</span>
                <span style={css(RULE)} />
                <span data-scramble style={css(CAPTION)}>EN VIDÉO</span>
              </div>
              <h2 style={css(H2)}>
                La visite commence<br />
                <span style={css('color:rgba(250,247,244,.55)')}>sur votre écran.</span>
              </h2>
            </div>
            <p style={css('margin:0;max-width:380px;font-size:13px;font-weight:300;line-height:1.8;color:rgba(250,247,244,.55)')}>
              Des visites verticales filmées chaque jour — appartements, villas, terrains et locaux — publiées sur
              TikTok et Instagram.
            </p>
          </div>
        </div>
        <div data-hscroll style={css('display:flex;gap:clamp(14px,2vw,24px);overflow-x:auto;padding:0 clamp(20px,5vw,72px);cursor:grab')}>
          {reels.map((r, i) => (
            <a
              key={r.id}
              data-clip
              data-hover
              data-nv-event="reel_play"
              data-nv-reel={r.id}
              href={r.source_url ?? `https://www.tiktok.com/@${s.tiktok}`}
              target="_blank"
              rel="noopener"
              style={css(`flex:0 0 auto;width:clamp(190px,38vw,290px);position:relative;display:block;overflow:hidden;aspect-ratio:9/16${i % 2 === 1 ? ';margin-top:clamp(20px,3vw,44px)' : ''}`)}
            >
              <Hov
                as="img"
                src={mediaUrl(r.cover_path, 'reels') ?? '/assets/logo-dark.png'}
                alt={r.titre ?? 'Visite verticale'}
                style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .7s ease"
                hover="transform:scale(1.04)"
              />
              <span style={css(REEL_SCRIM)} />
              <span style={css(REEL_CHIP)}>{r.platform === 'instagram' ? 'INSTAGRAM' : r.platform === 'tiktok' ? 'TIKTOK' : 'VIDÉO'}</span>
              <span style={css(REEL_PLAY)}>
                <span style={css('display:block;width:0;height:0;border-top:7px solid transparent;border-bottom:7px solid transparent;border-left:11px solid var(--nv-accent,#D9BC85);margin-left:3px')} />
              </span>
              <span style={css(REEL_CAP)}>{(r.titre ?? '').toUpperCase()}</span>
            </a>
          ))}
        </div>
        <div data-rv style={css('max-width:1280px;margin:clamp(28px,4vw,44px) auto 0;padding:0 clamp(20px,5vw,72px)')}>
          <p style={css('margin:0;font-size:13px;font-weight:300;color:rgba(250,247,244,.55)')}>
            Retrouvez toutes nos visites sur{' '}
            <a href={`https://www.tiktok.com/@${s.tiktok}`} target="_blank" rel="noopener" data-hover style={css('color:var(--nv-accent,#D9BC85)')}>TikTok</a>{' '}
            et{' '}
            <a href={`https://www.instagram.com/${s.instagram}`} target="_blank" rel="noopener" data-hover style={css('color:var(--nv-accent,#D9BC85)')}>Instagram</a>{' '}
            — 55K+ abonnés nous suivent déjà.
          </p>
        </div>
      </section>

      <section id="chiffres" style={css('background:#0D0A05;border-top:1px solid rgba(250,247,244,.12);border-bottom:1px solid rgba(250,247,244,.12);padding:clamp(70px,9vw,120px) clamp(20px,5vw,72px)')}>
        <div style={css('max-width:1280px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:clamp(32px,5vw,56px)')}>
          {stats.map((st) => (
            <div key={st.label} data-rv={st.delay || undefined} style={css('border-left:1px solid rgba(250,247,244,.16);padding-left:24px')}>
              <div style={css("font-family:'Cormorant Garamond',serif;font-size:clamp(56px,6.5vw,92px);line-height:1;color:var(--nv-accent,#D9BC85)")}>
                <span data-count={String(st.target)} data-decimals={st.decimals ? String(st.decimals) : undefined}>0</span>
                {st.suffix}
              </div>
              <p style={css('margin:14px 0 0;font-size:11px;letter-spacing:.26em;color:rgba(250,247,244,.6)')}>{st.label}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="processus" style={css('padding:clamp(110px,14vw,190px) clamp(20px,5vw,72px)')}>
        <div style={css('max-width:1280px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:clamp(40px,6vw,90px)')}>
          <div>
            <div data-rv style={css(`${LABEL_ROW};margin-bottom:clamp(28px,4vw,48px)`)}>
              <span style={css(NUM)}>05</span>
              <span style={css(RULE)} />
              <span data-scramble style={css(CAPTION)}>PROCESSUS</span>
            </div>
            <h2 data-rv style={css(`${H2};position:sticky;top:120px`)}>
              Trois étapes,<br />
              <span style={css('color:rgba(250,247,244,.55)')}>un seul interlocuteur.</span>
            </h2>
          </div>
          <div style={css('position:relative;padding-left:clamp(32px,4vw,48px)')}>
            <div style={css('position:absolute;left:0;top:8px;bottom:8px;width:1px;background:rgba(250,247,244,.12)')} />
            <div data-tline style={css('position:absolute;left:0;top:8px;bottom:8px;width:1px;background:var(--nv-accent,#D9BC85);transform:scaleY(0);transform-origin:top')} />
            {PROCESS.map(([step, title, body], i) => (
              <div key={step} data-rv style={css(i < PROCESS.length - 1 ? 'padding-bottom:clamp(40px,6vw,72px);position:relative' : 'position:relative')}>
                <span style={css(STEP_DOT)} />
                <span style={css(STEP_LBL)}>{step}</span>
                <h3 style={css(STEP_H3)}>{title}</h3>
                <p style={css(STEP_P)}>{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="engagements" style={css('padding:0 clamp(20px,5vw,72px) clamp(110px,14vw,190px)')}>
        <div style={css('max-width:1280px;margin:0 auto')}>
          <div data-rv style={css(`${LABEL_ROW};margin-bottom:clamp(36px,5vw,64px)`)}>
            <span style={css(NUM)}>06</span>
            <span style={css(RULE)} />
            <span data-scramble style={css(CAPTION)}>ENGAGEMENTS</span>
          </div>
          <div style={css('display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1px;background:rgba(250,247,244,.12);border:1px solid rgba(250,247,244,.12)')}>
            {ENGAGEMENTS.map(([delay, title, body]) => (
              <div key={title} data-rv={delay || undefined} style={css(ENG_CARD)}>
                <h3 style={css(ENG_H3)}>{title}</h3>
                <p style={css(ENG_P)}>{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="estimation" style={css('position:relative;overflow:hidden;border-top:1px solid rgba(250,247,244,.12)')}>
        <div style={css('position:absolute;inset:0;overflow:hidden')}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            data-plx="0.12"
            src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=2000&q=80"
            alt=""
            style={css('width:100%;height:120%;object-fit:cover;opacity:.28;will-change:transform')}
          />
        </div>
        <div style={css('position:absolute;inset:0;background:linear-gradient(180deg,#131007 0%,rgba(19,16,7,.5) 50%,#131007 100%)')} />
        <div style={css('position:relative;max-width:1100px;margin:0 auto;padding:clamp(130px,18vw,240px) clamp(20px,5vw,72px);text-align:center')}>
          <p data-rv style={css('margin:0 0 26px;font-size:11px;letter-spacing:.34em;color:var(--nv-accent,#D9BC85)')}>
            VENDRE, ACHETER, LOUER — OU SIMPLEMENT SAVOIR
          </p>
          <h2 data-rv="80" style={css("margin:0;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:clamp(40px,7vw,96px);line-height:1.06")}>
            Investissez à Tlemcen<br />
            <em style={css('color:var(--nv-accent,#D9BC85)')}>en toute confiance.</em>
          </h2>
          <div data-rv="160" style={css('display:flex;justify-content:center;gap:14px;flex-wrap:wrap;margin-top:clamp(36px,5vw,56px)')}>
            <a href={wa} target="_blank" rel="noopener" data-magnet data-hover data-nv-event="whatsapp_click" style={css('flex:1 1 240px;max-width:340px;text-align:center;white-space:nowrap;display:inline-block;background:var(--nv-accent,#D9BC85);color:#131007;padding:17px 32px;font-size:11px;letter-spacing:.22em;border-radius:999px;font-weight:500')}>
              ÉCRIRE SUR WHATSAPP
            </a>
            <a href={telHref(s.telephone)} data-magnet data-hover data-nv-event="call_click" style={css('flex:1 1 240px;max-width:340px;text-align:center;white-space:nowrap;display:inline-block;border:1px solid rgba(250,247,244,.35);padding:17px 32px;font-size:11px;letter-spacing:.22em;border-radius:999px')}>
              APPELER — {s.telephone}
            </a>
          </div>
          <p data-rv="220" style={css("margin:26px 0 0;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:18px;color:rgba(250,247,244,.6)")}>
            Estimation gratuite — réponse rapide, en français ou en arabe.
          </p>
        </div>
      </section>

      <footer id="contact" data-m-pad style={css('border-top:1px solid rgba(250,247,244,.12);background:#0D0A05;padding:clamp(70px,9vw,110px) clamp(20px,5vw,72px) 40px')}>
        <div style={css('max-width:1280px;margin:0 auto')}>
          <div style={css('display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:clamp(36px,5vw,64px)')}>
            <div data-rv>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/logo-dark.png" alt="Nova Immobilier" style={css('width:170px;height:auto;display:block')} />
              <p style={css('margin:14px 0 0;font-size:15px;color:rgba(250,247,244,.6)')} lang="ar" dir="rtl">نوفا للعقارات</p>
              <p style={css('margin:18px 0 0;font-size:13px;font-weight:300;line-height:1.8;color:rgba(250,247,244,.6)')}>
                La référence immobilière à Tlemcen. Agence indépendante — achat, vente, location, estimation gratuite.
              </p>
            </div>
            <div data-rv="80">
              <p style={css(FOOT_LBL)}>ADRESSE</p>
              <p style={css('margin:0;font-size:14px;font-weight:300;line-height:1.9;color:rgba(250,247,244,.75)')}>
                Kiffane, Les Dahlias<br />à côté du Café Arabica<br />Tlemcen — Algérie
              </p>
              <p style={css('margin:16px 0 0;font-size:13px;font-weight:300;color:rgba(250,247,244,.55)')}>Ouvert {s.horaires}</p>
            </div>
            <div data-rv="160">
              <p style={css(FOOT_LBL)}>CONTACT</p>
              <div style={css('display:flex;flex-direction:column;gap:10px;font-size:14px;font-weight:300')}>
                <a href={telHref(s.telephone)} data-hover style={css(FOOT_LINK)}>{s.telephone} — WhatsApp</a>
                <a href={telHref(s.telephone2)} data-hover style={css(FOOT_LINK)}>{s.telephone2}</a>
                <a href={`mailto:${s.email}`} data-hover style={css(FOOT_LINK)}>{s.email}</a>
              </div>
            </div>
            <div data-rv="240">
              <p style={css(FOOT_LBL)}>SUIVRE</p>
              <div style={css('display:flex;flex-direction:column;gap:10px;font-size:14px;font-weight:300')}>
                <a href={`https://www.instagram.com/${s.instagram}`} target="_blank" rel="noopener" data-hover style={css(FOOT_LINK)}>Instagram — @{s.instagram}</a>
                <a href={`https://www.tiktok.com/@${s.tiktok}`} target="_blank" rel="noopener" data-hover style={css(FOOT_LINK)}>TikTok — @{s.tiktok}</a>
                <a href={s.ouedkniss} target="_blank" rel="noopener" data-hover style={css(FOOT_LINK)}>Boutique Ouedkniss — {s.stat_biens} annonces</a>
              </div>
            </div>
          </div>
          <div style={css('display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;border-top:1px solid rgba(250,247,244,.1);margin-top:clamp(48px,7vw,72px);padding-top:24px')}>
            <div style={css('display:flex;gap:22px;flex-wrap:wrap;font-size:11px;letter-spacing:.2em')}>
              <Link href="/a-propos" data-hover style={css('color:rgba(250,247,244,.55)')}>À PROPOS</Link>
              <Link href="/contact" data-hover style={css('color:rgba(250,247,244,.55)')}>CONTACT</Link>
            </div>
            <p style={css('margin:0;font-size:11px;letter-spacing:.2em;color:rgba(250,247,244,.4)')}>© 2026 NOVA IMMOBILIER — TLEMCEN, ALGÉRIE</p>
            <p style={css('margin:0;font-size:11px;letter-spacing:.2em;color:rgba(250,247,244,.4)')}>DISPONIBLE H24</p>
          </div>
        </div>
      </footer>

      <div data-mq="mobile" data-mbar style={css('position:fixed;left:0;right:0;bottom:0;z-index:115;display:flex;gap:1px;background:rgba(250,247,244,.14);border-top:1px solid rgba(250,247,244,.14);transform:translateY(102%);transition:transform .5s cubic-bezier(.22,1,.36,1);padding-bottom:env(safe-area-inset-bottom)')}>
        <a href={telHref(s.telephone)} data-nv-event="call_click" style={css('flex:1;display:flex;align-items:center;justify-content:center;min-height:54px;background:#0D0A05;color:#FAF7F4;font-size:11px;letter-spacing:.24em')}>APPELER</a>
        <a href={wa} target="_blank" rel="noopener" data-nv-event="whatsapp_click" style={css('flex:1;display:flex;align-items:center;justify-content:center;min-height:54px;background:var(--nv-accent,#D9BC85);color:#131007;font-weight:500;font-size:11px;letter-spacing:.24em')}>WHATSAPP</a>
      </div>
    </>
  );
}
