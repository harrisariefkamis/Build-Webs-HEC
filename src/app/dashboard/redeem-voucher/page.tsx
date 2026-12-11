'use client';

import { useState, type FormEvent } from 'react';
import { Gift, Sparkles, Trophy } from 'lucide-react';
import { useDashboard } from '@/app/components/dashboard/dashboard-provider';

const sampleVouchers = [
  { code: 'HEC52', reward: '+52 Poin', label: 'Voucher Promo Resmi HEC52' },
  { code: 'HECWELCOME', reward: '+100 Poin', label: 'Bonus Member Baru HEC' },
  { code: 'HECPARE2026', reward: '+75 Poin', label: 'Voucher Semangat Kampung Inggris' },
];

export default function RedeemVoucherPage() {
  const { totalPoints, redeemVoucher } = useDashboard();
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(
    null,
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    const result = await redeemVoucher(code);
    setFeedback({ ok: result.ok, message: result.message });
    if (result.ok) setCode('');
    setSubmitting(false);
  };

  return (
    <>
      <div className="dash-page-header">
        <div>
          <span className="dash-eyebrow-mini">
            <Gift size={13} aria-hidden="true" /> REDEEM VOUCHER
          </span>
          <h1>Klaim Kode Voucher Belajar</h1>
          <p>
            Masukkan kode voucher resmi Haliyora English Course untuk menambah Poin
            Belajar di akunmu.
          </p>
        </div>
        <span className="dash-points-pill">
          <Trophy size={15} aria-hidden="true" /> Total Poin: {totalPoints}
        </span>
      </div>

      <div className="dash-two-col">
        <section className="dash-card" aria-labelledby="redeem-form-title">
          <h2 id="redeem-form-title" style={{ margin: '0 0 12px', color: 'var(--color-indigo)' }}>
            Formulir Klaim Voucher
          </h2>
          <form className="dash-form-stack" onSubmit={handleSubmit}>
            <div className="dash-field">
              <label htmlFor="voucher-code-input">Kode Voucher</label>
              <input
                id="voucher-code-input"
                type="text"
                value={code}
                onChange={(event) => setCode(event.target.value.toUpperCase())}
                placeholder="Contoh: HECWELCOME"
                maxLength={32}
                required
              />
            </div>
            {feedback && (
              <p
                className={`dash-feedback ${feedback.ok ? 'is-success' : 'is-error'}`}
                role="status"
              >
                {feedback.message}
              </p>
            )}
            <button
              type="submit"
              className="button button-primary"
              disabled={submitting || !code.trim()}
            >
              <Sparkles size={16} aria-hidden="true" />
              {submitting ? 'Memeriksa Voucher...' : 'Klaim Voucher Sekarang'}
            </button>
          </form>
        </section>

        <section className="dash-card" aria-labelledby="available-vouchers-title">
          <h2 id="available-vouchers-title" style={{ margin: '0 0 12px', color: 'var(--color-indigo)' }}>
            Kode Voucher Tersedia untuk Dicoba
          </h2>
          <ul className="dash-timeline">
            {sampleVouchers.map((v) => (
              <li key={v.code} className="dash-timeline-item">
                <div>
                  <strong style={{ display: 'block', color: 'var(--color-indigo)' }}>
                    {v.code}
                  </strong>
                  <small style={{ color: 'var(--color-muted)' }}>{v.label}</small>
                </div>
                <button
                  type="button"
                  className="dash-filter-pill"
                  onClick={() => setCode(v.code)}
                >
                  Pakai ({v.reward})
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
