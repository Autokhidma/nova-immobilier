'use client';

import { useEffect, useRef } from 'react';
import { css } from '@/lib/css';

const NOISE =
  "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/></filter><rect width='180' height='180' filter='url(#n)' opacity='0.6'/></svg>";

export default function Grain({ opacity = '0.055' }: { opacity?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(NOISE)}")`;
    }
  }, []);

  return (
    <div
      ref={ref}
      style={css(
        `position:fixed;inset:-50%;width:200%;height:200%;pointer-events:none;z-index:90;opacity:${opacity};mix-blend-mode:overlay`,
      )}
    />
  );
}
