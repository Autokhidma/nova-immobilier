'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState } from 'react';
import { css } from '@/lib/css';
import { createClient } from '@/lib/supabase/client';
import { BTN_GOLD, FIELD, LABEL } from '@/components/admin/tokens';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const form = new FormData(e.currentTarget);
    const supabase = createClient();
    const { error: err } = await supabase.auth.signInWithPassword({
      email: String(form.get('email') ?? ''),
      password: String(form.get('password') ?? ''),
    });
    if (err) {
      setError('Identifiants incorrects.');
      setBusy(false);
      return;
    }
    router.replace(params.get('next') ?? '/admin');
    router.refresh();
  }

  return (
    <main style={css('min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px')}>
      <form onSubmit={onSubmit} style={css('width:100%;max-width:380px;border:1px solid rgba(250,247,244,.12);padding:32px;display:flex;flex-direction:column;gap:16px')}>
        <div>
          <div style={css("font-family:'Cormorant Garamond',serif;font-size:18px;letter-spacing:.14em;font-weight:500")}>
            NOVA<span style={css('color:#D9BC85;font-weight:300;margin:0 7px')}>|</span>ADMIN
          </div>
          <div style={css('font-size:9px;letter-spacing:.32em;color:rgba(250,247,244,.5);margin-top:8px')}>ESPACE PROPRIÉTAIRE</div>
        </div>
        <label style={css(LABEL)}>
          EMAIL
          <input name="email" type="email" required autoComplete="email" style={css(FIELD)} />
        </label>
        <label style={css(LABEL)}>
          MOT DE PASSE
          <input name="password" type="password" required autoComplete="current-password" style={css(FIELD)} />
        </label>
        {error && <p role="alert" style={css('margin:0;font-size:12px;color:#C98B72')}>{error}</p>}
        <button type="submit" disabled={busy} style={css(BTN_GOLD)}>
          {busy ? 'CONNEXION…' : 'SE CONNECTER'}
        </button>
        <p style={css('margin:0;font-size:11px;font-weight:300;color:rgba(250,247,244,.45);line-height:1.6')}>
          Votre mot de passe n&rsquo;est jamais affiché ni stocké dans cette interface.
        </p>
      </form>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
