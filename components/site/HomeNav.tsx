import Link from 'next/link';
import { css } from '@/lib/css';
import { waHref } from '@/lib/site';

const LINKS: [string, string][] = [
  ['#manifeste', 'MANIFESTE'],
  ['#services', 'SERVICES'],
  ['#biens', 'BIENS'],
  ['#reels', 'EN VIDÉO'],
];

export default function HomeNav({ whatsapp }: { whatsapp: string }) {
  return (
    <nav
      data-nav
      style={css('position:fixed;top:0;left:0;right:0;z-index:110;display:flex;align-items:center;justify-content:space-between;padding:26px clamp(20px,4vw,48px);border-bottom:1px solid transparent;transition:background .5s ease,padding .5s ease,border-color .5s ease;opacity:0;animation:nvFade .8s ease 1.6s forwards')}
    >
      <a href="#hero" data-hover aria-label="Nova Immobilier — accueil">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/logo-dark.png" alt="Nova Immobilier" style={css('height:42px;width:auto;display:block')} />
      </a>
      <div data-mq="desktop" style={css('display:flex;gap:32px;font-size:11px;letter-spacing:.24em;font-weight:400')}>
        {LINKS.map(([href, label]) => (
          <a key={href} href={href} data-hover style={css('opacity:.75')}>{label}</a>
        ))}
        <Link href="/a-propos" data-hover style={css('opacity:.75')}>À PROPOS</Link>
        <Link href="/contact" data-hover style={css('opacity:.75')}>CONTACT</Link>
      </div>
      <a
        href={waHref(whatsapp)}
        target="_blank"
        rel="noopener"
        data-magnet
        data-hover
        data-nv-event="whatsapp_click"
        style={css('display:inline-block;border:1px solid var(--nv-accent,#D9BC85);color:var(--nv-accent,#D9BC85);padding:10px 22px;font-size:11px;letter-spacing:.22em;border-radius:999px')}
      >
        WHATSAPP
      </a>
    </nav>
  );
}
