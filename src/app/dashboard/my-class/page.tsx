'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useMemo, useState } from 'react';
import { ArrowRight, Clock, GraduationCap, Layers } from 'lucide-react';
import { useDashboard } from '@/app/components/dashboard/dashboard-provider';
import {
  learningModules,
  type LearningSkillKey,
} from '@/data/dashboard-learning';

const filterOptions: { key: 'all' | LearningSkillKey; label: string }[] = [
  { key: 'all', label: 'All Learning' },
  { key: 'speaking', label: 'Speaking' },
  { key: 'reading', label: 'Reading' },
  { key: 'writing', label: 'Writing' },
  { key: 'listening', label: 'Listening' },
  { key: 'practice', label: 'Practice' },
  { key: 'quiz', label: 'Quiz' },
];

const sections: (
  | 'Kelas Persiapan'
  | 'Kelas Fundamental'
  | 'Kelas Penerapan & Ujian'
)[] = ['Kelas Persiapan', 'Kelas Fundamental', 'Kelas Penerapan & Ujian'];

function MyClassCatalogInner() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const { modules: progressList } = useDashboard();
  const [selectedSkill, setSelectedSkill] = useState<'all' | LearningSkillKey>('all');
  const [query, setQuery] = useState(initialQuery);

  const progressMap = useMemo(
    () => new Map(progressList.map((m) => [m.moduleSlug, m])),
    [progressList],
  );

  const filteredModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    return learningModules.filter((mod) => {
      if (selectedSkill !== 'all' && mod.skillKey !== selectedSkill) return false;
      if (!q) return true;
      return (
        mod.title.toLowerCase().includes(q) ||
        mod.subtitle.toLowerCase().includes(q) ||
        mod.skillKey.toLowerCase().includes(q)
      );
    });
  }, [query, selectedSkill]);

  return (
    <>
      <div className="dash-page-header">
        <div>
          <span className="dash-eyebrow-mini">
            <GraduationCap size={14} aria-hidden="true" /> MY CLASS · ALL LEARNING
          </span>
          <h1>Semua Modul Belajar Bahasa Inggris</h1>
          <p>
            Pilih modul Speaking, Reading, Writing, Listening, Practice, atau Quiz.
            Setiap modul yang diselesaikan otomatis memperbarui Radar Skill &amp; Poin
            Belajar.
          </p>
        </div>
        <Link href="/dashboard/journey-lab" className="button button-outline">
          Lihat Progres Radar
        </Link>
      </div>

      <section className="dash-card" aria-label="Filter modul belajar">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div className="dash-filter-pills">
            {filterOptions.map((option) => (
              <button
                key={option.key}
                type="button"
                className={`dash-filter-pill${
                  selectedSkill === option.key ? ' is-active' : ''
                }`}
                onClick={() => setSelectedSkill(option.key)}
              >
                {option.label}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter judul modul..."
            aria-label="Filter judul modul"
            style={{
              minHeight: '38px',
              padding: '6px 12px',
              border: '1px solid var(--color-line)',
              borderRadius: '999px',
              minWidth: '210px',
            }}
          />
        </div>
      </section>

      {sections.map((sectionName) => {
        const items = filteredModules.filter((m) => m.category === sectionName);
        if (items.length === 0) return null;

        return (
          <section key={sectionName} aria-label={sectionName}>
            <h2
              style={{
                margin: '0 0 14px',
                color: 'var(--color-indigo)',
                fontSize: '20px',
              }}
            >
              {sectionName}
            </h2>
            <div className="dash-card-grid">
              {items.map((mod) => {
                const progress = progressMap.get(mod.slug)?.progressPercent ?? 0;
                return (
                  <article key={mod.slug} className="dash-module-card">
                    <div>
                      <div className="dash-module-card-head" style={{ marginBottom: '12px' }}>
                        <span
                          className={`dash-tier-pill ${
                            mod.tier === 'GRATIS' ? 'is-free' : 'is-member'
                          }`}
                        >
                          {mod.tier}
                        </span>
                        <span className="dash-stage-tag">
                          +{mod.pointsReward} Poin
                        </span>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '12px',
                          marginBottom: '10px',
                        }}
                      >
                        <Image
                          src={mod.image}
                          alt=""
                          width={52}
                          height={52}
                          style={{ objectFit: 'contain', borderRadius: '10px' }}
                        />
                        <h3
                          style={{
                            margin: 0,
                            color: 'var(--color-indigo)',
                            fontSize: '16px',
                            lineHeight: 1.3,
                          }}
                        >
                          {mod.title}
                        </h3>
                      </div>
                      <p
                        style={{
                          margin: '0 0 12px',
                          color: 'var(--color-ink-soft)',
                          fontSize: '13px',
                        }}
                      >
                        {mod.subtitle}
                      </p>
                      <div className="dash-module-meta">
                        <span>
                          <Layers size={13} aria-hidden="true" style={{ display: 'inline' }} />{' '}
                          {mod.chapters} Bab · {mod.subChapters} Sub-bab
                        </span>
                        <span>
                          <Clock size={13} aria-hidden="true" style={{ display: 'inline' }} />{' '}
                          ±{mod.estimatedMinutes} mnt
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gap: '8px' }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: '12px',
                          color: 'var(--color-muted)',
                        }}
                      >
                        <span>Progres</span>
                        <strong>{progress}%</strong>
                      </div>
                      <div className="dash-progress-track" aria-hidden="true">
                        <div
                          className="dash-progress-fill"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <Link href={mod.href} className="button button-small button-primary">
                        Mulai <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}

      {filteredModules.length === 0 && (
        <div className="dash-card">
          <p style={{ margin: 0, color: 'var(--color-muted)' }}>
            Modul yang dicari tidak ditemukan. Coba ubah kata kunci atau filter skill.
          </p>
        </div>
      )}
    </>
  );
}

export default function MyClassPage() {
  return (
    <Suspense fallback={<div className="dash-card">Memuat modul kelas...</div>}>
      <MyClassCatalogInner />
    </Suspense>
  );
}
