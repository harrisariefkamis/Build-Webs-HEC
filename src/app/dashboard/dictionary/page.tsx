'use client';

import Link from 'next/link';
import { ArrowRight, BookOpen, Mic, Sparkles, Volume2 } from 'lucide-react';
import { grammarTopics, pronunciationDrills, vocabularyEntries } from '@/data/dashboard-learning';
import { speakEnglishText } from '@/app/components/dashboard/skill-practice-lab';

export default function DictionaryOverviewPage() {
  return (
    <>
      <div className="dash-page-header">
        <div>
          <span className="dash-eyebrow-mini">
            <BookOpen size={13} aria-hidden="true" /> DICTIONARY HEC
          </span>
          <h1>Kamus &amp; Referensi Bahasa Inggris</h1>
          <p>
            Jelajahi kosakata harian &amp; akademik, panduan pelafalan fonetik (IPA),
            serta rumus tata bahasa praktis dalam satu tempat.
          </p>
        </div>
      </div>

      <section className="dash-hero-cards" aria-label="Kategori Dictionary">
        <article className="dash-mascot-card">
          <div className="dash-mascot-card-top">
            <span className="dash-eyebrow-mini">KOSAKATA</span>
            <h2>Vocabulary ({vocabularyEntries.length} Kata Inti)</h2>
            <p>
              Pelajari arti, contoh kalimat, dan dengarkan pelafalan bahasa Inggris
              untuk percakapan harian, bisnis, dan IELTS.
            </p>
          </div>
          <Link href="/dashboard/dictionary/vocabulary" className="button button-small button-primary">
            Buka Vocabulary <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </article>

        <article className="dash-mascot-card">
          <div className="dash-mascot-card-top">
            <span className="dash-eyebrow-mini">PELAFALAN</span>
            <h2>Pronunciation ({pronunciationDrills.length} Fokus)</h2>
            <p>
              Latih pasangan kata minimal pairs (/θ/ vs /t/, /iː/ vs /ɪ/) dengan
              audio langsung.
            </p>
          </div>
          <Link href="/dashboard/dictionary/pronunciation" className="button button-small button-primary">
            Buka Pronunciation <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </article>

        <article className="dash-mascot-card">
          <div className="dash-mascot-card-top">
            <span className="dash-eyebrow-mini">TATA BAHASA</span>
            <h2>Grammar ({grammarTopics.length} Topik)</h2>
            <p>
              Ringkasan rumus tenses utama beserta fungsi dan contoh kalimat siap
              pakai.
            </p>
          </div>
          <Link href="/dashboard/dictionary/grammar" className="button button-small button-primary">
            Buka Grammar <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </article>
      </section>

      <section className="dash-card" aria-labelledby="dict-quick-preview">
        <div className="dash-page-header" style={{ marginBottom: '14px' }}>
          <div>
            <span className="dash-eyebrow-mini">
              <Sparkles size={13} aria-hidden="true" /> WORD OF THE DAY
            </span>
            <h2 id="dict-quick-preview" style={{ margin: '6px 0 0', color: 'var(--color-indigo)' }}>
              Pratinjau Kosakata Pilihan
            </h2>
          </div>
        </div>
        <div className="dash-card-grid">
          {vocabularyEntries.slice(0, 3).map((item) => (
            <article key={item.id} className="dash-module-card">
              <div>
                <div className="dash-module-card-head">
                  <strong style={{ color: 'var(--color-indigo)', fontSize: '18px' }}>
                    {item.word}
                  </strong>
                  <button
                    type="button"
                    className="dash-filter-pill"
                    aria-label={`Dengarkan ${item.word}`}
                    onClick={() => speakEnglishText(item.word)}
                  >
                    <Volume2 size={14} aria-hidden="true" />
                  </button>
                </div>
                <small style={{ color: 'var(--color-brand-dark)', fontWeight: 700 }}>
                  {item.phonetic} · {item.partOfSpeech}
                </small>
                <p style={{ margin: '8px 0 6px', fontSize: '14px' }}>{item.meaningId}</p>
                <small style={{ color: 'var(--color-muted)' }}>“{item.exampleEn}”</small>
              </div>
              <Link href="/dashboard/dictionary/vocabulary" className="dash-inline-cta">
                <Mic size={14} aria-hidden="true" /> Latih selengkapnya
              </Link>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
