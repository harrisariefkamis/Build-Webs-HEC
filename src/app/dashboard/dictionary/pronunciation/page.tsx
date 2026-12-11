'use client';

import { useState } from 'react';
import { CheckCircle2, Mic, Trophy, Volume2 } from 'lucide-react';
import { useDashboard } from '@/app/components/dashboard/dashboard-provider';
import { speakEnglishText } from '@/app/components/dashboard/skill-practice-lab';
import { pronunciationDrills } from '@/data/dashboard-learning';

export default function DictionaryPronunciationPage() {
  const { recordActivity } = useDashboard();
  const [statusMsg, setStatusMsg] = useState('');
  const [saving, setSaving] = useState(false);

  const handleComplete = async () => {
    setSaving(true);
    const result = await recordActivity({
      moduleSlug: 'dictionary-pronunciation-ipa',
      moduleTitle: 'Dictionary: Pronunciation & Minimal Pairs',
      skillKey: 'pronunciation',
      category: 'Kelas Persiapan',
      progressPercent: 100,
      pointsReward: 20,
    });
    setSaving(false);
    setStatusMsg(
      result.awardedPoints > 0
        ? `Latihan Pronunciation selesai! +${result.awardedPoints} Poin Belajar & Radar Speaking diperbarui.`
        : 'Latihan Pronunciation sudah tercatat selesai pada akunmu.',
    );
  };

  return (
    <>
      <div className="dash-page-header">
        <div>
          <span className="dash-eyebrow-mini">
            <Mic size={13} aria-hidden="true" /> DICTIONARY · PRONUNCIATION
          </span>
          <h1>Panduan Fonetik &amp; Latihan Pelafalan</h1>
          <p>
            Bedakan bunyi yang sering tertukar dalam Bahasa Inggris menggunakan
            panduan posisi lidah &amp; pemutar audio langsung.
          </p>
        </div>
        <button
          type="button"
          className="button button-primary"
          disabled={saving}
          onClick={() => void handleComplete()}
        >
          <Trophy size={15} aria-hidden="true" />
          {saving ? 'Menyimpan...' : 'Selesaikan Latihan (+20 Poin)'}
        </button>
      </div>

      {statusMsg && (
        <p className="dash-feedback is-success" role="status">
          <CheckCircle2 size={14} aria-hidden="true" style={{ display: 'inline', marginRight: '6px' }} />
          {statusMsg}
        </p>
      )}

      <div style={{ display: 'grid', gap: '16px' }}>
        {pronunciationDrills.map((drill) => (
          <article key={drill.id} className="dash-card">
            <div className="dash-module-card-head" style={{ marginBottom: '8px' }}>
              <h2 style={{ margin: 0, color: 'var(--color-indigo)', fontSize: '19px' }}>
                {drill.focus}
              </h2>
              <span className="dash-stage-tag">{drill.ipa}</span>
            </div>
            <p style={{ margin: '0 0 14px', color: 'var(--color-ink-soft)', fontSize: '14px' }}>
              <strong>Tips artikulasi:</strong> {drill.tip}
            </p>
            <div className="dash-card-grid">
              {drill.pairs.map((pair) => {
                const cleanA = pair.wordA.split(' ')[0];
                const cleanB = pair.wordB.split(' ')[0];
                return (
                  <div
                    key={pair.wordA}
                    style={{
                      padding: '14px',
                      borderRadius: '13px',
                      border: '1px solid var(--color-line)',
                      background: 'var(--color-surface-soft)',
                      display: 'grid',
                      gap: '8px',
                    }}
                  >
                    <small style={{ color: 'var(--color-muted)' }}>{pair.note}</small>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      <button
                        type="button"
                        className="dash-filter-pill"
                        onClick={() => speakEnglishText(cleanA, 0.85)}
                      >
                        <Volume2 size={13} aria-hidden="true" style={{ display: 'inline', marginRight: '4px' }} />
                        {pair.wordA}
                      </button>
                      <button
                        type="button"
                        className="dash-filter-pill"
                        onClick={() => speakEnglishText(cleanB, 0.85)}
                      >
                        <Volume2 size={13} aria-hidden="true" style={{ display: 'inline', marginRight: '4px' }} />
                        {pair.wordB}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
