'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, LoaderCircle, ShieldCheck, ShieldEllipsis, Trash2 } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

type EnrolledFactor = {
  id: string;
  friendlyName: string;
  status: string;
  createdAt: string;
};

export default function AccountTwoFactorPage() {
  const [loading, setLoading] = useState(true);
  const [factors, setFactors] = useState<EnrolledFactor[]>([]);
  const [pendingFactorId, setPendingFactorId] = useState<string | null>(null);
  const [qrCodeSvgUrl, setQrCodeSvgUrl] = useState<string | null>(null);
  const [secretKey, setSecretKey] = useState<string | null>(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null,
  );

  const loadFactors = useCallback(async () => {
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.auth.mfa.listFactors();
      if (error) throw error;
      const totpFactors = (data?.totp ?? []).map((f) => ({
        id: f.id,
        friendlyName: f.friendly_name ?? 'Authenticator App',
        status: f.status,
        createdAt: f.created_at,
      }));
      setFactors(totpFactors);
    } catch (error) {
      setFeedback({
        kind: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Gagal memuat status Autentikasi 2FA dari Supabase.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void loadFactors();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [loadFactors]);

  const handleEnroll = async () => {
    setBusy(true);
    setFeedback(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.auth.mfa.enroll({
        factorType: 'totp',
        friendlyName: `HEC Authenticator (${new Date().toLocaleDateString('id-ID')})`,
      });
      if (error) throw error;
      setPendingFactorId(data.id);
      setQrCodeSvgUrl(data.totp.qr_code);
      setSecretKey(data.totp.secret);
    } catch (error) {
      setFeedback({
        kind: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Tidak dapat memulai pendaftaran 2FA. Pastikan MFA TOTP aktif di Supabase Auth.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!pendingFactorId) return;
    const code = verifyCode.trim();
    if (!/^\d{6}$/.test(code)) {
      setFeedback({
        kind: 'error',
        text: 'Masukkan 6 digit kode verifikasi dari aplikasi Authenticator Anda.',
      });
      return;
    }

    setBusy(true);
    setFeedback(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.mfa.challengeAndVerify({
        factorId: pendingFactorId,
        code,
      });
      if (error) throw error;

      setPendingFactorId(null);
      setQrCodeSvgUrl(null);
      setSecretKey(null);
      setVerifyCode('');
      setFeedback({
        kind: 'success',
        text: 'Autentikasi 2FA berhasil diaktifkan pada akun HEC Anda!',
      });
      await loadFactors();
    } catch (error) {
      setFeedback({
        kind: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Kode verifikasi tidak cocok atau sudah kedaluwarsa.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handleUnenroll = async (factorId: string) => {
    setBusy(true);
    setFeedback(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.mfa.unenroll({ factorId });
      if (error) throw error;
      setFeedback({
        kind: 'success',
        text: 'Faktor 2FA berhasil dinonaktifkan dari akun Anda.',
      });
      await loadFactors();
    } catch (error) {
      setFeedback({
        kind: 'error',
        text:
          error instanceof Error
            ? error.message
            : 'Gagal menghapus faktor 2FA. Pastikan sesi Anda terverifikasi.',
      });
    } finally {
      setBusy(false);
    }
  };

  const verifiedFactors = factors.filter((f) => f.status === 'verified');

  return (
    <>
      <div className="dash-page-header">
        <div>
          <span className="dash-eyebrow-mini">
            <ShieldEllipsis size={13} aria-hidden="true" /> AKUN · AUTENTIKASI 2FA
          </span>
          <h1>Autentikasi Dua Faktor (Supabase MFA)</h1>
          <p>
            Lindungi akun belajar HEC dengan kode TOTP 6 digit dari Google
            Authenticator, Microsoft Authenticator, atau Authy.
          </p>
        </div>
      </div>

      {feedback && (
        <p
          className={`dash-feedback ${
            feedback.kind === 'success' ? 'is-success' : 'is-error'
          }`}
          role={feedback.kind === 'error' ? 'alert' : 'status'}
        >
          {feedback.text}
        </p>
      )}

      <div className="dash-two-col">
        <section className="dash-card" aria-labelledby="mfa-status-heading">
          <h2 id="mfa-status-heading" style={{ margin: '0 0 10px', color: 'var(--color-indigo)' }}>
            Status 2FA Akun
          </h2>
          {loading ? (
            <p style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--color-muted)' }}>
              <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
              Memeriksa faktor Supabase Auth...
            </p>
          ) : verifiedFactors.length > 0 ? (
            <div style={{ display: 'grid', gap: '12px' }}>
              <p className="dash-feedback is-success">
                <CheckCircle2 size={15} aria-hidden="true" style={{ display: 'inline', marginRight: '6px' }} />
                2FA Aktif ({verifiedFactors.length} perangkat terhubung)
              </p>
              <ul className="dash-timeline">
                {verifiedFactors.map((factor) => (
                  <li key={factor.id} className="dash-timeline-item">
                    <div>
                      <strong style={{ display: 'block', color: 'var(--color-indigo)' }}>
                        {factor.friendlyName}
                      </strong>
                      <small style={{ color: 'var(--color-muted)' }}>
                        Status: {factor.status}
                      </small>
                    </div>
                    <button
                      type="button"
                      className="dash-account-signout"
                      style={{ width: 'auto' }}
                      disabled={busy}
                      onClick={() => void handleUnenroll(factor.id)}
                    >
                      <Trash2 size={14} aria-hidden="true" /> Nonaktifkan
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              <p style={{ margin: 0, color: 'var(--color-ink-soft)', fontSize: '14px' }}>
                Autentikasi dua faktor belum aktif pada akun Anda. Aktifkan sekarang
                untuk menambah lapisan keamanan login.
              </p>
              {!pendingFactorId && (
                <button
                  type="button"
                  className="button button-primary"
                  style={{ width: 'fit-content' }}
                  disabled={busy}
                  onClick={() => void handleEnroll()}
                >
                  <ShieldCheck size={16} aria-hidden="true" />
                  {busy ? 'Menyiapkan QR Code...' : 'Aktifkan Autentikasi 2FA'}
                </button>
              )}
            </div>
          )}
        </section>

        {pendingFactorId && qrCodeSvgUrl && (
          <section className="dash-card" aria-labelledby="mfa-enroll-heading">
            <h2 id="mfa-enroll-heading" style={{ margin: '0 0 10px', color: 'var(--color-indigo)' }}>
              Pindai QR Code Authenticator
            </h2>
            <p style={{ margin: '0 0 12px', fontSize: '13px', color: 'var(--color-ink-soft)' }}>
              1. Buka aplikasi Authenticator lalu pindai kode QR di bawah (atau
              masukkan secret key secara manual).
            </p>
            <div
              style={{
                padding: '14px',
                borderRadius: '14px',
                border: '1px solid var(--color-line)',
                background: '#fff',
                width: 'fit-content',
                marginBottom: '12px',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrCodeSvgUrl}
                alt="QR Code aktivasi Autentikasi 2FA Supabase"
                width={180}
                height={180}
              />
            </div>
            {secretKey && (
              <p style={{ margin: '0 0 14px', fontSize: '12px', color: 'var(--color-muted)', wordBreak: 'break-all' }}>
                Secret manual: <code>{secretKey}</code>
              </p>
            )}
            <form className="dash-form-stack" onSubmit={handleVerify}>
              <div className="dash-field">
                <label htmlFor="mfa-otp-code">2. Masukkan 6 Digit Kode Verifikasi</label>
                <input
                  id="mfa-otp-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={verifyCode}
                  onChange={(event) => setVerifyCode(event.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  type="submit"
                  className="button button-primary"
                  disabled={busy || verifyCode.length !== 6}
                >
                  {busy ? 'Memverifikasi...' : 'Verifikasi & Aktifkan'}
                </button>
                <button
                  type="button"
                  className="button button-outline"
                  disabled={busy}
                  onClick={() => {
                    setPendingFactorId(null);
                    setQrCodeSvgUrl(null);
                    setSecretKey(null);
                  }}
                >
                  Batal
                </button>
              </div>
            </form>
          </section>
        )}
      </div>
    </>
  );
}
