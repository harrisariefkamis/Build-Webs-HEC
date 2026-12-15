import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getSupabaseConfig } from '@/lib/supabase/config';
import VerifyEmailClient from './verify-email-client';

export default async function VerifyEmailPage(
  { searchParams }: { searchParams: { email?: string } },
) {
  const config = getSupabaseConfig();
  let user = null;
  let initialEmail = '';

  if (config) {
    const cookieStore = await cookies();
    const supabase = createServerClient(config.url, config.key, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll() {},
      },
    });
    const { data } = await supabase.auth.getUser();
    user = data.user;
    initialEmail = user?.email || '';
  }

  // If email already confirmed, redirect to dashboard
  if (user?.email_confirmed_at) {
    redirect('/dashboard');
  }

  const queryEmail =
    typeof searchParams.email === 'string' ? searchParams.email : '';
  // Use query param email if no user email, otherwise user email
  const emailToShow = initialEmail || queryEmail || '';

  return <VerifyEmailClient
    initialEmail={emailToShow}
    hasActiveSession={!!user}
  />;
}