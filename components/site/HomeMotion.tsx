'use client';

import { useEffect } from 'react';

const EASE = 'cubic-bezier(.22,1,.36,1)';
const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

/**
 * All hand-written home-page motion from the prototype, driven off the same
 * data-attributes so the rendered markup is unchanged: reveals, clip unmasks,
 * scramble, count-ups, accordion, parallax, drag rails, magnetic CTAs, cursor.
 */
export default function HomeMotion({ customCursor = false }: { customCursor?: boolean }) {
  useEffect(() => {
    const cleanup: (() => void)[] = [];
    const qa = <T extends Element>(s: string) => Array.from(document.querySelectorAll<T>(s));
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const curtain = document.querySelector<HTMLElement>('[data-curtain]');
    if (curtain) {
      const t = setTimeout(() => { curtain.style.display = 'none'; }, 2200);
      cleanup.push(() => clearTimeout(t));
    }

    // Scroll reveals with per-element stagger
    const rvEls = qa<HTMLElement>('[data-rv]');
    if (!rm) {
      rvEls.forEach((el) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(26px)';
        el.style.transition = `opacity .8s ${EASE}, transform .8s ${EASE}`;
        el.style.transitionDelay = `${parseInt(el.dataset.rv || '0', 10)}ms`;
      });
      const io = new IntersectionObserver(
        (entries) => entries.forEach((en) => {
          if (!en.isIntersecting) return;
          (en.target as HTMLElement).style.opacity = '1';
          (en.target as HTMLElement).style.transform = 'none';
          io.unobserve(en.target);
        }),
        { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
      );
      rvEls.forEach((el) => io.observe(el));
      cleanup.push(() => io.disconnect());
    }

    // Clip-path unmask on gallery cards
    if (!rm) {
      const clipEls = qa<HTMLElement>('[data-clip]');
      clipEls.forEach((el, i) => {
        el.style.clipPath = 'inset(0 100% 0 0)';
        el.style.transition = `clip-path 1.1s ${EASE} ${(i % 3) * 90}ms`;
      });
      const cio = new IntersectionObserver(
        (entries) => entries.forEach((en) => {
          if (!en.isIntersecting) return;
          (en.target as HTMLElement).style.clipPath = 'inset(0 0 0 0)';
          cio.unobserve(en.target);
        }),
        { threshold: 0.15 },
      );
      clipEls.forEach((el) => cio.observe(el));
      cleanup.push(() => cio.disconnect());
    }

    // Section-label text scramble
    if (!rm) {
      const sio = new IntersectionObserver(
        (entries) => entries.forEach((en) => {
          if (!en.isIntersecting) return;
          sio.unobserve(en.target);
          const el = en.target as HTMLElement;
          const orig = el.textContent ?? '';
          let frame = 0;
          const total = 18;
          const tick = () => {
            frame++;
            const reveal = Math.floor((frame / total) * orig.length);
            el.textContent = orig
              .split('')
              .map((c, i) => (i < reveal || c === ' ' || c === '—'
                ? c
                : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]))
              .join('');
            if (frame < total) setTimeout(tick, 34);
            else el.textContent = orig;
          };
          tick();
        }),
        { threshold: 0.4 },
      );
      qa('[data-scramble]').forEach((el) => sio.observe(el));
      cleanup.push(() => sio.disconnect());
    }

    // Stat count-ups
    const nio = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (!en.isIntersecting) return;
        nio.unobserve(en.target);
        const el = en.target as HTMLElement;
        const target = parseFloat(el.dataset.count ?? '0');
        const dec = parseInt(el.dataset.decimals || '0', 10);
        if (rm) { el.textContent = target.toFixed(dec).replace('.', ','); return; }
        const t0 = performance.now();
        const step = (t: number) => {
          const p = Math.min(1, (t - t0) / 1700);
          el.textContent = (target * (1 - Math.pow(1 - p, 3))).toFixed(dec).replace('.', ',');
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }),
      { threshold: 0.5 },
    );
    qa('[data-count]').forEach((el) => nio.observe(el));
    cleanup.push(() => nio.disconnect());

    // Services accordion
    const heads = qa<HTMLElement>('[data-acc]');
    heads.forEach((head) => {
      const body = head.parentElement?.querySelector<HTMLElement>('[data-acc-body]');
      const ic = head.querySelector<HTMLElement>('[data-acc-ic]');
      const title = head.querySelector<HTMLElement>('h3');
      if (!body) return;
      const toggle = () => {
        const open = !!body.style.maxHeight && body.style.maxHeight !== '0px';
        heads.forEach((h) => {
          const b = h.parentElement?.querySelector<HTMLElement>('[data-acc-body]');
          const i2 = h.querySelector<HTMLElement>('[data-acc-ic]');
          const t2 = h.querySelector<HTMLElement>('h3');
          if (b) b.style.maxHeight = '0px';
          if (i2) i2.style.transform = 'rotate(0deg)';
          if (t2) { t2.style.color = ''; t2.style.transform = 'none'; }
        });
        if (!open) {
          body.style.maxHeight = `${body.scrollHeight}px`;
          if (ic) ic.style.transform = 'rotate(45deg)';
          if (title) { title.style.color = 'var(--nv-accent,#D9BC85)'; title.style.transform = 'translateX(10px)'; }
        }
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
      };
      head.addEventListener('click', toggle);
      head.addEventListener('keydown', onKey);
      cleanup.push(() => { head.removeEventListener('click', toggle); head.removeEventListener('keydown', onKey); });
      if (!rm && title) {
        const enter = () => { if (!body.style.maxHeight || body.style.maxHeight === '0px') title.style.transform = 'translateX(10px)'; };
        const leave = () => { if (!body.style.maxHeight || body.style.maxHeight === '0px') title.style.transform = 'none'; };
        head.addEventListener('mouseenter', enter);
        head.addEventListener('mouseleave', leave);
        cleanup.push(() => { head.removeEventListener('mouseenter', enter); head.removeEventListener('mouseleave', leave); });
      }
    });

    // Scroll-driven: progress bar, nav shift, timeline draw, parallax, mobile bar
    const progress = document.querySelector<HTMLElement>('[data-progress]');
    const nav = document.querySelector<HTMLElement>('[data-nav]');
    const tline = document.querySelector<HTMLElement>('[data-tline]');
    const mbar = document.querySelector<HTMLElement>('[data-mbar]');
    const plxEls = qa<HTMLElement>('[data-plx]');
    const gimgs = qa<HTMLElement>('[data-gimg]');
    const hscrolls = qa<HTMLElement>('[data-hscroll]');
    let ticking = false;

    const onFrame = () => {
      ticking = false;
      const y = window.scrollY;
      const dh = document.documentElement.scrollHeight - window.innerHeight;
      if (progress) progress.style.transform = `scaleX(${dh > 0 ? y / dh : 0})`;
      if (nav) {
        const sc = y > 50;
        nav.style.background = sc ? 'rgba(13,10,5,.82)' : 'transparent';
        nav.style.backdropFilter = sc ? 'blur(14px)' : 'none';
        nav.style.padding = `${sc ? '14px' : '26px'} clamp(20px,4vw,48px)`;
        nav.style.borderBottomColor = sc ? 'rgba(250,247,244,.1)' : 'transparent';
      }
      if (mbar) mbar.style.transform = y > 420 ? 'translateY(0)' : 'translateY(102%)';
      if (tline && !rm && tline.parentElement) {
        const wrap = tline.parentElement.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (window.innerHeight * 0.7 - wrap.top) / wrap.height));
        tline.style.transform = `scaleY(${p})`;
      }
      if (!rm) {
        const vh = window.innerHeight;
        plxEls.forEach((el) => {
          const r = el.getBoundingClientRect();
          const f = parseFloat(el.dataset.plx || '0.1');
          el.style.transform = `translateY(${-((r.top + r.height / 2 - vh / 2) * f)}px)`;
        });
        const vw = window.innerWidth;
        gimgs.forEach((img) => {
          const r = img.getBoundingClientRect();
          const c = (r.left + r.width / 2 - vw / 2) / vw;
          img.style.transform = `translateX(${c * -34}px)`;
        });
      }
    };
    const req = () => { if (!ticking) { ticking = true; requestAnimationFrame(onFrame); } };
    window.addEventListener('scroll', req, { passive: true });
    window.addEventListener('resize', req, { passive: true });
    hscrolls.forEach((h) => h.addEventListener('scroll', req, { passive: true }));
    cleanup.push(() => { window.removeEventListener('scroll', req); window.removeEventListener('resize', req); });
    req();

    // Drag-to-scroll rails; suppress the click that ends a drag
    hscrolls.forEach((h) => {
      let down = false, sx = 0, sl = 0, moved = false;
      const onDown = (e: PointerEvent) => { down = true; moved = false; sx = e.clientX; sl = h.scrollLeft; h.style.cursor = 'grabbing'; };
      const onMove = (e: PointerEvent) => {
        if (!down) return;
        if (Math.abs(e.clientX - sx) > 6) moved = true;
        h.scrollLeft = sl - (e.clientX - sx);
      };
      const onUp = () => { down = false; h.style.cursor = 'grab'; };
      const onClick = (e: MouseEvent) => { if (moved) e.preventDefault(); };
      h.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      h.addEventListener('click', onClick, true);
      cleanup.push(() => {
        h.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        h.removeEventListener('click', onClick, true);
      });
    });

    // Magnetic buttons
    if (!rm) {
      qa<HTMLElement>('[data-magnet]').forEach((el) => {
        el.style.transition = `transform .35s ${EASE}`;
        const move = (e: MouseEvent) => {
          const r = el.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          el.style.transform = `translate(${dx * 0.22}px,${dy * 0.3}px)`;
        };
        const leave = () => { el.style.transform = 'none'; };
        el.addEventListener('mousemove', move);
        el.addEventListener('mouseleave', leave);
        cleanup.push(() => { el.removeEventListener('mousemove', move); el.removeEventListener('mouseleave', leave); });
      });
    }

    // Inverted custom cursor
    const dot = document.querySelector<HTMLElement>('[data-cur-dot]');
    const ring = document.querySelector<HTMLElement>('[data-cur-ring]');
    const fine = window.matchMedia('(pointer: fine)').matches;
    if (dot && ring && customCursor && fine && !rm) {
      dot.style.display = 'block';
      ring.style.display = 'block';
      document.documentElement.style.cursor = 'none';
      let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, raf = 0;
      const onMouse = (e: MouseEvent) => { mx = e.clientX; my = e.clientY; };
      const grow = (g: boolean) => {
        ring.style.width = ring.style.height = g ? '64px' : '36px';
        ring.style.margin = g ? '-32px 0 0 -32px' : '-18px 0 0 -18px';
      };
      const over = (e: Event) => { if ((e.target as HTMLElement).closest?.('a,[data-hover],[data-acc]')) grow(true); };
      const out = (e: Event) => { if ((e.target as HTMLElement).closest?.('a,[data-hover],[data-acc]')) grow(false); };
      window.addEventListener('mousemove', onMouse);
      document.addEventListener('mouseover', over);
      document.addEventListener('mouseout', out);
      const loop = () => {
        rx += (mx - rx) * 0.16;
        ry += (my - ry) * 0.16;
        ring.style.transform = `translate(${rx}px,${ry}px)`;
        dot.style.transform = `translate(${mx}px,${my}px)`;
        raf = requestAnimationFrame(loop);
      };
      loop();
      cleanup.push(() => {
        cancelAnimationFrame(raf);
        window.removeEventListener('mousemove', onMouse);
        document.removeEventListener('mouseover', over);
        document.removeEventListener('mouseout', out);
        document.documentElement.style.cursor = '';
      });
    }

    return () => cleanup.forEach((f) => f());
  }, [customCursor]);

  return null;
}
