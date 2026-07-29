import { NextResponse, type NextRequest } from 'next/server';

export const runtime = 'nodejs';

// Both platforms expose an unauthenticated oEmbed endpoint for public posts.
const OEMBED: Record<string, string> = {
  'tiktok.com': 'https://www.tiktok.com/oembed?url=',
  'instagram.com': 'https://graph.facebook.com/v20.0/instagram_oembed?url=',
};

function endpointFor(raw: string) {
  const host = new URL(raw).hostname.replace(/^www\./, '');
  const key = Object.keys(OEMBED).find((k) => host === k || host.endsWith(`.${k}`));
  return key ? OEMBED[key] : null;
}

export async function GET(req: NextRequest) {
  const target = req.nextUrl.searchParams.get('url');
  if (!target) return NextResponse.json({ error: 'url manquante' }, { status: 400 });

  let base: string | null;
  try {
    base = endpointFor(target);
  } catch {
    return NextResponse.json({ error: 'url invalide' }, { status: 400 });
  }
  if (!base) return NextResponse.json({ error: 'plateforme non supportée' }, { status: 400 });

  // Instagram's oEmbed requires an app token; without one we still return a usable shell.
  const token = process.env.INSTAGRAM_OEMBED_TOKEN;
  const url = base.includes('instagram')
    ? token ? `${base}${encodeURIComponent(target)}&access_token=${token}` : null
    : `${base}${encodeURIComponent(target)}`;

  if (!url) return NextResponse.json({ title: '', author_name: '', thumbnail_url: null });

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return NextResponse.json({ title: '', author_name: '', thumbnail_url: null });
    const meta = await res.json();
    return NextResponse.json({
      title: meta.title ?? '',
      author_name: meta.author_name ?? '',
      thumbnail_url: meta.thumbnail_url ?? null,
      duration: meta.duration ?? null,
    });
  } catch {
    return NextResponse.json({ title: '', author_name: '', thumbnail_url: null });
  }
}
