import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { css } from '@/lib/css';
import Hov from '@/components/Hov';
import Grain from '@/components/site/Grain';
import SubNav from '@/components/site/SubNav';
import SubFooter from '@/components/site/SubFooter';
import Track from '@/components/site/Track';
import ReservationForm from '@/components/site/ReservationForm';
import { getBienBySlug, getSettings } from '@/lib/queries';
import { DEAL_LABEL, TYPE_LABEL, bienBadge, formatPrix, mediaUrl, telHref, waHref } from '@/lib/site';

export const revalidate = 60;

type Params = { params: Promise<{ slug: string }> };

const SPEC = 'border-left:1px solid rgba(250,247,244,.16);padding-left:18px';
const SPEC_N = "font-family:'Cormorant Garamond',serif;font-size:clamp(26px,3vw,38px);line-height:1;color:#D9BC85";
const SPEC_L = 'margin:8px 0 0;font-size:10px;letter-spacing:.24em;color:rgba(250,247,244,.6)';
const CHIP = 'font-size:11px;letter-spacing:.14em;color:rgba(250,247,244,.75);border:1px solid rgba(250,247,244,.2);padding:8px 14px;border-radius:999px';
const LABEL_ROW = 'display:flex;align-items:center;gap:18px;margin-bottom:26px';

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const data = await getBienBySlug(slug);
  if (!data) return { title: 'Bien introuvable — Nova Immobilier' };
  const { bien } = data;
  return {
    title: bien.seo_title ?? `${bien.titre} — ${bien.quartier}, Tlemcen | Nova Immobilier`,
    description: bien.seo_description ?? bien.description?.slice(0, 160) ?? undefined,
    openGraph: {
      title: bien.seo_title ?? bien.titre,
      description: bien.seo_description ?? undefined,
      images: mediaUrl(bien.cover_path) ? [mediaUrl(bien.cover_path)!] : undefined,
    },
  };
}

