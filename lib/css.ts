import type { CSSProperties } from 'react';

const cache = new Map<string, CSSProperties>();

/**
 * Parses a raw CSS declaration string into a React style object, so markup ported
 * from the Claude Design prototypes keeps its original `style="..."` text verbatim
 * instead of being hand-transcribed into objects.
 */
export function css(decl: string): CSSProperties {
  const hit = cache.get(decl);
  if (hit) return hit;

  const style: Record<string, string> = {};
  let depth = 0;
  let start = 0;
  // Split on top-level `;` only — `url(...)`, gradients and clamp() all nest commas/parens.
  for (let i = 0; i <= decl.length; i++) {
    const ch = decl[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    if (i === decl.length || (ch === ';' && depth === 0)) {
      const chunk = decl.slice(start, i).trim();
      start = i + 1;
      if (!chunk) continue;
      const colon = chunk.indexOf(':');
      if (colon === -1) continue;
      const prop = chunk.slice(0, colon).trim();
      const value = chunk.slice(colon + 1).trim();
      if (!prop || !value) continue;
      const key = prop.startsWith('--')
        ? prop
        : prop.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
      style[key] = value;
    }
  }

  const frozen = style as CSSProperties;
  cache.set(decl, frozen);
  return frozen;
}

export function merge(...parts: (CSSProperties | undefined | false)[]): CSSProperties {
  return Object.assign({}, ...parts.filter(Boolean));
}
