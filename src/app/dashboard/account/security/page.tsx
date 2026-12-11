'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  KeyRound,
  LogOut,
  MailCheck,
  ShieldAlert,
  ShieldCheck,
  ShieldEllipsis,
} from 'lucide-react';
import { useDashboard } from '@/app/components/dashboard/dashboard-provider';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

export default function AccountSecurityPage() {
  const router = useRouter();
  const { user } = useDashboard();
  const [aalLevel, setAalLevel] = useState<'aal1' | 'aal2' | 'unknown'>('unknown');
  const [mfaCount, setMfaCount] = useState(0);
  const [signingOutAll, setSigningOutAll] = useState(false);

  useEffect(() => {
    let active = true;
    try {
      const supabase = createSupabaseBrowserClient();
      void Promise.all([
        supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
        supabase.auth.mfa.listFactors(),
      ]).then(([aalRes, factorsRes]) => {
        if (!active) return;
        if (aalRes.data?.currentLevel) {
          setAalLevel(aalRes.data.currentLevel as 'aal1' | 'aal2');
        }
        const verified = (factorsRes.data?.totp ?? []).filter(
          (f) => f.status === 'verified',
        ).length;
        setMfaCount(verified);
      });
    } catch {
      // Ignore if client unavailable
    }
    return () => {
      active = false;
    };
  }, []);

  const handleGlobalSignOut = async () => {
    setSigningOutAll(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut({ scope: 'global' });
    } finally {
      router.replace('/login');
      router.refresh();
    }
  };

  return (
    <>
      <div className="dash-page-header">
        <div>
          <span className="dash-eyebrow-mini">
            <ShieldCheck size={13} aria-hidden="true" /> AKUN · KEAMANAN AKUN
          </span>
          <h1>Keamanan Akun &amp; Sesi Supabase Auth</h1>
          <p>
            Kelola status verifikasi email, tingkat jaminan sesi (AAL), autentikasi
            2FA, dan keluar dari seluruh perangkat yang masuk.
          </p>
        </div>
      </div>

      <div className="dash-card-grid">
        <article className="dash-module-card">
          <div>
            <span className="dash-eyebrow-mini">
              <MailCheck size={14} aria-hidden="true" /> EMAIL &amp; IDENTITAS
            </span>
            <h2 style={{ margin: '8px 0 6px', color: 'var(--color-indigo)', fontSize: '18px' }}>
              {user.email}
            </h2>
            <p style={{ margin: '0 0 10px', fontSize: '13px', color: 'var(--color-ink-soft)' }}>
              Metode masuk utama: <strong>{user.authProvider.toUpperCase()}</strong>
            </p>
            <span className={`dash-tier-pill ${user.emailConfirmed ? 'is-free' : 'is-member'}`}>
              {user.emailConfirmed ? 'Email Terverifikasi' : 'Menunggu Verifikasi'}
            </span>
          </div>
        </article>

        <article className="dash-module-card">
          <div>
            <span className="dash-eyebrow-mini">
              <ShieldEllipsis size={14} aria-hidden="true" /> PROTEKSI 2FA
            </span>
            <h2 style={{ margin: '8px 0 6px', color: 'var(--color-indigo)', fontSize: '18px' }}>
              {mfaCount > 0 ? '2FA Aktif' : '2FA Belum Aktif'}
            </h2>
            <p style={{ margin: '0 0 12px', fontSize: '13px', color: 'var(--color-ink-soft)' }}>
              Assurance Level sesi saat ini: <strong>{aalLevel.toUpperCase()}</strong>
            </p>
          </div>
          <Link href="/dashboard/account/2fa" className="button button-small button-primary">
            Kelola Autentikasi 2FA
          </Link>
        </article>

        <article className="dash-module-card">
          <div>
            <span className="dash-eyebrow-mini">
              <KeyRound size={14} aria-hidden="true" /> KATA SANDI
            </span>
            <h2 style={{ margin: '8px 0 6px', color: 'var(--color-indigo)', fontSize: '18px' }}>
              Ubah Kata Sandi
            </h2>
            <p style={{ margin: '0 0 12px', fontSize: '13px', color: 'var(--color-ink-soft)' }}>
              Perbarui kata sandi akun HEC Anda secara berkala agar tetap aman.
            </p>
          </div>
          <Link href="/dashboard/account/change-password" className="button button-small button-outline">
            Change Password
          </Link>
        </article>
      </div>

      <section className="dash-card">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
          <div>
            <h2 style={{ margin: '0 0 6px', color: 'var(--color-indigo)', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              {mfaCount > 0 ? (
                <CheckCircle2 size={18} color="#087c75" aria-hidden="true" />
              ) : (
                <ShieldAlert size={18} color="#b58500" aria-hidden="true" />
              )}
              Keluar dari Semua Sesi Perangkat
            </h2>
            <p style={{ margin: 0, color: 'var(--color-ink-soft)', fontSize: '13px' }}>
              Gunakan tindakan ini jika Anda pernah masuk di perangkat umum atau
              mencurigai akses tidak dikenal.
            </p>
          </div>
          <button
            type="button"
            className="dash-account-signout"
            style={{ width: 'auto', paddingInline: '16px' }}
            disabled={signingOutAll}
            onClick={() => void handleGlobalSignOut()}
          >
            <LogOut size={15} aria-hidden="true" />
            {signingOutAll ? 'Mengeluarkan...' : 'Sign Out Semua Perangkat'}
          </button>
        </div>
      </section>
    </>
  );
}
