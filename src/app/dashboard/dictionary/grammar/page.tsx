'use client';

import { useState } from 'react';
import { BookOpen, CheckCircle2, Trophy, Volume2 } from 'lucide-react';
import { useDashboard } from '@/app/components/dashboard/dashboard-provider';
import { speakEnglishText } from '@/app/components/dashboard/skill-practice-lab';
import { grammarTopics } from '@/data/dashboard-learning';

export default function DictionaryGrammarPage() {
  const { recordActivity } = useDashboard();
  const [statusMsg, setStatusMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const handleComplete = async () => {
    setSaving(true);
    const result = await recordActivity({
      moduleSlug: 'dictionary-grammar-tenses',
      moduleTitle: 'Dictionary: Practical Grammar & Tenses',
      skillKey: 'grammar',
      category: 'Kelas Fundamental',
      progressPercent: 100,
      pointsReward: 20,
    });
    setSaving(false);
    setStatusMsg(
      result.awardedPoints > 0
        ? `Referensi Grammar selesai dipelajari! +${result.awardedPoints} Poin Belajar & Radar Writing diperbarui.`
        : 'Modul Grammar sudah tercatat selesai pada akunmu.',
    );
  };

  return (
    <>
      <div className="dash-page-header">
        <div>
          <span className="dash-eyebrow-mini">
            <BookOpen size={13} aria-hidden="true" /> DICTIONARY · GRAMMAR
          </span>
          <h1>Referensi Tata Bahasa &amp; Rumus Tenses</h1>
          <p>
            Pahami pola kalimat inti untuk komunikasi lisan maupun tulisan tanpa
            menghafal secara kaku.
          </p>
        </div>
        <button
          type="button"
          className="button button-primary"
          disabled={saving}
          onClick={() => void handleComplete()}
        >
          <Trophy size={15} aria-hidden="true" />
          {saving ? 'Menyimpan...' : 'Tandai Selesai (+20 Poin)'}
        </button>
      </div>

      {statusMsg && (
        <p className="dash-feedback is-success" role="status">
          <CheckCircle2 size={14} aria-hidden="true" style={{ display: 'inline', marginRight: '6px' }} />
          {statusMsg}
        </p>
      )}

      <div className="dash-card-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))' }}>
        {grammarTopics.map((topic) => (
          <article key={topic.id} className="dash-module-card">
            <div>
              <div className="dash-module-card-head" style={{ marginBottom: '10px' }}>
                <span className="dash-stage-tag">{topic.level}</span>
              </div>
              <h2 style={{ margin: '0 0 8px', color: 'var(--color-indigo)', fontSize: '18px' }}>
                {topic.title}
              </h2>
              <p
                style={{
                  margin: '0 0 10px',
                  padding: '9px 12px',
                  borderRadius: '10px',
                  background: 'var(--color-brand-soft)',
                  color: 'var(--color-brand-dark)',
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: '13px',
                  fontWeight: 700,
                }}
              >
                {topic.formula}
              </p>
              <p style={{ margin: '0 0 12px', fontSize: '14px', color: 'var(--color-ink-soft)' }}>
                {topic.usage}
              </p>
              <div style={{ display: 'grid', gap: '8px' }}>
                {topic.examples.map((ex) => (
                  <div
                    key={ex}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      padding: '8px 10px',
                      borderRadius: '9px',
                      background: 'var(--color-surface-soft)',
                      fontSize: '13px',
                    }}
                  >
                    <span>“{ex}”</span>
                    <button
                      type="button"
                      className="dash-filter-pill"
                      aria-label={`Putar kalimat ${ex}`}
                      onClick={() => speakEnglishText(ex)}
                    >
                      <Volume2 size={13} aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
