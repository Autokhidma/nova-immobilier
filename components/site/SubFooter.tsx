import Link from 'next/link';
import { css } from '@/lib/css';

/** Compact footer used by the À propos and Contact pages. */
export default function SubFooter({ other }: { other: 'apropos' | 'contact' }) {
  return (
    <footer style={css('border-top:1px solid rgba(250,247,244,.12);background:#0D0A05;padding:36px clamp(20px,5vw,72px)')}>
      <div style={css('max-width:1280px;margin:0 auto;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap')}>
        <Link href="/">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/logo-dark.png" alt="Nova Immobilier" style={css('height:36px;width:auto;display:block')} />
        </Link>
        <div style={css('display:flex;gap:22px;flex-wrap:wrap;font-size:11px;letter-spacing:.2em')}>
          <Link href="/" style={css('color:rgba(250,247,244,.55)')}>ACCUEIL</Link>
          {other === 'apropos'
            ? <Link href="/a-propos" style={css('color:rgba(250,247,244,.55)')}>À PROPOS</Link>
            : <Link href="/contact" style={css('color:rgba(250,247,244,.55)')}>CONTACT</Link>}
        </div>
        <p style={css('margin:0;font-size:11px;letter-spacing:.2em;color:rgba(250,247,244,.4)')}>
          © 2026 NOVA IMMOBILIER — TLEMCEN
        </p>
      </div>
    </footer>
  );
}
