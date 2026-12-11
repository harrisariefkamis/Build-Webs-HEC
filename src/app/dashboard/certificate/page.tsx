'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Award, CheckCircle2, Printer, X } from 'lucide-react';
import {
  useDashboard,
  type CertificateItem,
} from '@/app/components/dashboard/dashboard-provider';

export default function DashboardCertificatePage() {
  const { user, certificates } = useDashboard();
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);

  return (
    <>
      <div className="dash-page-header">
        <div>
          <span className="dash-eyebrow-mini">
            <Award size={13} aria-hidden="true" /> MY CERTIFICATE
          </span>
          <h1>Sertifikat Kelulusan &amp; Milestone HEC</h1>
          <p>
            Sertifikat diterbitkan otomatis saat kamu menyelesaikan minimal 2 modul
            pada salah satu skill (Speaking, Reading, Writing, atau Listening).
          </p>
        </div>
        <Link href="/dashboard/my-class" className="button button-primary">
          Selesaikan Modul
        </Link>
      </div>

      {certificates.length === 0 ? (
        <section className="dash-card">
          <h2 style={{ margin: '0 0 8px', color: 'var(--color-indigo)' }}>
            Belum ada sertifikat yang terbuka
          </h2>
          <p style={{ margin: '0 0 14px', color: 'var(--color-ink-soft)', fontSize: '14px' }}>
            Mulai latihan di My Class (misalnya 2 modul Speaking atau 2 modul
            Reading) untuk membuka sertifikat resmimu secara otomatis.
          </p>
          <Link href="/dashboard/my-class" className="button button-small button-primary">
            Buka My Class
          </Link>
        </section>
      ) : (
        <div className="dash-card-grid">
          {certificates.map((cert) => (
            <article key={cert.id} className="dash-module-card">
              <div>
                <div className="dash-module-card-head" style={{ marginBottom: '10px' }}>
                  <span className="dash-tier-pill is-free">TERVERIFIKASI</span>
                  <span className="dash-stage-tag">{cert.skillKey.toUpperCase()}</span>
                </div>
                <h2 style={{ margin: '0 0 6px', color: 'var(--color-indigo)', fontSize: '18px' }}>
                  {cert.title}
                </h2>
                <p style={{ margin: '0 0 6px', fontFamily: '"JetBrains Mono", monospace', fontSize: '12px', color: 'var(--color-brand-dark)' }}>
                  {cert.certificateCode}
                </p>
                <small style={{ color: 'var(--color-muted)' }}>
                  Diterbitkan:{' '}
                  {new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' }).format(
                    new Date(cert.issuedAt),
                  )}
                </small>
              </div>
              <button
                type="button"
                className="button button-small button-primary"
                onClick={() => setSelectedCert(cert)}
              >
                <CheckCircle2 size={15} aria-hidden="true" /> Lihat Sertifikat
              </button>
            </article>
          ))}
        </div>
      )}

      {selectedCert && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cert-modal-title"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 80,
            background: 'rgb(18 59 67 / 55%)',
            display: 'grid',
            placeItems: 'center',
            padding: '16px',
          }}
        >
          <div
            className="dash-card"
            style={{
              width: 'min(640px, 100%)',
              border: '3px solid var(--color-brand)',
              background:
                'radial-gradient(circle at 100% 0, rgb(246 211 77 / 20%), transparent 40%), #fff',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <Image
                src="/icon/logo-2-webs-HEC.png"
                alt="Haliyora English Course"
                width={130}
                height={37}
              />
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                aria-label="Tutup pratinjau sertifikat"
                style={{
                  border: '1px solid var(--color-line)',
                  borderRadius: '50%',
                  width: '36px',
                  height: '36px',
                  display: 'grid',
                  placeItems: 'center',
                  background: '#fff',
                  cursor: 'pointer',
                }}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <p className="dash-eyebrow-mini">CERTIFICATE OF ACHIEVEMENT</p>
            <h2 id="cert-modal-title" style={{ margin: '6px 0 8px', color: 'var(--color-indigo)', fontSize: '26px' }}>
              {selectedCert.title}
            </h2>
            <p style={{ margin: '0 0 6px', color: 'var(--color-ink-soft)' }}>
              Diberikan kepada:
            </p>
            <p style={{ margin: '0 0 14px', fontSize: '22px', fontWeight: 800, color: 'var(--color-brand-dark)' }}>
              {user.fullName}
            </p>
            <p style={{ margin: '0 0 18px', fontSize: '13px', color: 'var(--color-muted)' }}>
              Kode Verifikasi: <strong>{selectedCert.certificateCode}</strong> ·
              Diterbitkan oleh Haliyora English Course (HEC)
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
              <button
                type="button"
                className="button button-small button-primary"
                onClick={() => window.print()}
              >
                <Printer size={15} aria-hidden="true" /> Cetak / Simpan PDF
              </button>
              <button
                type="button"
                className="button button-small button-outline"
                onClick={() => setSelectedCert(null)}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
