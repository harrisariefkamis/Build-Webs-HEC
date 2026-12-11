'use client';

import { useState } from 'react';
import { CheckCircle2, Clock, Trophy } from 'lucide-react';
import { useDashboard } from '@/app/components/dashboard/dashboard-provider';
import { dailyChallenges } from '@/data/dashboard-learning';

export default function DashboardChallengePage() {
  const { modules, recordActivity } = useDashboard();
  const [busySlug, setBusySlug] = useState<string | null>(null);
  const [notice, setNotice] = useState('');

  const completedSlugs = new Set(
    modules.filter((m) => m.status === 'completed').map((m) => m.moduleSlug),
  );

  const handleClaim = async (slug: string, title: string, skillKey: (typeof dailyChallenges)[number]['skillKey'], pointsReward: number) => {
    setBusySlug(slug);
    const result = await recordActivity({
      moduleSlug: slug,
      moduleTitle: title,
      skillKey,
      category: 'Kelas Persiapan',
      progressPercent: 100,
      pointsReward,
    });
    setBusySlug(null);
    setNotice(
      result.awardedPoints > 0
        ? `Challenge selesai! +${result.awardedPoints} Poin Belajar ditambahkan ke akunmu.`
        : 'Challenge ini sudah pernah diselesaikan pada akunmu.',
    );
  };

  return (
    <>
      <div className="dash-page-header">
        <div>
          <span className="dash-eyebrow-mini">
            <Trophy size={13} aria-hidden="true" /> CHALLENGE HARIAN
          </span>
          <h1>Tantangan Belajar Bahasa Inggris</h1>
          <p>
            Selesaikan tantangan singkat harian dan mingguan untuk menambah Poin
            Belajar serta memperkuat konsistensi belajar.
          </p>
        </div>
      </div>

      {notice && (
        <p className="dash-feedback is-success" role="status">
          {notice}
        </p>
      )}

      <div className="dash-card-grid">
        {dailyChallenges.map((challenge) => {
          const done = completedSlugs.has(challenge.slug);
          return (
            <article key={challenge.slug} className="dash-module-card">
              <div>
                <div className="dash-module-card-head" style={{ marginBottom: '10px' }}>
                  <span className="dash-points-pill">
                    <Trophy size={13} aria-hidden="true" /> +{challenge.rewardPoints} Poin
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--color-muted)' }}>
                    <Clock size={12} aria-hidden="true" style={{ display: 'inline' }} />{' '}
                    {challenge.duration}
                  </span>
                </div>
                <h2 style={{ margin: '0 0 6px', color: 'var(--color-indigo)', fontSize: '18px' }}>
                  {challenge.title}
                </h2>
                <p style={{ margin: 0, color: 'var(--color-ink-soft)', fontSize: '14px' }}>
                  {challenge.description}
                </p>
              </div>
              <button
                type="button"
                className={`button button-small ${done ? 'button-outline' : 'button-primary'}`}
                disabled={busySlug === challenge.slug || done}
                onClick={() =>
                  void handleClaim(
                    challenge.slug,
                    challenge.title,
                    challenge.skillKey,
                    challenge.rewardPoints,
                  )
                }
              >
                {done ? (
                  <>
                    <CheckCircle2 size={15} aria-hidden="true" /> Selesai
                  </>
                ) : busySlug === challenge.slug ? (
                  'Memproses...'
                ) : (
                  `Mulai & Klaim +${challenge.rewardPoints} Poin`
                )}
              </button>
            </article>
          );
        })}
      </div>
    </>
  );
}
