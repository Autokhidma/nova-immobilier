import { createHash, randomBytes } from 'crypto';
import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export const runtime = 'nodejs';

const EVENTS = new Set(['whatsapp_click', 'call_click', 'reel_play', 'form_submit']);

// Falls back to a per-boot secret so a missing env var still can't produce a stable
// cross-day identifier. Combined with the date, this rotates the hash every 24h.
const BOOT_SALT = randomBytes(16).toString('hex');
const dailySalt = () =>
  `${process.env.ANALYTICS_SALT ?? BOOT_SALT}:${new Date().toISOString().slice(0, 10)}`;

function visitorHash(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '0.0.0.0';
  const ua = req.headers.get('user-agent') ?? '';
  return createHash('sha256').update(`${dailySalt()}|${ip}|${ua}`).digest('hex').slice(0, 32);
}

function deviceOf(ua: string) {
  if (/iPad|Tablet/i.test(ua)) return 'tablette';
  if (/Mobi|Android|iPhone/i.test(ua)) return 'mobile';
  return 'desktop';
}

const uuidOrNull = (v: unknown) =>
  typeof v === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v) ? v : null;

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const ua = req.headers.get('user-agent') ?? '';
  const hash = visitorHash(req);
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => [], setAll: () => {} } },
  );

  try {
    if (body.kind === 'event') {
      const name = String(body.name ?? '');
      if (!EVENTS.has(name)) return NextResponse.json({ ok: false }, { status: 400 });
      await supabase.rpc('track_event', {
        p_name: name,
        p_visitor_hash: hash,
        p_bien_id: uuidOrNull(body.bien_id),
        p_reel_id: uuidOrNull(body.reel_id),
        p_meta: { path: String(body.path ?? '').slice(0, 200) },
      });
    } else {
      let referrer: string | null = null;
      try {
        if (body.referrer) referrer = new URL(String(body.referrer)).hostname;
      } catch {
        referrer = null;
      }
      if (referrer === req.nextUrl.hostname) referrer = null;

      await supabase.rpc('track_view', {
        p_path: String(body.path ?? '/').slice(0, 200),
        p_visitor_hash: hash,
        p_bien_id: uuidOrNull(body.bien_id),
        p_referrer_host: referrer,
        p_country: req.headers.get('x-vercel-ip-country'),
        p_device: deviceOf(ua),
      });
    }
  } catch {
    // Analytics must never surface as a user-facing failure.
  }

  return NextResponse.json({ ok: true });
}
