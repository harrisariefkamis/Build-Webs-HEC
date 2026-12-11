'use client';

import Link from 'next/link';
import { ArrowRight, Sparkles, Trophy } from 'lucide-react';
import { useDashboard } from '@/app/components/dashboard/dashboard-provider';

export default function AccountPointsPage() {
  const { user, totalPoints, transactions, modules } = useDashboard();
  const completedCount = modules.filter((m) => m.status === 'completed').length;

  return (
    <>
      <div className="dash-page-header">
        <div>
          <span className="dash-eyebrow-mini">
            <Trophy size={13} aria-hidden="true" /> AKUN · POIN BELAJAR
          </span>
          <h1>Poin Belajar / Skor Point</h1>
          <p>
            Pantau perolehan Skor Point dari latihan modul, kuis, tantangan harian,
            dan penukaran voucher pada akun {user.fullName}.
          </p>
        </div>
        <Link href="/dashboard/redeem-voucher" className="button button-primary">
          <Sparkles size={15} aria-hidden="true" /> Klaim Voucher Poin
        </Link>
      </div>

      <section className="dash-kpi-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
        <article className="dash-kpi-card">
          <span>Total Skor Point Aktif</span>
          <strong>{totalPoints}</strong>
          <small>Tersinkron otomatis dengan aktivitas belajar</small>
        </article>
        <article className="dash-kpi-card">
          <span>Modul Selesai</span>
          <strong>{completedCount}</strong>
          <small>Setiap modul selesai memberi +20 s.d. +45 poin</small>
        </article>
        <article className="dash-kpi-card">
          <span>Jumlah Transaksi Poin</span>
          <strong>{transactions.length}</strong>
          <small>Catatan riwayat poin akun</small>
        </article>
      </section>

      <section className="dash-card" aria-labelledby="points-history-heading">
        <div className="dash-page-header" style={{ marginBottom: '14px' }}>
          <h2 id="points-history-heading" style={{ margin: 0, color: 'var(--color-indigo)' }}>
            Riwayat Perolehan Poin
          </h2>
          <Link href="/dashboard/my-class" className="dash-inline-cta">
            Tambah poin lewat latihan <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <ul className="dash-timeline">
          {transactions.map((tx) => (
            <li key={tx.id} className="dash-timeline-item">
              <div>
                <strong style={{ display: 'block', color: 'var(--color-indigo)', fontSize: '14px' }}>
                  {tx.description}
                </strong>
                <small style={{ color: 'var(--color-muted)' }}>
                  Kategori: {tx.sourceType.toUpperCase()} ·{' '}
                  {new Intl.DateTimeFormat('id-ID', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  }).format(new Date(tx.createdAt))}
                </small>
              </div>
              <span className="dash-points-pill">
                <Trophy size={13} aria-hidden="true" /> +{tx.pointsDelta} Poin
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