export default async function BienPage({ params }: Params) {
  const { slug } = await params;
  const data = await getBienBySlug(slug);
  if (!data) notFound();

  const { bien, medias, avis, questions } = data;
  const s = await getSettings();
  const gallery = medias.filter((m) => m.kind === 'image');
  const cover = mediaUrl(bien.cover_path) ?? mediaUrl(gallery[0]?.storage_path);
  const seasonal = bien.deal === 'location_vacances';

  const specs = [
    bien.surface_m2 && [`${bien.surface_m2}`, 'M² SURFACE'],
    bien.pieces && [`${bien.pieces}`, 'PIÈCES'],
    bien.chambres && [`${bien.chambres}`, 'CHAMBRES'],
    bien.sdb && [`${bien.sdb}`, 'SALLES DE BAIN'],
    bien.etage != null && [`${bien.etage}`, 'ÉTAGE'],
  ].filter(Boolean) as [string, string][];

  return (
    <>
      <Track path={`/biens/${bien.slug}`} bienId={bien.id} />
      <Grain />
      <SubNav current="contact" whatsapp={s.whatsapp} />

      <header style={css('position:relative;padding:clamp(150px,20vw,220px) clamp(20px,5vw,72px) clamp(40px,6vw,70px);overflow:hidden')}>
        {cover && (
          <div style={css('position:absolute;inset:0;overflow:hidden')}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={cover} alt="" style={css('width:100%;height:100%;object-fit:cover;opacity:.2')} />
            <span style={css('position:absolute;inset:0;background:linear-gradient(180deg,rgba(19,16,7,.72) 0%,#131007 94%)')} />
          </div>
        )}
        <div style={css('position:relative;max-width:1280px;margin:0 auto')}>
          <div style={css(LABEL_ROW)}>
            <span style={css('font-size:11px;letter-spacing:.3em;color:#D9BC85')}>{bienBadge(bien)}</span>
            <span style={css('display:inline-block;width:40px;height:1px;background:rgba(250,247,244,.25)')} />
            <span style={css('font-size:11px;letter-spacing:.3em;color:rgba(250,247,244,.6)')}>
              {TYPE_LABEL[bien.type]} — {DEAL_LABEL[bien.deal]}
            </span>
          </div>
          <h1 style={css("margin:0;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:clamp(38px,6.4vw,88px);line-height:1.08")}>
            {bien.titre}
            <br />
            <span style={css('color:rgba(250,247,244,.55)')}>{bien.quartier}, {bien.ville}.</span>
          </h1>
          <p style={css("margin:26px 0 0;font-family:'Cormorant Garamond',serif;font-size:clamp(24px,3vw,36px);color:#D9BC85")}>
            {formatPrix(bien)}
          </p>
        </div>
      </header>

      <section style={css('padding:clamp(30px,4vw,50px) clamp(20px,5vw,72px) clamp(60px,8vw,100px)')}>
        <div style={css('max-width:1280px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:clamp(36px,6vw,80px)')}>
          <div style={css('display:flex;flex-direction:column;gap:clamp(28px,4vw,44px)')}>
            {specs.length > 0 && (
              <div style={css('display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:clamp(20px,3vw,32px)')}>
                {specs.map(([n, label]) => (
                  <div key={label} style={css(SPEC)}>
                    <div style={css(SPEC_N)}>{n}</div>
                    <p style={css(SPEC_L)}>{label}</p>
                  </div>
                ))}
              </div>
            )}

            {bien.description && (
              <p style={css('margin:0;font-size:15px;font-weight:300;line-height:1.85;color:rgba(250,247,244,.78);white-space:pre-line')}>
                {bien.description}
              </p>
            )}

            {bien.equipements.length > 0 && (
              <div>
                <p style={css('margin:0 0 14px;font-size:10px;letter-spacing:.3em;color:#D9BC85')}>ÉQUIPEMENTS</p>
                <div style={css('display:flex;gap:8px;flex-wrap:wrap')}>
                  {bien.equipements.map((e) => <span key={e} style={css(CHIP)}>{e}</span>)}
                </div>
              </div>
            )}

            {gallery.length > 0 && (
              <div style={css('display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px')}>
                {gallery.map((m) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={m.id}
                    src={mediaUrl(m.storage_path)!}
                    alt={m.alt ?? bien.titre}
                    loading="lazy"
                    style={css('width:100%;aspect-ratio:4/3;object-fit:cover;display:block')}
                  />
                ))}
              </div>
            )}

            {avis.length > 0 && (
              <div>
                <p style={css('margin:0 0 16px;font-size:10px;letter-spacing:.3em;color:#D9BC85')}>AVIS</p>
                <div style={css('display:flex;flex-direction:column;gap:12px')}>
                  {avis.map((a) => (
                    <article key={a.id} style={css('border:1px solid rgba(250,247,244,.12);padding:18px')}>
                      <div style={css('display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap')}>
                        <span style={css('font-size:14px')}>{a.auteur}</span>
                        <span aria-label={`${a.note} sur 5`} style={css('color:#D9BC85;font-size:13px;letter-spacing:3px')}>
                          {'★'.repeat(a.note ?? 0)}{'☆'.repeat(5 - (a.note ?? 0))}
                        </span>
                      </div>
                      <p style={css('margin:10px 0 0;font-size:14px;font-weight:300;line-height:1.7;color:rgba(250,247,244,.8)')}>{a.contenu}</p>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {questions.length > 0 && (
              <div>
                <p style={css('margin:0 0 16px;font-size:10px;letter-spacing:.3em;color:#D9BC85')}>QUESTIONS</p>
                <div style={css('display:flex;flex-direction:column;gap:12px')}>
                  {questions.map((q) => (
                    <article key={q.id} style={css('border:1px solid rgba(250,247,244,.12);padding:18px')}>
                      <p style={css('margin:0;font-size:14px;font-weight:300;line-height:1.7;color:rgba(250,247,244,.8)')}>{q.contenu}</p>
                      {q.reponse && (
                        <p style={css("margin:12px 0 0;border-left:1px solid rgba(217,188,133,.5);padding-left:16px;font-family:'Cormorant Garamond',serif;font-style:italic;font-size:16px;color:#D9BC85")}>
                          {q.reponse}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div style={css('display:flex;flex-direction:column;gap:20px')}>
            <div style={css('border:1px solid rgba(250,247,244,.12);padding:clamp(22px,3vw,32px)')}>
              <p style={css('margin:0 0 18px;font-size:10px;letter-spacing:.3em;color:#D9BC85')}>
                {seasonal ? 'RÉSERVER CE SÉJOUR' : 'DEMANDER UNE VISITE'}
              </p>
              <ReservationForm bienId={bien.id} seasonal={seasonal} />
            </div>
            <div style={css('display:flex;gap:12px;flex-wrap:wrap')}>
              <Hov
                as="a"
                href={waHref(s.whatsapp)}
                target="_blank"
                rel="noopener"
                data-nv-event="whatsapp_click"
                data-nv-bien={bien.id}
                style="flex:1 1 160px;text-align:center;background:#D9BC85;color:#131007;padding:15px 24px;font-size:11px;letter-spacing:.22em;border-radius:999px;font-weight:500;transition:background .3s"
                hover="background:#FAF7F4"
              >
                WHATSAPP
              </Hov>
              <Hov
                as="a"
                href={telHref(s.telephone)}
                data-nv-event="call_click"
                data-nv-bien={bien.id}
                style="flex:1 1 160px;text-align:center;border:1px solid rgba(250,247,244,.35);padding:15px 24px;font-size:11px;letter-spacing:.22em;border-radius:999px;transition:border-color .3s,color .3s"
                hover="border-color:#D9BC85;color:#D9BC85"
              >
                APPELER
              </Hov>
            </div>
          </div>
        </div>
      </section>

      <SubFooter other="apropos" />
    </>
  );
}
