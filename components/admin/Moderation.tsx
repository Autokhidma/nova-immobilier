'use client';

import { useState } from 'react';
import { css } from '@/lib/css';
import Hov from '@/components/Hov';
import { formatDate } from '@/lib/site';
import type { Bien, ModStatus } from '@/lib/types';
import { BTN_SMALL, BTN_SMALL_GHOST, BTN_SMALL_MUTED, H1 } from './tokens';
import { useAvis, useQuestions, useSupabase } from './useAdminData';

const CARD = 'border:1px solid rgba(250,247,244,.12);padding:20px';
const BODY = 'margin:12px 0 16px;font-size:14px;font-weight:300;line-height:1.7;color:rgba(250,247,244,.8)';
const META = 'font-size:11px;font-weight:300;color:rgba(250,247,244,.5);margin-left:10px';
const EMPTY_BOX = "border:1px dashed rgba(250,247,244,.2);padding:40px;text-align:center;font-family:'Cormorant Garamond',serif;font-size:22px";
const TEXTAREA = 'width:100%;box-sizing:border-box;background:rgba(250,247,244,.04);border:1px solid rgba(250,247,244,.16);color:#FAF7F4;font-size:13px;font-weight:300;padding:12px;border-radius:2px;resize:vertical';

export function AvisView() {
  const supabase = useSupabase();
  const { rows, setRows } = useAvis();
  const pending = rows.filter((a) => a.status === 'en_attente');

  async function moderate(id: string, status: ModStatus) {
    const prev = rows;
    setRows(rows.map((a) => (a.id === id ? { ...a, status } : a)));
    const { error } = await supabase.from('avis').update({ status }).eq('id', id);
    if (error) setRows(prev);
  }

  return (
    <>
      <header style={css('margin-bottom:10px')}>
        <div style={css('display:flex;align-items:center;gap:14px;margin-bottom:14px')}>
          <span style={css('font-size:10px;letter-spacing:.3em;color:#D9BC85')}>05</span>
          <span style={css('width:32px;height:1px;background:rgba(250,247,244,.25)')} />
          <span style={css('font-size:10px;letter-spacing:.3em;color:rgba(250,247,244,.55)')}>AVIS</span>
        </div>
        <h1 style={css(H1)}>Modération des avis.</h1>
        <p style={css('margin:12px 0 0;font-size:13px;font-weight:300;color:rgba(250,247,244,.6)')}>
          Rien n&rsquo;apparaît sur le site public avant votre approbation.
        </p>
      </header>

      <div style={css('display:flex;flex-direction:column;gap:14px;margin-top:22px;max-width:760px')}>
        {pending.map((a) => (
          <article key={a.id} style={css(CARD)}>
            <div style={css('display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap')}>
              <div>
                <span style={css('font-size:14px')}>{a.auteur}</span>
                <span style={css(META)}>{formatDate(a.created_at)}</span>
              </div>
              <span aria-label={`${a.note} étoiles sur 5`} style={css('color:#D9BC85;font-size:13px;letter-spacing:3px')}>
                {'★'.repeat(a.note)}{'☆'.repeat(5 - a.note)}
              </span>
            </div>
            <p style={css(BODY)}>{a.contenu}</p>
            <div style={css('display:flex;gap:8px;flex-wrap:wrap')}>
              <Hov as="button" onClick={() => moderate(a.id, 'approuve')} style={BTN_SMALL} hover="background:#FAF7F4">APPROUVER</Hov>
              <Hov as="button" onClick={() => moderate(a.id, 'rejete')} style={BTN_SMALL_GHOST} hover="border-color:#C98B72;color:#C98B72">REJETER</Hov>
              <Hov as="button" onClick={() => moderate(a.id, 'spam')} style={BTN_SMALL_MUTED} hover="border-color:#C98B72;color:#C98B72">SPAM</Hov>
            </div>
          </article>
        ))}
        {pending.length === 0 && <div style={css(EMPTY_BOX)}>Boîte vide — tous les avis sont traités.</div>}
      </div>
    </>
  );
}

