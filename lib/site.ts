import type { Bien, BienDeal, BienStatus, BienType, Settings } from './types';

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';

const FALLBACK_SITE_URL = 'https://nova-immobilier.vercel.app';

/**
 * Canonical origin used for metadataBase and absolute links.
 *
 * Resolved at module scope, so it must never throw: a malformed
 * NEXT_PUBLIC_SITE_URL would otherwise fail the production build during page-data
 * collection. Candidates are tried in order and the first valid one wins.
 * Vercel injects VERCEL_PROJECT_PRODUCTION_URL / VERCEL_URL without a protocol.
 */
export function resolveSiteUrl(env: NodeJS.ProcessEnv = process.env): URL {
  const candidates = [
    env.NEXT_PUBLIC_SITE_URL,
    env.VERCEL_PROJECT_PRODUCTION_URL,
    env.VERCEL_URL,
    FALLBACK_SITE_URL,
  ];

  for (const candidate of candidates) {
    const trimmed = candidate?.trim();
    if (!trimmed) continue;
    const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
      const url = new URL(withProtocol);
      // Reject placeholders like "https://<your-vercel-url>" that parse but are not real hosts.
      if (!/^[a-z0-9.-]+$/i.test(url.hostname)) continue;
      return url;
    } catch {
      // Try the next candidate.
    }
  }

  return new URL(FALLBACK_SITE_URL);
}

export const SITE_URL = resolveSiteUrl();

/** Public URL for an object in one of the public storage buckets. */
export function mediaUrl(path: string | null | undefined, bucket: 'biens' | 'reels' = 'biens') {
  if (!path) return null;
  if (path.startsWith('http')) return path;
  return `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}`;
}

export const DEFAULT_SETTINGS: Settings = {
  id: true,
  telephone: '0542 76 50 60',
  telephone2: '0799 34 15 38',
  whatsapp: '213542765060',
  email: 'nova.immobilier00@gmail.com',
  adresse: 'Kiffane, Les Dahlias — à côté du Café Arabica, Tlemcen',
  horaires: '9:00 — 18:00',
  instagram: 'nova_immobilier_dz',
  tiktok: 'nova_immobilierr_dz',
  ouedkniss: 'https://www.ouedkniss.com/store/22907',
  stat_biens: '130+',
  stat_instagram: '22,5K',
  stat_tiktok: '32,8K',
  stat_likes: '294K',
};

export const telHref = (n: string) => `tel:+213${n.replace(/\D/g, '').replace(/^0/, '')}`;
export const waHref = (n: string) => `https://wa.me/${n.replace(/\D/g, '')}`;

export const TYPE_LABEL: Record<BienType, string> = {
  appartement: 'Appartement',
  villa: 'Villa',
  maison: 'Maison',
  terrain: 'Terrain',
  local: 'Local commercial',
  bureau: 'Bureau',
};

export const DEAL_LABEL: Record<BienDeal, string> = {
  vente: 'Vente',
  location_longue: 'Location',
  location_vacances: 'Nuitée',
};

export const STATUS_LABEL: Record<BienStatus, string> = {
  brouillon: 'Brouillon',
  publie: 'Publié',
  reserve: 'Réservé',
  vendu: 'Vendu',
  archive: 'Archivé',
};

const nf = new Intl.NumberFormat('fr-DZ');

export function formatPrix(bien: Pick<Bien, 'prix' | 'prix_unite' | 'deal'>) {
  if (bien.prix == null) return 'Prix sur demande';
  const suffix =
    bien.deal === 'location_longue' ? ' DA / mois'
    : bien.deal === 'location_vacances' ? ' DA / nuit'
    : ' DA';
  return nf.format(Number(bien.prix)) + (bien.prix_unite && bien.prix_unite !== 'DA' ? ` ${bien.prix_unite}` : suffix);
}

export function formatDate(iso: string | null) {
  if (!iso) return '—';
  return new Intl.DateTimeFormat('fr-DZ', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(iso));
}

/** "il y a 3 j" style age used by the réservations table. */
export function relativeAge(iso: string) {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 60) return `il y a ${Math.max(1, mins)} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `il y a ${hours} h`;
  const days = Math.floor(hours / 24);
  return `il y a ${days} j`;
}

export function slugify(input: string) {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);
}

/** Editorial badge shown on the home gallery cards. */
export function bienBadge(bien: Pick<Bien, 'deal' | 'type' | 'status'>) {
  if (bien.status === 'reserve') return 'RÉSERVÉ';
  if (bien.deal === 'location_vacances') return 'DISPONIBLE H24';
  if (bien.type === 'terrain') return 'TLEMCEN';
  if (bien.type === 'local' || bien.type === 'bureau') return 'SHOWROOM & BUREAUX';
  if (bien.type === 'villa') return 'HAUT STANDING';
  if (bien.type === 'maison') return 'BIEN RARE';
  return 'PRÊTE À HABITER';
}

/** Splits a display figure like "22,5K" or "130+" into a count-up target and its suffix. */
export function parseStat(value: string): { target: number; decimals: number; suffix: string } {
  const m = value.match(/^\s*([\d.,]+)\s*(.*)$/);
  if (!m) return { target: 0, decimals: 0, suffix: value };
  const raw = m[1].replace(',', '.');
  const decimals = raw.includes('.') ? raw.split('.')[1].length : 0;
  return { target: parseFloat(raw) || 0, decimals, suffix: m[2] };
}
