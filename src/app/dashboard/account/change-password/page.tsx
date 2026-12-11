'use client';

import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, KeyRound, LoaderCircle } from 'lucide-react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { getSafeAuthErrorMessage } from '@/app/components/auth/auth-ui';

export default function AccountChangePasswordPage() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; text: string } | null>(
    null,
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback(null);

    if (newPassword.length < 8) {
      setFeedback({
        kind: 'error',
        text: 'Kata sandi baru harus terdiri dari minimal 8 karakter.',
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setFeedback({
        kind: 'error',
        text: 'Konfirmasi kata sandi tidak sama dengan kata sandi baru.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;

      setNewPassword('');
      setConfirmPassword('');
      setFeedback({
        kind: 'success',
        text: 'Kata sandi akun HEC Anda berhasil diperbarui melalui Supabase Auth.',
      });
    } catch (error) {
      setFeedback({
        kind: 'error',
        text: getSafeAuthErrorMessage(
          error,
          'Kata sandi belum dapat diperbarui. Silakan coba kembali.',
        ),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="dash-page-header">
        <div>
          <span className="dash-eyebrow-mini">
            <KeyRound size={13} aria-hidden="true" /> AKUN · CHANGE PASSWORD
          </span>
          <h1>Ubah Kata Sandi Akun</h1>
          <p>
            Perbarui kata sandi login Anda dengan kombinasi minimal 8 karakter yang
            kuat dan unik.
          </p>
        </div>
      </div>

      <section className="dash-card" aria-labelledby="change-pw-title">
        <h2 id="change-pw-title" style={{ margin: '0 0 14px', color: 'var(--color-indigo)' }}>
          Kata Sandi Baru
        </h2>
        <form className="dash-form-stack" onSubmit={handleSubmit}>
          <div className="dash-field">
            <label htmlFor="dash-new-password">Kata Sandi Baru</label>
            <div style={{ position: 'relative' }}>
              <input
                id="dash-new-password"
                type={showNew ? 'text' : 'password'}
                autoComplete="new-password"
                minLength={8}
                required
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Minimal 8 karakter"
                style={{ paddingRight: '46px' }}
              />
              <button
                type="button"
                aria-label={showNew ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                onClick={() => setShowNew((v) => !v)}
                style={{
                  position: 'absolute',
                  top: '50%',
                  right: '8px',
                  transform: 'translateY(-50%)',
                  border: 0,
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: '6px',
                }}
              >
                {showNew ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
              </button>
            </div>
          </div>

          <div className="dash-field">
            <label htmlFor="dash-confirm-password">Konfirmasi Kata Sandi Baru</label>
            <div style={{ position: 'relative' }}>
              <input
                id="dash-confirm-password"
                type={showConfirm ? 'text' : 'password'}
                autoComplete="new-password"
                minLength={8}
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Ulangi kata sandi baru"
                style={{ paddingRight: '46px' }}
              />
              <button
                type="button"
                aria-label={showConfirm ? 'Sembunyikan konfirmasi' : 'Tampilkan konfirmasi'}
                onClick={() => setShowConfirm((v) => !v)}
                style={{
                  position: 'absolute',
                  top: '50%',
                  right: '8px',
                  transform: 'translateY(-50%)',
                  border: 0,
                  background: 'transparent',
                  cursor: 'pointer',
                  padding: '6px',
                }}
              >
                {showConfirm ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
              </button>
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

          <button
            type="submit"
            className="button button-primary"
            disabled={submitting}
            style={{ width: 'fit-content' }}
          >
            {submitting ? (
              <>
                <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                Menyimpan...
              </>
            ) : (
              'Simpan Kata Sandi Baru'
            )}
          </button>
        </form>
      </section>
    </>
  );
}
