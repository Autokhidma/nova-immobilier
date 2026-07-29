'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Avis, Bien, Overview, Question, Reel, Reservation, Settings } from '@/lib/types';

export type LoadState = 'loading' | 'ready' | 'error';

export function useSupabase() {
  return useMemo(() => createClient(), []);
}

/** Generic list loader providing the loading / empty / error states the design calls for. */
export function useList<T>(load: () => PromiseLike<{ data: T[] | null; error: unknown }>, deps: unknown[]) {
  const [rows, setRows] = useState<T[]>([]);
  const [state, setState] = useState<LoadState>('loading');
  const [nonce, setNonce] = useState(0);

  const run = useCallback(async () => {
    setState('loading');
    const { data, error } = await load();
    if (error) {
      setState('error');
      return;
    }
    setRows(data ?? []);
    setState('ready');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);

  useEffect(() => { run(); }, [run]);

  return { rows, setRows, state, retry: () => setNonce((n) => n + 1), reload: run };
}

export function useBiens() {
  const supabase = useSupabase();
  return useList<Bien>(
    () => supabase.from('biens').select('*').order('position').order('created_at', { ascending: false }),
    [supabase],
  );
}

export function useReels() {
  const supabase = useSupabase();
  return useList<Reel>(() => supabase.from('reels').select('*').order('position'), [supabase]);
}

export function useReservations() {
  const supabase = useSupabase();
  return useList<Reservation>(
    () => supabase.from('reservations').select('*').order('created_at', { ascending: false }),
    [supabase],
  );
}

export function useAvis() {
  const supabase = useSupabase();
  return useList<Avis>(
    () => supabase.from('avis').select('*').order('created_at', { ascending: false }),
    [supabase],
  );
}

export function useQuestions() {
  const supabase = useSupabase();
  return useList<Question>(
    () => supabase.from('questions').select('*').order('created_at', { ascending: false }),
    [supabase],
  );
}

export function useOverview(days: number) {
  const supabase = useSupabase();
  const [data, setData] = useState<Overview | null>(null);
  const [state, setState] = useState<LoadState>('loading');

  useEffect(() => {
    let live = true;
    setState('loading');
    supabase.rpc('admin_overview', { p_days: days }).then(({ data: d, error }) => {
      if (!live) return;
      if (error) return setState('error');
      setData(d as unknown as Overview);
      setState('ready');
    });
    return () => { live = false; };
  }, [supabase, days]);

  return { data, state };
}

export function useBienVues() {
  const supabase = useSupabase();
  const [map, setMap] = useState<Record<string, number>>({});
  useEffect(() => {
    supabase.rpc('admin_bien_vues', { p_days: 30 }).then(({ data }) => {
      const next: Record<string, number> = {};
      (data as { bien_id: string; vues: number }[] | null)?.forEach((r) => { next[r.bien_id] = Number(r.vues); });
      setMap(next);
    });
  }, [supabase]);
  return map;
}

export function useSettings() {
  const supabase = useSupabase();
  const [settings, setSettings] = useState<Settings | null>(null);
  useEffect(() => {
    supabase.from('settings').select('*').single().then(({ data }) => setSettings(data as Settings | null));
  }, [supabase]);
  return { settings, setSettings };
}
