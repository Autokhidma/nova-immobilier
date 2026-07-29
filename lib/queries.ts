import { createClient } from '@/lib/supabase/server';
import { DEFAULT_SETTINGS } from '@/lib/site';
import type { Bien, Reel, Settings } from '@/lib/types';

export async function getSettings(): Promise<Settings> {
  const supabase = await createClient();
  const { data } = await supabase.from('settings').select('*').single();
  return (data as Settings) ?? DEFAULT_SETTINGS;
}

export async function getPublishedBiens(limit = 12): Promise<Bien[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('biens')
    .select('*')
    .eq('status', 'publie')
    .order('position', { ascending: true })
    .order('published_at', { ascending: false })
    .limit(limit);
  return (data as Bien[]) ?? [];
}

export async function getPublishedReels(limit = 8): Promise<Reel[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('reels')
    .select('*')
    .eq('is_published', true)
    .eq('is_broken', false)
    .order('position', { ascending: true })
    .limit(limit);
  return (data as Reel[]) ?? [];
}

export async function getBienBySlug(slug: string) {
  const supabase = await createClient();
  const { data: bien } = await supabase.from('biens').select('*').eq('slug', slug).maybeSingle();
  if (!bien) return null;
  const [{ data: medias }, { data: avis }, { data: questions }] = await Promise.all([
    supabase.from('bien_medias').select('*').eq('bien_id', bien.id).order('position'),
    supabase.from('avis_publics').select('*').eq('bien_id', bien.id).order('created_at', { ascending: false }),
    supabase.from('questions_publiques').select('*').eq('bien_id', bien.id).order('created_at', { ascending: false }),
  ]);
  return { bien: bien as Bien, medias: medias ?? [], avis: avis ?? [], questions: questions ?? [] };
}
