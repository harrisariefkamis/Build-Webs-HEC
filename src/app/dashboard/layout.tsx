import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createServerClient } from '@supabase/ssr';
import type { ReactNode } from 'react';
import {
  DashboardProvider,
  type DashboardUserSummary,
} from '@/app/components/dashboard/dashboard-provider';
import DashboardShell from '@/app/components/dashboard/dashboard-shell';
import '@/app/components/dashboard/dashboard.css';
import { getSupabaseConfig } from '@/lib/supabase/config';

export const metadata: Metadata = {
  title: 'Dashboard Belajar | Haliyora English Course',
  description:
    'Dashboard akun belajar Bahasa Inggris online Haliyora English Course dengan Journey Lab, Radar Skill, Dictionary, My Class, dan Poin Belajar.',
};

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const config = getSupabaseConfig();
  let initialUser: DashboardUserSummary = {
    id: 'guest-preview',
    email: 'member@haliyora.id',
    fullName: 'Member HEC',
    membershipLevel: 'FREE',
    joinedAt: new Date().toISOString(),
    authProvider: 'email',
    emailConfirmed: false,
  };

  if (config) {
    const cookieStore = await cookies();
    const supabase = createServerClient(config.url, config.key, {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll() {
          // Server Components cannot mutate response cookies; proxy refreshes sessions.
        },
      },
    });

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      redirect('/login?next=/dashboard');
    }

    const metaName =
      typeof user.user_metadata?.full_name === 'string'
        ? user.user_metadata.full_name.trim()
        : typeof user.user_metadata?.name === 'string'
          ? user.user_metadata.name.trim()
          : '';
    const provider =
      typeof user.app_metadata?.provider === 'string'
        ? user.app_metadata.provider
        : 'email';

    initialUser = {
      id: user.id,
      email: user.email ?? 'member@haliyora.id',
      fullName: metaName || user.email?.split('@')[0] || 'Member HEC',
      membershipLevel: 'FREE',
      joinedAt: user.created_at ?? new Date().toISOString(),
      authProvider: provider,
      emailConfirmed: Boolean(user.email_confirmed_at),
    };
  } else {
    redirect('/login?next=/dashboard');
  }

  return (
    <DashboardProvider initialUser={initialUser}>
      <DashboardShell>{children}</DashboardShell>
    </DashboardProvider>
  );
}
