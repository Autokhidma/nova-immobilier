'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { css } from '@/lib/css';
import Grain from '@/components/site/Grain';
import Hov from '@/components/Hov';
import type { Settings } from '@/lib/types';
import Biens from './Biens';
import Overview from './Overview';
import Reglages from './Reglages';
import Reservations from './Reservations';
import Videos from './Videos';
import Visiteurs from './Visiteurs';
import { AvisView, QuestionsView } from './Moderation';
import { useAvis, useBiens, useQuestions, useReels, useReservations, useSupabase } from './useAdminData';

export type AdminView = 'overview' | 'biens' | 'videos' | 'resa' | 'avis' | 'questions' | 'visiteurs' | 'reglages';

const NAV: [AdminView, string, string][] = [
  ['overview', "Vue d'ensemble", 'VUE'],
  ['biens', 'Biens', 'BIENS'],
  ['videos', 'En vidéo', 'VIDÉO'],
  ['resa', 'Réservations', 'RÉSA'],
  ['avis', 'Avis', 'AVIS'],
  ['questions', 'Questions', 'Q&R'],
  ['visiteurs', 'Visiteurs', 'STATS'],
  ['reglages', 'Réglages', 'RÉGL.'],
];

const TAB_VIEWS: AdminView[] = ['overview', 'biens', 'videos', 'resa', 'reglages'];

const navStyle = (active: boolean) =>
  `display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;background:${active ? 'rgba(217,188,133,.1)' : 'none'};border:none;color:${active ? '#D9BC85' : 'rgba(250,247,244,.75)'};font-size:11px;letter-spacing:.14em;text-align:left;padding:11px 12px;cursor:pointer;transition:background .12s,color .12s`;

const tabBtnStyle = (active: boolean) =>
  `flex:1;background:none;border:none;color:${active ? '#D9BC85' : 'rgba(250,247,244,.6)'};font-size:9px;letter-spacing:.16em;padding:14px 4px;min-height:54px;cursor:pointer;transition:color .12s`;

export default function AdminApp({ ownerName, settings: initialSettings }: { ownerName: string; settings: Settings }) {
  const router = useRouter();
  const supabase = useSupabase();
  const [view, setView] = useState<AdminView>('overview');
  const [settings, setSettings] = useState(initialSettings);

  const biens = useBiens();
  const reels = useReels();
  const resa = useReservations();
  const avis = useAvis();
  const questions = useQuestions();

  const counts: Partial<Record<AdminView, number>> = {
    biens: biens.rows.length,
    videos: reels.rows.length,
    resa: resa.rows.filter((r) => r.status === 'nouvelle').length,
    avis: avis.rows.filter((a) => a.status === 'en_attente').length,
    questions: questions.rows.filter((q) => q.status === 'en_attente').length,
  };

  async function signOut() {
    await supabase.auth.signOut();
    router.replace('/admin/login');
    router.refresh();
  }

  return (
    <>
      <Grain opacity=".045" />

      <nav data-rail aria-label="Navigation principale" style={css('position:fixed;top:0;left:0;bottom:0;width:236px;z-index:80;display:flex;flex-direction:column;background:#0D0A05;border-right:1px solid rgba(250,247,244,.12);padding:28px 0 20px')}>
        <div style={css('padding:0 24px 26px;border-bottom:1px solid rgba(250,247,244,.1)')}>
          <div style={css("font-family:'Cormorant Garamond',serif;font-size:18px;letter-spacing:.14em;font-weight:500")}>
            NOVA<span style={css('color:#D9BC85;font-weight:300;margin:0 7px')}>|</span>ADMIN
          </div>
          <div style={css('font-size:9px;letter-spacing:.32em;color:rgba(250,247,244,.5);margin-top:8px')}>ESPACE PROPRIÉTAIRE</div>
        </div>

        <div style={css('flex:1;display:flex;flex-direction:column;gap:2px;padding:18px 12px;overflow-y:auto')}>
          {NAV.map(([id, label]) => {
            const count = counts[id];
            const dot = (id === 'resa' || id === 'avis' || id === 'questions') && !!count;
            return (
              <button key={id} onClick={() => setView(id)} aria-current={view === id ? 'page' : undefined} style={css(navStyle(view === id))}>
                <span>{label}</span>
                <span style={css('display:flex;align-items:center;gap:8px')}>
                  {dot && <span aria-hidden="true" style={css('width:6px;height:6px;border-radius:50%;background:#D9BC85')} />}
                  {count != null && count > 0 && (
                    <span style={css('font-size:10px;letter-spacing:.1em;color:rgba(250,247,244,.5)')}>{count}</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div style={css('padding:18px 24px 0;border-top:1px solid rgba(250,247,244,.1);display:flex;flex-direction:column;gap:12px')}>
          <div>
            <div style={css('font-size:13px')}>{ownerName}</div>
            <div style={css('font-size:10px;letter-spacing:.24em;color:rgba(250,247,244,.5);margin-top:3px')}>PROPRIÉTAIRE</div>
          </div>
          <Hov as="button" onClick={signOut}
            style="align-self:flex-start;background:none;border:1px solid rgba(250,247,244,.25);color:rgba(250,247,244,.75);font-size:10px;letter-spacing:.24em;padding:9px 16px;border-radius:999px;cursor:pointer;transition:border-color .12s,color .12s"
            hover="border-color:#D9BC85;color:#D9BC85">DÉCONNEXION</Hov>
        </div>
      </nav>

      <nav data-tabbar aria-label="Navigation mobile" style={css('position:fixed;left:0;right:0;bottom:0;z-index:80;background:#0D0A05;border-top:1px solid rgba(250,247,244,.14);padding-bottom:env(safe-area-inset-bottom)')}>
        {TAB_VIEWS.map((id) => {
          const item = NAV.find(([v]) => v === id)!;
          return (
            <button key={id} onClick={() => setView(id)} aria-current={view === id ? 'page' : undefined} style={css(tabBtnStyle(view === id))}>
              {item[2]}
            </button>
          );
        })}
      </nav>

      <main data-main style={css('margin-left:236px;min-height:100vh;padding:clamp(20px,3vw,44px)')}>
        <div style={css('max-width:1180px;margin:0 auto')}>
          {view === 'overview' && <Overview go={setView} />}
          {view === 'biens' && <Biens rows={biens.rows} setRows={biens.setRows} state={biens.state} retry={biens.retry} />}
          {view === 'videos' && <Videos rows={reels.rows} setRows={reels.setRows} state={reels.state} biens={biens.rows} />}
          {view === 'resa' && <Reservations biens={biens.rows} />}
          {view === 'avis' && <AvisView />}
          {view === 'questions' && <QuestionsView biens={biens.rows} />}
          {view === 'visiteurs' && <Visiteurs />}
          {view === 'reglages' && <Reglages settings={settings} onSaved={setSettings} />}
        </div>
      </main>
    </>
  );
}
