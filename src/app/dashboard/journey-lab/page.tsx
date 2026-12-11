'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowRight,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useDashboard } from '@/app/components/dashboard/dashboard-provider';
import SkillModuleRadar from '@/app/components/dashboard/skill-module-radar';
import { learningModules } from '@/data/dashboard-learning';

export default function JourneyLabPage() {
  const {
    user,
    totalPoints,
    skills,
    modules,
    transactions,
    certificates,
    syncMode,
  } = useDashboard();
  const [activeTab, setActiveTab] = useState<'progress' | 'points' | 'certificates'>(
    'progress',
  );

  const completedCount = modules.filter((m) => m.status === 'completed').length;
  const latestModule = modules[0];
  const joinedFormatted = new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
  }).format(new Date(user.joinedAt));

  return (
    <>
      <div className="dash-page-header">
        <div>
          <span className="dash-eyebrow-mini">
            <Compass size={14} aria-hidden="true" /> JOURNEY LAB
          </span>
          <h1>Analisis &amp; Tracking Belajar</h1>
          <p>
            Pantau otomatis perkembangan Speaking, Reading, Writing, dan Listening
            serta riwayat modul dan Poin Belajar.
          </p>
        </div>
        <Link href="/dashboard/my-class" className="button button-primary">
          Mulai Modul Berikutnya <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>

      {syncMode === 'local' && (
        <aside className="dash-notice-banner" role="status">
          Mode sinkronisasi lokal aktif: progres tetap tersimpan di browser Anda.
          Untuk sinkronisasi cloud Supabase penuh, jalankan{' '}
          <code>docs/supabase-user-dashboard.sql</code> pada Supabase SQL Editor.
        </aside>
      )}

      <section className="dash-card" aria-label="Ringkasan profil belajar">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '14px',
          }}
        >
          <div>
            <strong style={{ display: 'block', color: 'var(--color-indigo)', fontSize: '16px' }}>
              {user.fullName}
            </strong>
            <small style={{ color: 'var(--color-muted)' }}>{user.email}</small>
          </div>
          <div>
            <span style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)' }}>
              Membership Level
            </span>
            <strong style={{ color: 'var(--color-brand-dark)' }}>{user.membershipLevel}</strong>
          </div>
          <div>
            <span style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)' }}>
              <Calendar size={12} aria-hidden="true" style={{ display: 'inline' }} />{' '}
              Bergabung
            </span>
            <strong>{joinedFormatted}</strong>
          </div>
          <div>
            <span style={{ display: 'block', fontSize: '12px', color: 'var(--color-muted)' }}>
              Status Tracking
            </span>
            <strong>
              {syncMode === 'supabase' ? 'Supabase Cloud Aktif' : 'Lokal Browser'}
            </strong>
          </div>
        </div>
      </section>

      <div className="dash-filter-pills" role="tablist" aria-label="Tab Journey Lab">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'progress'}
          className={`dash-filter-pill${activeTab === 'progress' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('progress')}
        >
          Learning Progress
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'points'}
          className={`dash-filter-pill${activeTab === 'points' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('points')}
        >
          Riwayat Poin ({totalPoints})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'certificates'}
          className={`dash-filter-pill${activeTab === 'certificates' ? ' is-active' : ''}`}
          onClick={() => setActiveTab('certificates')}
        >
          Sertifikat ({certificates.length})
        </button>
      </div>

      {activeTab === 'progress' && (
        <>
          <section className="dash-kpi-grid" aria-label="Statistik Journey Lab">
            <article className="dash-kpi-card">
              <span>MODUL TERAKHIR</span>
              <strong style={{ fontSize: '16px', lineHeight: 1.35 }}>
                {latestModule ? latestModule.moduleTitle : 'Belum ada modul dimulai'}
              </strong>
              <small>
                {latestModule
                  ? `Progress ${latestModule.progressPercent}%`
                  : 'Pilih modul di My Class'}
              </small>
            </article>
            <article className="dash-kpi-card">
              <span>Modules Completed</span>
              <strong>
                {completedCount}/{learningModules.length}
              </strong>
              <small>Otomatis terhitung</small>
            </article>
            <article className="dash-kpi-card">
              <span>Certificates Earned</span>
              <strong>{certificates.length}</strong>
              <small>Selesaikan 2 modul per skill</small>
            </article>
            <article className="dash-kpi-card">
              <span>Poin Belajar</span>
              <strong>{totalPoints}</strong>
              <small>Skor akumulasi akun</small>
            </article>
          </section>

          <div className="dash-two-col">
            <section className="dash-card" aria-labelledby="radar-section-title">
              <div className="dash-page-header" style={{ marginBottom: '16px' }}>
                <div>
                  <span className="dash-eyebrow-mini">
                    <Sparkles size={13} aria-hidden="true" /> TRACK BELAJAR OTOMATIS
                  </span>
                  <h2 id="radar-section-title" style={{ margin: '6px 0 0', color: 'var(--color-indigo)' }}>
                    User Learning Skill Module Radar
                  </h2>
                </div>
              </div>
              <SkillModuleRadar skills={skills} />
            </section>

            <section className="dash-card" aria-labelledby="history-section-title">
              <div className="dash-page-header" style={{ marginBottom: '14px' }}>
                <div>
                  <span className="dash-eyebrow-mini">
                    <Clock size={13} aria-hidden="true" /> MODULE HISTORY
                  </span>
                  <h2 id="history-section-title" style={{ margin: '6px 0 0', color: 'var(--color-indigo)' }}>
                    Riwayat Aktivitas Modul
                  </h2>
                </div>
              </div>
              {modules.length === 0 ? (
                <div style={{ display: 'grid', gap: '12px' }}>
                  <p style={{ margin: 0, color: 'var(--color-muted)', fontSize: '14px' }}>
                    Belum ada riwayat modul. Mulai latihan pertamamu untuk melihat
                    progres radar secara otomatis.
                  </p>
                  <Link href="/dashboard/my-class" className="button button-small button-primary">
                    Mulai Sekarang <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <ul className="dash-timeline">
                  {modules.map((item) => {
                    const matchedMeta = learningModules.find(
                      (m) => m.slug === item.moduleSlug,
                    );
                    return (
                      <li key={item.moduleSlug} className="dash-timeline-item">
                        <div>
                          <small style={{ color: 'var(--color-muted)', display: 'block' }}>
                            {new Intl.DateTimeFormat('id-ID', {
                              dateStyle: 'medium',
                              timeStyle: 'short',
                            }).format(new Date(item.updatedAt))}
                          </small>
                          <strong style={{ color: 'var(--color-indigo)', fontSize: '14px' }}>
                            {item.moduleTitle}
                          </strong>
                          <div style={{ marginTop: '4px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                            <span className="dash-stage-tag">{item.category}</span>
                            <Link
                              href={matchedMeta?.href ?? '/dashboard/my-class'}
                              className="dash-inline-cta"
                            >
                              Lihat Detail <ArrowRight size={13} aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                        <span
                          style={{
                            color:
                              item.progressPercent >= 100
                                ? '#087c75'
                                : 'var(--color-ink-soft)',
                            fontWeight: 700,
                            fontSize: '13px',
                          }}
                        >
                          Progress: {item.progressPercent}%
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </>
      )}

      {activeTab === 'points' && (
        <section className="dash-card" aria-labelledby="points-tab-title">
          <div className="dash-page-header" style={{ marginBottom: '14px' }}>
            <div>
              <h2 id="points-tab-title" style={{ margin: 0, color: 'var(--color-indigo)' }}>
                Riwayat Poin Belajar
              </h2>
            </div>
            <Link href="/dashboard/account/points" className="dash-inline-cta">
              Lihat halaman poin lengkap <ArrowRight size={14} aria-hidden="true" />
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
      )}

      {activeTab === 'certificates' && (
        <section className="dash-card" aria-labelledby="cert-tab-title">
          <div className="dash-page-header" style={{ marginBottom: '14px' }}>
            <h2 id="cert-tab-title" style={{ margin: 0, color: 'var(--color-indigo)' }}>
              Sertifikat Tercapai
            </h2>
            <Link href="/dashboard/certificate" className="dash-inline-cta">
              Kelola Sertifikat <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
          {certificates.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--color-muted)' }}>
              Selesaikan minimal 2 modul pada salah satu skill (Speaking, Reading,
              Writing, atau Listening) untuk membuka sertifikat milestone otomatis.
            </p>
          ) : (
            <div className="dash-card-grid">
              {certificates.map((cert) => (
                <article key={cert.id} className="dash-module-card">
                  <div>
                    <span className="dash-eyebrow-mini">
                      <Award size={14} aria-hidden="true" /> {cert.skillKey.toUpperCase()}
                    </span>
                    <h3 style={{ margin: '8px 0 4px', color: 'var(--color-indigo)' }}>
                      {cert.title}
                    </h3>
                    <small style={{ color: 'var(--color-muted)' }}>
                      Kode: {cert.certificateCode}
                    </small>
                  </div>
                  <Link href="/dashboard/certificate" className="button button-small button-primary">
                    <CheckCircle2 size={15} aria-hidden="true" /> Lihat Sertifikat
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </>
  );
}
