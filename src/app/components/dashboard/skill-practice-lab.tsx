'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  LoaderCircle,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import { useDashboard } from './dashboard-provider';
import type { LearningSkillKey } from '@/data/dashboard-learning';

export type PracticeTask = {
  moduleSlug: string;
  moduleTitle: string;
  category: 'Kelas Persiapan' | 'Kelas Fundamental' | 'Kelas Penerapan & Ujian';
  pointsReward: number;
  instruction: string;
  sampleEnglish: string;
  sampleMeaning: string;
  tips: string[];
  questionPrompt?: string;
  options?: string[];
  correctOptionIndex?: number;
};

export function speakEnglishText(text: string, rate = 0.95) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = rate;
  window.speechSynthesis.speak(utterance);
}

export default function SkillPracticeLab({
  skillKey,
  badgeLabel,
  title,
  description,
  tasks,
  enableWritingBox = false,
  enableSlowAudio = false,
}: {
  skillKey: LearningSkillKey;
  badgeLabel: string;
  title: string;
  description: string;
  tasks: PracticeTask[];
  enableWritingBox?: boolean;
  enableSlowAudio?: boolean;
}) {
  const { modules, recordActivity } = useDashboard();
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [writingDrafts, setWritingDrafts] = useState<Record<string, string>>({});
  const [savingSlug, setSavingSlug] = useState<string | null>(null);
  const [feedbackBySlug, setFeedbackBySlug] = useState<Record<string, string>>({});

  const progressMap = new Map(modules.map((m) => [m.moduleSlug, m]));

  const handleCompleteTask = async (task: PracticeTask) => {
    if (task.options && typeof task.correctOptionIndex === 'number') {
      const chosen = selectedAnswers[task.moduleSlug];
      if (chosen === undefined) {
        setFeedbackBySlug((prev) => ({
          ...prev,
          [task.moduleSlug]: 'Pilih jawaban pemahaman terlebih dahulu sebelum menyelesaikan modul.',
        }));
        return;
      }
      if (chosen !== task.correctOptionIndex) {
        setFeedbackBySlug((prev) => ({
          ...prev,
          [task.moduleSlug]: 'Jawaban belum tepat. Periksa kembali teks/audio di atas lalu coba lagi.',
        }));
        return;
      }
    }

    if (enableWritingBox) {
      const words = (writingDrafts[task.moduleSlug] ?? '')
        .trim()
        .split(/\s+/)
        .filter(Boolean);
      if (words.length < 10) {
        setFeedbackBySlug((prev) => ({
          ...prev,
          [task.moduleSlug]: 'Tulis minimal 10 kata dalam bahasa Inggris sebelum menyelesaikan latihan.',
        }));
        return;
      }
    }

    setSavingSlug(task.moduleSlug);
    const result = await recordActivity({
      moduleSlug: task.moduleSlug,
      moduleTitle: task.moduleTitle,
      skillKey,
      category: task.category,
      progressPercent: 100,
      pointsReward: task.pointsReward,
    });
    setSavingSlug(null);

    setFeedbackBySlug((prev) => ({
      ...prev,
      [task.moduleSlug]:
        result.awardedPoints > 0
          ? `Hebat! Modul selesai, +${result.awardedPoints} Poin Belajar ditambahkan dan Radar Skill diperbarui.`
          : 'Modul tercatat selesai! Kamu sudah mengklaim poin untuk modul ini.',
    }));
  };

  return (
    <>
      <div className="dash-page-header">
        <div>
          <Link href="/dashboard/my-class" className="dash-inline-cta" style={{ marginBottom: '8px' }}>
            <ArrowLeft size={14} aria-hidden="true" /> Kembali ke All Learning
          </Link>
          <div>
            <span className="dash-eyebrow-mini">
              <Sparkles size={13} aria-hidden="true" /> {badgeLabel}
            </span>
          </div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <Link href="/dashboard/journey-lab" className="button button-outline">
          Lihat Radar di Journey Lab
        </Link>
      </div>

      <div style={{ display: 'grid', gap: '18px' }}>
        {tasks.map((task, idx) => {
          const saved = progressMap.get(task.moduleSlug);
          const isCompleted = saved?.status === 'completed';
          const feedback = feedbackBySlug[task.moduleSlug];
          const draft = writingDrafts[task.moduleSlug] ?? '';
          const wordCount = draft.trim() ? draft.trim().split(/\s+/).length : 0;

          return (
            <article key={task.moduleSlug} className="dash-card">
              <div className="dash-module-card-head" style={{ marginBottom: '10px' }}>
                <span className="dash-stage-tag">
                  Modul {idx + 1} · {task.category}
                </span>
                <span className="dash-points-pill">
                  <Trophy size={13} aria-hidden="true" /> +{task.pointsReward} Poin
                </span>
              </div>

              <h2 style={{ margin: '0 0 6px', color: 'var(--color-indigo)', fontSize: '20px' }}>
                {task.moduleTitle}
              </h2>
              <p style={{ margin: '0 0 14px', color: 'var(--color-ink-soft)', fontSize: '14px' }}>
                {task.instruction}
              </p>

              <div
                style={{
                  padding: '16px',
                  borderRadius: '14px',
                  border: '1px solid var(--color-line)',
                  background: 'var(--color-surface-soft)',
                  marginBottom: '14px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    marginBottom: '8px',
                  }}
                >
                  <strong style={{ color: 'var(--color-brand-dark)', fontSize: '13px' }}>
                    Materi Praktik (English)
                  </strong>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="dash-filter-pill"
                      onClick={() => speakEnglishText(task.sampleEnglish, 0.95)}
                    >
                      <Volume2 size={14} aria-hidden="true" style={{ display: 'inline', marginRight: '5px' }} />
                      Dengarkan Audio
                    </button>
                    {enableSlowAudio && (
                      <button
                        type="button"
                        className="dash-filter-pill"
                        onClick={() => speakEnglishText(task.sampleEnglish, 0.72)}
                      >
                        Audio Lambat (0.7x)
                      </button>
                    )}
                  </div>
                </div>
                <p style={{ margin: '0 0 8px', color: 'var(--color-indigo)', fontWeight: 600 }}>
                  “{task.sampleEnglish}”
                </p>
                <small style={{ color: 'var(--color-muted)' }}>
                  Arti / Konteks: {task.sampleMeaning}
                </small>
              </div>

              <ul className="dash-checklist" style={{ marginBottom: '14px' }}>
                {task.tips.map((tip) => (
                  <li key={tip}>
                    <CheckCircle2 size={15} aria-hidden="true" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>

              {task.options && (
                <fieldset
                  style={{
                    border: '1px solid var(--color-line)',
                    borderRadius: '12px',
                    padding: '14px',
                    marginBottom: '14px',
                  }}
                >
                  <legend style={{ fontWeight: 700, fontSize: '14px', color: 'var(--color-indigo)', padding: '0 6px' }}>
                    {task.questionPrompt ?? 'Cek Pemahaman'}
                  </legend>
                  <div style={{ display: 'grid', gap: '8px' }}>
                    {task.options.map((opt, optIdx) => (
                      <label
                        key={opt}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          cursor: 'pointer',
                          fontSize: '14px',
                        }}
                      >
                        <input
                          type="radio"
                          name={`q-${task.moduleSlug}`}
                          checked={selectedAnswers[task.moduleSlug] === optIdx}
                          onChange={() =>
                            setSelectedAnswers((prev) => ({
                              ...prev,
                              [task.moduleSlug]: optIdx,
                            }))
                          }
                        />
                        <span>{opt}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {enableWritingBox && (
                <div className="dash-field" style={{ marginBottom: '14px' }}>
                  <label htmlFor={`write-${task.moduleSlug}`}>
                    Tulis praktik Bahasa Inggrismu (minimal 10 kata · saat ini {wordCount} kata)
                  </label>
                  <textarea
                    id={`write-${task.moduleSlug}`}
                    rows={4}
                    value={draft}
                    onChange={(event) =>
                      setWritingDrafts((prev) => ({
                        ...prev,
                        [task.moduleSlug]: event.target.value,
                      }))
                    }
                    placeholder="Tulis kalimat atau paragraf Bahasa Inggrismu di sini..."
                  />
                </div>
              )}

              {feedback && (
                <p
                  className={`dash-feedback ${
                    feedback.startsWith('Hebat') || feedback.startsWith('Modul')
                      ? 'is-success'
                      : 'is-error'
                  }`}
                  style={{ marginBottom: '12px' }}
                  role="status"
                >
                  {feedback}
                </p>
              )}

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: isCompleted ? '#087c75' : 'var(--color-muted)' }}>
                  Status: {isCompleted ? 'Selesai (100%)' : 'Belum selesai'}
                </span>
                <button
                  type="button"
                  className="button button-small button-primary"
                  disabled={savingSlug === task.moduleSlug}
                  onClick={() => void handleCompleteTask(task)}
                >
                  {savingSlug === task.moduleSlug ? (
                    <>
                      <LoaderCircle size={15} className="animate-spin" aria-hidden="true" />
                      Menyimpan...
                    </>
                  ) : isCompleted ? (
                    'Perbarui Progres'
                  ) : (
                    `Selesaikan & Klaim +${task.pointsReward} Poin`
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
