'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { useDashboard } from '@/app/components/dashboard/dashboard-provider';
import { quizQuestions } from '@/data/dashboard-learning';

export default function QuizPage() {
  const { recordActivity } = useDashboard();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [awardMessage, setAwardMessage] = useState('');

  const correctCount = quizQuestions.filter(
    (q) => answers[q.id] === q.correctIndex,
  ).length;
  const scorePercent = Math.round((correctCount / quizQuestions.length) * 100);
  const allAnswered = quizQuestions.every((q) => answers[q.id] !== undefined);

  const handleSubmitQuiz = async () => {
    if (!allAnswered) return;
    setSubmitted(true);
    setSaving(true);
    const result = await recordActivity({
      moduleSlug: 'english-mastery-quiz',
      moduleTitle: 'HEC Weekly Mastery Quiz',
      skillKey: 'quiz',
      category: 'Kelas Penerapan & Ujian',
      progressPercent: scorePercent >= 50 ? 100 : Math.max(50, scorePercent),
      pointsReward: 45,
    });
    setSaving(false);
    setAwardMessage(
      scorePercent >= 50
        ? result.awardedPoints > 0
          ? `Selamat! Skor ${scorePercent}% — +${result.awardedPoints} Poin Belajar ditambahkan!`
          : `Skor kamu ${scorePercent}%! Poin kuis untuk modul ini sudah tercatat di akunmu.`
        : `Skor kamu ${scorePercent}%. Ulangi kuis hingga minimal 50% untuk membuka hadiah +45 Poin Belajar.`,
    );
  };

  const handleReset = () => {
    setAnswers({});
    setSubmitted(false);
    setAwardMessage('');
  };

  return (
    <>
      <div className="dash-page-header">
        <div>
          <span className="dash-eyebrow-mini">
            <Sparkles size={13} aria-hidden="true" /> MY CLASS · QUIZ
          </span>
          <h1>HEC Weekly Mastery Quiz</h1>
          <p>
            Jawab {quizQuestions.length} pertanyaan evaluasi Grammar, Vocabulary,
            dan Korespondensi untuk meraih +45 Poin Belajar.
          </p>
        </div>
        <Link href="/dashboard/account/points" className="button button-outline">
          Lihat Poin Saya
        </Link>
      </div>

      <div style={{ display: 'grid', gap: '16px' }}>
        {quizQuestions.map((question, idx) => {
          const chosen = answers[question.id];
          const isCorrect = chosen === question.correctIndex;
          return (
            <article key={question.id} className="dash-card">
              <div className="dash-module-card-head" style={{ marginBottom: '10px' }}>
                <span className="dash-stage-tag">Pertanyaan {idx + 1}</span>
                {submitted && (
                  <span
                    className={`dash-tier-pill ${isCorrect ? 'is-free' : 'is-member'}`}
                  >
                    {isCorrect ? 'Benar' : 'Perlu Review'}
                  </span>
                )}
              </div>
              <h2
                style={{
                  margin: '0 0 12px',
                  color: 'var(--color-indigo)',
                  fontSize: '17px',
                }}
              >
                {question.prompt}
              </h2>
              <div style={{ display: 'grid', gap: '8px' }}>
                {question.options.map((opt, optIdx) => (
                  <label
                    key={opt}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      border: '1px solid var(--color-line)',
                      background:
                        chosen === optIdx ? 'var(--color-brand-soft)' : '#fff',
                      cursor: submitted ? 'default' : 'pointer',
                      fontSize: '14px',
                    }}
                  >
                    <input
                      type="radio"
                      name={question.id}
                      disabled={submitted}
                      checked={chosen === optIdx}
                      onChange={() =>
                        setAnswers((prev) => ({ ...prev, [question.id]: optIdx }))
                      }
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
              {submitted && (
                <p
                  style={{
                    margin: '12px 0 0',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    background: 'var(--color-surface-soft)',
                    fontSize: '13px',
                    color: 'var(--color-ink-soft)',
                  }}
                >
                  <CheckCircle2
                    size={14}
                    aria-hidden="true"
                    style={{ display: 'inline', marginRight: '6px', color: '#087c75' }}
                  />
                  {question.explanation}
                </p>
              )}
            </article>
          );
        })}
      </div>

      {awardMessage && (
        <div
          className={`dash-feedback ${scorePercent >= 50 ? 'is-success' : 'is-error'}`}
          role="status"
        >
          {awardMessage}
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
        {!submitted ? (
          <button
            type="button"
            className="button button-primary"
            disabled={!allAnswered || saving}
            onClick={() => void handleSubmitQuiz()}
          >
            <Trophy size={16} aria-hidden="true" />
            {saving ? 'Menghitung Skor...' : 'Kirim Jawaban Quiz'}
          </button>
        ) : (
          <>
            <button
              type="button"
              className="button button-outline"
              onClick={handleReset}
            >
              <RotateCcw size={15} aria-hidden="true" /> Coba Ulangi Quiz
            </button>
            <Link href="/dashboard/journey-lab" className="button button-primary">
              Cek Journey Lab <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </>
        )}
      </div>
    </>
  );
}
