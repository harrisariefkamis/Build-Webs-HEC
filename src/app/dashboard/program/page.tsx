'use client';

import Image from 'next/image';
import { useState } from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import {
  programCategories,
  programs,
  whatsappUrl,
  type ProgramCategory,
} from '@/data/site-content';

export default function DashboardProgramPage() {
  const [selectedCategory, setSelectedCategory] = useState<'all' | ProgramCategory>('all');

  const filtered =
    selectedCategory === 'all'
      ? programs
      : programs.filter((p) => p.category === selectedCategory);

  return (
    <>
      <div className="dash-page-header">
        <div>
          <span className="dash-eyebrow-mini">
            <Sparkles size={13} aria-hidden="true" /> PROGRAM HEC
          </span>
          <h1>Daftar Program Haliyora English Course</h1>
          <p>
            Pilih program pendampingan tutor untuk anak, remaja, dewasa, persiapan
            IELTS/TOEFL, kelas privat, hingga pelatihan korporat.
          </p>
        </div>
      </div>

      <div className="dash-filter-pills">
        <button
          type="button"
          className={`dash-filter-pill${selectedCategory === 'all' ? ' is-active' : ''}`}
          onClick={() => setSelectedCategory('all')}
        >
          Semua Program
        </button>
        {programCategories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            className={`dash-filter-pill${selectedCategory === cat.id ? ' is-active' : ''}`}
            onClick={() => setSelectedCategory(cat.id)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="dash-card-grid">
        {filtered.map((program) => (
          <article key={program.name} className="dash-module-card">
            <div>
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '150px',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  marginBottom: '12px',
                  background: 'var(--color-surface-soft)',
                }}
              >
                <Image
                  src={
                    program.image.startsWith('/class')
                      ? `/tutor-image${program.image}`
                      : program.image
                  }
                  alt={program.name}
                  fill
                  sizes="(max-width: 760px) 90vw, 30vw"
                  className="object-cover"
                />
              </div>
              <div className="dash-module-card-head" style={{ marginBottom: '6px' }}>
                <span className="dash-stage-tag">{program.format}</span>
                <small style={{ color: 'var(--color-muted)', fontWeight: 700 }}>
                  {program.outcome}
                </small>
              </div>
              <h2 style={{ margin: '0 0 4px', color: 'var(--color-indigo)', fontSize: '18px' }}>
                {program.name}
              </h2>
              <small style={{ display: 'block', color: 'var(--color-brand-dark)', marginBottom: '8px', fontWeight: 700 }}>
                {program.audience}
              </small>
              <p style={{ margin: 0, color: 'var(--color-ink-soft)', fontSize: '13px' }}>
                {program.description}
              </p>
            </div>
            <a
              href={whatsappUrl(
                `Halo Haliyora, saya ingin melihat detail dan jadwal program ${program.name} dari Dashboard.`,
              )}
              target="_blank"
              rel="noreferrer"
              className="button button-small button-primary"
            >
              Lihat program &amp; Konsultasi
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </article>
        ))}
      </div>
    </>
  );
}
