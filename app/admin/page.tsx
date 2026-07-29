import { redirect } from 'next/navigation';
import { css } from '@/lib/css';
import AdminApp from '@/components/admin/AdminApp';
import { createClient } from '@/lib/supabase/server';
import { DEFAULT_SETTINGS } from '@/lib/site';
import type { Settings } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role, full_name')
    .eq('id', user.id)
    .maybeSingle();

  if (!profile || !['owner', 'admin'].includes(profile.role)) {
    return (
      <main style={css('min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center')}>
        <div style={css('max-width:420px')}>
          <h1 style={css("margin:0;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:28px;color:#C98B72")}>
            Accès non autorisé.
          </h1>
          <p style={css('margin:14px 0 0;font-size:13px;font-weight:300;line-height:1.7;color:rgba(250,247,244,.7)')}>
            Ce compte n&rsquo;a pas les droits propriétaire. Contactez l&rsquo;administrateur de l&rsquo;agence pour
            obtenir l&rsquo;accès à l&rsquo;Espace Propriétaire.
          </p>
        </div>
      </main>
    );
  }

  const { data: settings } = await supabase.from('settings').select('*').single();

  return (
    <AdminApp
      ownerName={profile.full_name ?? user.email ?? 'Propriétaire'}
      settings={(settings as Settings) ?? DEFAULT_SETTINGS}
    />
  );
}
