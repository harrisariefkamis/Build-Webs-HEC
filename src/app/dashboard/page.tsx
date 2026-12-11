'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  Check,
  Compass,
  Flame,
  GraduationCap,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useDashboard } from '@/app/components/dashboard/dashboard-provider';
import SkillModuleRadar from '@/app/components/dashboard/skill-module-radar';
import { learningModules, radarSkillMeta } from '@/data/dashboard-learning';

export default function DashboardHomepage() {
  const { user, totalPoints, currentStreak, skills, modules, certificates } =
    useDashboard();

  const completedCount = modules.filter((m) => m.status === 'completed').length;
  const topSkill = [...skills].sort((a, b) => b.score - a.score)[0];
  const latestModule = modules[0];

  return (
    <>
      <section className="dash-welcome-banner" aria-labelledby="dash-home-title">
        <div className="dash-welcome-mascot-wrap">
          <div className="dash-mascot-ring">
            <Image
              src="/icon-logo-H.png"
              alt="Maskot Haiya Haliyora English Course"
              width={74}
              height={74}
              priority
            />
          </div>
          <div>
            <span className="dash-mascot-speech">
              Hai {user.fullName.split(' ')[0]}! Yuk latihan Bahasa Inggris hari ini!
            </span>
            <h1 id="dash-home-title">Selamat datang di HEC Online Dashboard</h1>
            <p>
              Belajar terarah, praktik aktif Speaking–Listening–Reading–Writing, dan
              pantau progresmu otomatis di Journey Lab.
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <Link href="/dashboard/my-class" className="button button-primary">
            Mulai Belajar <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link href="/dashboard/journey-lab" className="button button-outline">
            Lihat detail Journey Lab
          </Link>
        </div>
      </section>

      <section className="dash-kpi-grid" aria-label="Ringkasan progres belajar">
        <article className="dash-kpi-card">
          <span>Poin Belajar / Skor</span>
          <strong>{totalPoints}</strong>
          <small>
            <Trophy size={13} aria-hidden="true" style={{ display: 'inline' }} /> Tukar
            &amp; kumpulkan dari modul
          </small>
        </article>
        <article className="dash-kpi-card">
          <span>Modul Selesai</span>
          <strong>
            {completedCount}/{learningModules.length}
          </strong>
          <small>
            <GraduationCap size={13} aria-hidden="true" style={{ display: 'inline' }} />{' '}
            Semua kelas online HEC
          </small>
        </article>
        <article className="dash-kpi-card">
          <span>Skill Tertinggi</span>
          <strong>{radarSkillMeta[topSkill.skillKey].label}</strong>
          <small>
            Level L{topSkill.levelStage} · Skor {topSkill.score}%
          </small>
        </article>
        <article className="dash-kpi-card">
          <span>Sertifikat &amp; Streak</span>
          <strong>
            {certificates.length} · {currentStreak}h
          </strong>
          <small>
            <Flame size={13} aria-hidden="true" style={{ display: 'inline' }} />{' '}
            Konsistensi belajar aktif
          </small>
        </article>
      </section>

      <section className="dash-hero-cards" aria-label="Menu utama dashboard">
        <article className="dash-mascot-card">
          <div className="dash-mascot-card-top">
            <div className="dash-mascot-avatar-circle">
              <Image
                src="/icon-logo-H.png"
                alt="Maskot Haiya"
                width={58}
                height={58}
              />
            </div>
            <span className="dash-eyebrow-mini">MY CLASS &amp; LATIHAN</span>
            <h2>Halo! Aku Haiya</h2>
            <p>
              Teman belajarmu untuk latihan praktik Bahasa Inggris interaktif dari nol
              hingga mahir.
            </p>
            <ul className="dash-checklist">
              <li>
                <Check size={15} aria-hidden="true" />
                Latihan Speaking, Reading, Writing &amp; Listening
              </li>
              <li>
                <Check size={15} aria-hidden="true" />
                Dictionary Vocabulary, Pronunciation &amp; Grammar
              </li>
              <li>
                <Check size={15} aria-hidden="true" />
                Quiz interaktif berhadiah Poin Belajar
              </li>
            </ul>
          </div>
          <Link href="/dashboard/my-class" className="button button-primary">
            Klik disini <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </article>

        <article className="dash-mascot-card">
          <div className="dash-mascot-card-top">
            <div className="dash-mascot-avatar-circle">
              <Compass size={32} color="#087c75" aria-hidden="true" />
            </div>
            <span className="dash-eyebrow-mini">JOURNEY LAB</span>
            <h2>Radar &amp; Analisis Belajar</h2>
            <p>
              Tracking otomatis pencapaian Speaking, Reading, Writing, dan Listening
              dari L1 hingga L5.
            </p>
            <ul className="dash-checklist">
              <li>
                <Check size={15} aria-hidden="true" />
                User Learning Skill Module Radar real-time
              </li>
              <li>
                <Check size={15} aria-hidden="true" />
                Riwayat modul terakhir: {latestModule ? latestModule.moduleTitle : 'Siap dimulai'}
              </li>
              <li>
                <Check size={15} aria-hidden="true" />
                Sertifikat otomatis setiap milestone skill
              </li>
            </ul>
          </div>
          <Link href="/dashboard/journey-lab" className="button button-outline">
            Lihat detail <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </article>

        <article className="dash-mascot-card">
          <div className="dash-mascot-card-top">
            <div className="dash-mascot-avatar-circle">
              <Sparkles size={32} color="#b58500" aria-hidden="true" />
            </div>
            <span className="dash-eyebrow-mini">PROGRAM &amp; CHALLENGE</span>
            <h2>Program Kelas &amp; Tantangan</h2>
            <p>
              Jelajahi program belajar bersama tutor HEC atau selesaikan tantangan
              harian untuk bonus poin.
            </p>
            <ul className="dash-checklist">
              <li>
                <Check size={15} aria-hidden="true" />
                General English, IELTS/TOEFL, Privat &amp; Korporat
              </li>
              <li>
                <Check size={15} aria-hidden="true" />
                Challenge harian &amp; klaim Voucher Belajar
              </li>
              <li>
                <Check size={15} aria-hidden="true" />
                Promo resmi HEC52 untuk member aktif
              </li>
            </ul>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <Link
              href="/dashboard/program"
              className="button button-outline"
              style={{ flex: '1 1 130px' }}
            >
              Lihat program
            </Link>
            <Link
              href="/dashboard/challenge"
              className="button button-primary"
              style={{ flex: '1 1 110px' }}
            >
              Mulai <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </article>
      </section>

      <section className="dash-card" aria-labelledby="home-radar-heading">
        <div
          className="dash-page-header"
          style={{ marginBottom: '18px' }}
        >
          <div>
            <span className="dash-eyebrow-mini">
              <Award size={14} aria-hidden="true" /> USER LEARNING SKILL MODULE RADAR
            </span>
            <h2 id="home-radar-heading" style={{ margin: '6px 0 0', color: 'var(--color-indigo)' }}>
              Peta Kemampuan Bahasa Inggrismu
            </h2>
          </div>
          <Link href="/dashboard/journey-lab" className="dash-inline-cta">
            Buka analisis lengkap <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
        <SkillModuleRadar skills={skills} compact />
      </section>
    </>
  );
}
