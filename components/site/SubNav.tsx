'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { css } from '@/lib/css';
import { waHref } from '@/lib/site';

const LINK = "font-family:'Cormorant Garamond',serif;font-size:clamp(30px,8vw,44px);padding:10px 0;border-bottom:1px solid rgba(250,247,244,.1)";

/** Nav + full-screen mobile menu shared by the À propos and Contact pages. */
export default function SubNav({ current, whatsapp }: { current: 'apropos' | 'contact'; whatsapp: string }) {
  const [menu, setMenu] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const wa = waHref(whatsapp);

  useEffect(() => {
    const el = nav.current;
    if (!el) return;
    const onScroll = () => {
      const sc = window.scrollY > 50;
      el.style.background = sc ? 'rgba(13,10,5,.82)' : 'transparent';
      el.style.backdropFilter = sc ? 'blur(14px)' : 'none';
      el.style.padding = `${sc ? '14px' : '26px'} clamp(20px,4vw,48px)`;
      el.style.borderBottomColor = sc ? 'rgba(250,247,244,.1)' : 'transparent';
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggle = () => setMenu((m) => !m);
  const dim = { opacity: '.75' };

  return (
    <>
      <nav
        ref={nav}
        style={css(
          'position:fixed;top:0;left:0;right:0;z-index:110;display:flex;align-items:center;justify-content:space-between;padding:26px clamp(20px,4vw,48px);border-bottom:1px solid transparent;transition:background .5s ease,padding .5s ease,border-color .5s ease',
        )}
      >
        <Link href="/" aria-label="Nova Immobilier — accueil">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/logo-dark.png" alt="Nova Immobilier" style={css('height:42px;width:auto;display:block')} />
        </Link>
        <div data-mq="desktop" style={css('display:flex;gap:32px;font-size:11px;letter-spacing:.24em;font-weight:400')}>
          <Link href="/" style={dim}>ACCUEIL</Link>
          <Link href="/#biens" style={dim}>BIENS</Link>
          {current === 'apropos'
            ? <span aria-current="page" style={css('color:#D9BC85')}>À PROPOS</span>
            : <Link href="/a-propos" style={dim}>À PROPOS</Link>}
          {current === 'contact'
            ? <span aria-current="page" style={css('color:#D9BC85')}>CONTACT</span>
            : <Link href="/contact" style={dim}>CONTACT</Link>}
        </div>
        <div style={css('display:flex;align-items:center;gap:12px')}>
          <a
            href={wa}
            target="_blank"
            rel="noopener"
            data-mq="desktop"
            style={css('display:inline-block;border:1px solid #D9BC85;color:#D9BC85;padding:10px 22px;font-size:11px;letter-spacing:.22em;border-radius:999px')}
          >
            WHATSAPP
          </a>
          <button
            onClick={toggle}
            aria-expanded={menu}
            aria-label="Menu"
            data-mq="mobile"
            style={css('display:none;background:none;border:1px solid rgba(250,247,244,.3);color:#FAF7F4;width:42px;height:42px;border-radius:50%;cursor:pointer;flex-direction:column;align-items:center;justify-content:center;gap:5px')}
          >
            <span style={css('display:block;width:16px;height:1px;background:currentColor')} />
            <span style={css('display:block;width:16px;height:1px;background:currentColor')} />
          </button>
        </div>
      </nav>

      {menu && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          style={css('position:fixed;inset:0;z-index:105;background:rgba(13,10,5,.96);backdrop-filter:blur(10px);display:flex;flex-direction:column;justify-content:center;padding:0 clamp(28px,8vw,60px)')}
        >
          <div style={css('display:flex;flex-direction:column;gap:6px')}>
            <Link href="/" style={css(LINK)}>Accueil</Link>
            <Link href="/#biens" style={css(LINK)}>Biens</Link>
            <Link
              href="/a-propos"
              onClick={current === 'apropos' ? toggle : undefined}
              style={css(LINK + (current === 'apropos' ? ';color:#D9BC85' : ''))}
            >
              À propos
            </Link>
            <Link
              href="/contact"
              onClick={current === 'contact' ? toggle : undefined}
              style={css(LINK + (current === 'contact' ? ';color:#D9BC85' : ''))}
            >
              Contact
            </Link>
          </div>
          <a
            href={wa}
            target="_blank"
            rel="noopener"
            style={css('margin-top:34px;align-self:flex-start;background:#D9BC85;color:#131007;padding:15px 32px;font-size:11px;letter-spacing:.22em;border-radius:999px;font-weight:500')}
          >
            ÉCRIRE SUR WHATSAPP
          </a>
        </div>
      )}
    </>
  );
}
