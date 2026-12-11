'use client';

import { useState } from 'react';
import { BookOpen, CheckCircle2, Trophy, Volume2 } from 'lucide-react';
import { useDashboard } from '@/app/components/dashboard/dashboard-provider';
import { speakEnglishText } from '@/app/components/dashboard/skill-practice-lab';
import { vocabularyEntries } from '@/data/dashboard-learning';

export default function DictionaryVocabularyPage() {
  const { recordActivity } = useDashboard();
  const [category, setCategory] = useState<'All' | 'Daily' | 'Business' | 'Academic'>('All');
  const [query, setQuery] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = vocabularyEntries.filter((entry) => {
    if (category !== 'All' && entry.category !== category) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      entry.word.toLowerCase().includes(q) ||
      entry.meaningId.toLowerCase().includes(q)
    );
  });

  const handleMarkStudied = async () => {
    setSaving(true);
    const result = await recordActivity({
      moduleSlug: 'dictionary-vocabulary-core',
      moduleTitle: 'Dictionary: Core Vocabulary Mastery',
      skillKey: 'vocabulary',
      category: 'Kelas Persiapan',
      progressPercent: 100,
      pointsReward: 20,
    });
    setSaving(false);
    setStatusMsg(
      result.awardedPoints > 0
        ? `Kosakata ditandai dipelajari! +${result.awardedPoints} Poin Belajar & Radar Reading diperbarui.`
        : 'Modul kosakata sudah tercatat selesai di akunmu.',
    );
  };

  return (
    <>
      <div className="dash-page-header">
        <div>
          <span className="dash-eyebrow-mini">
            <BookOpen size={13} aria-hidden="true" /> DICTIONARY · VOCABULARY
          </span>
          <h1>Kosakata Harian, Bisnis &amp; Akademik</h1>
          <p>
            Dengarkan pengucapan setiap kata dan pahami penggunaannya dalam kalimat
            nyata.
          </p>
        </div>
        <button
          type="button"
          className="button button-primary"
          disabled={saving}
          onClick={() => void handleMarkStudied()}
        >
          <Trophy size={15} aria-hidden="true" />
          {saving ? 'Menyimpan...' : 'Selesaikan Sesi (+20 Poin)'}
        </button>
      </div>

      {statusMsg && (
        <p className="dash-feedback is-success" role="status">
          <CheckCircle2 size={14} aria-hidden="true" style={{ display: 'inline', marginRight: '6px' }} />
          {statusMsg}
        </p>
      )}

      <section className="dash-card" aria-label="Filter kosakata">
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
            {(['All', 'Daily', 'Business', 'Academic'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                className={`dash-filter-pill${category === cat ? ' is-active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari kata atau arti..."
            aria-label="Cari kosakata"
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

      <div className="dash-card-grid">
        {filtered.map((item) => (
          <article key={item.id} className="dash-module-card">
            <div>
              <div className="dash-module-card-head" style={{ marginBottom: '8px' }}>
                <span className="dash-stage-tag">{item.category}</span>
                <button
                  type="button"
                  className="dash-filter-pill"
                  aria-label={`Putar pengucapan ${item.word}`}
                  onClick={() => speakEnglishText(item.word)}
                >
                  <Volume2 size={14} aria-hidden="true" />
                </button>
              </div>
              <h2 style={{ margin: '0 0 2px', color: 'var(--color-indigo)', fontSize: '20px' }}>
                {item.word}
              </h2>
              <small style={{ color: 'var(--color-brand-dark)', fontWeight: 700 }}>
                {item.phonetic} · {item.partOfSpeech}
              </small>
              <p style={{ margin: '10px 0 8px', fontSize: '14px', color: 'var(--color-ink)' }}>
                {item.meaningId}
              </p>
              <div
                style={{
                  padding: '10px',
                  borderRadius: '10px',
                  background: 'var(--color-surface-soft)',
                  fontSize: '13px',
                }}
              >
                <strong style={{ display: 'block', color: 'var(--color-indigo)' }}>
                  “{item.exampleEn}”
                </strong>
                <small style={{ color: 'var(--color-muted)' }}>{item.exampleId}</small>
              </div>
            </div>
            <button
              type="button"
              className="button button-small button-outline"
              onClick={() => speakEnglishText(item.exampleEn)}
            >
              <Volume2 size={14} aria-hidden="true" /> Dengarkan Contoh Kalimat
            </button>
          </article>
        ))}
      </div>
    </>
  );
}