export function QuestionsView({ biens }: { biens: Bien[] }) {
  const supabase = useSupabase();
  const { rows, setRows } = useQuestions();
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const pending = rows.filter((q) => q.status === 'en_attente');

  async function moderate(id: string, status: ModStatus) {
    const prev = rows;
    setRows(rows.map((q) => (q.id === id ? { ...q, status } : q)));
    const { error } = await supabase.from('questions').update({ status }).eq('id', id);
    if (error) setRows(prev);
  }

  async function publishAnswer(id: string) {
    const reponse = (drafts[id] ?? '').trim();
    if (!reponse) return;
    const prev = rows;
    setRows(rows.map((q) => (q.id === id ? { ...q, status: 'approuve', reponse } : q)));
    const { error } = await supabase
      .from('questions')
      .update({ reponse, repondu_at: new Date().toISOString(), status: 'approuve' })
      .eq('id', id);
    if (error) setRows(prev);
  }

  return (
    <>
      <header style={css('margin-bottom:10px')}>
        <div style={css('display:flex;align-items:center;gap:14px;margin-bottom:14px')}>
          <span style={css('font-size:10px;letter-spacing:.3em;color:#D9BC85')}>06</span>
          <span style={css('width:32px;height:1px;background:rgba(250,247,244,.25)')} />
          <span style={css('font-size:10px;letter-spacing:.3em;color:rgba(250,247,244,.55)')}>QUESTIONS</span>
        </div>
        <h1 style={css(H1)}>Questions des visiteurs.</h1>
        <p style={css('margin:12px 0 0;font-size:13px;font-weight:300;color:rgba(250,247,244,.6)')}>
          Votre réponse n&rsquo;est publiée sur le site qu&rsquo;après clic sur « Publier la réponse ».
        </p>
      </header>

      <div style={css('display:flex;flex-direction:column;gap:14px;margin-top:22px;max-width:760px')}>
        {pending.map((q) => {
          const bien = biens.find((b) => b.id === q.bien_id);
          return (
            <article key={q.id} style={css(CARD)}>
              <div style={css('display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap')}>
                <div>
                  <span style={css('font-size:14px')}>{q.auteur}</span>
                  <span style={css(META)}>{formatDate(q.created_at)} · {bien?.titre ?? 'Général'}</span>
                </div>
              </div>
              <p style={css('margin:12px 0 14px;font-size:14px;font-weight:300;line-height:1.7;color:rgba(250,247,244,.8)')}>{q.contenu}</p>
              <label htmlFor={`rep-${q.id}`} style={css('display:block;font-size:9px;letter-spacing:.24em;color:rgba(250,247,244,.55);margin-bottom:8px')}>
                RÉPONDRE PUBLIQUEMENT
              </label>
              <textarea
                id={`rep-${q.id}`}
                rows={3}
                value={drafts[q.id] ?? ''}
                onChange={(e) => setDrafts({ ...drafts, [q.id]: e.target.value })}
                placeholder="Votre réponse, visible par tous une fois publiée…"
                style={css(TEXTAREA)}
              />
              <div style={css('display:flex;gap:8px;flex-wrap:wrap;margin-top:12px')}>
                <Hov as="button" onClick={() => publishAnswer(q.id)} style={BTN_SMALL} hover="background:#FAF7F4">PUBLIER LA RÉPONSE</Hov>
                <Hov as="button" onClick={() => moderate(q.id, 'rejete')} style={BTN_SMALL_GHOST} hover="border-color:#C98B72;color:#C98B72">REJETER</Hov>
                <Hov as="button" onClick={() => moderate(q.id, 'spam')} style={BTN_SMALL_MUTED} hover="border-color:#C98B72;color:#C98B72">SPAM</Hov>
              </div>
            </article>
          );
        })}
        {pending.length === 0 && <div style={css(EMPTY_BOX)}>Aucune question en attente.</div>}
      </div>
    </>
  );
}
