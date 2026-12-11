'use client';

import SkillPracticeLab, {
  type PracticeTask,
} from '@/app/components/dashboard/skill-practice-lab';

const practiceTasks: PracticeTask[] = [
  {
    moduleSlug: 'integrated-practice-sprint',
    moduleTitle: 'Integrated Practice Arena',
    category: 'Kelas Penerapan & Ujian',
    pointsReward: 40,
    instruction:
      'Gabungkan skill Reading, Listening, dan Writing dalam satu simulasi skenario situasi nyata.',
    sampleEnglish:
      'Hi mentor! I finished reviewing the vocabulary list for presentation skills and I am ready for tomorrow’s group speaking practice at 4 PM.',
    sampleMeaning:
      'Halo mentor! Saya sudah selesai meninjau daftar kosakata presentasi dan siap untuk latihan speaking kelompok besok pukul 16.00.',
    tips: [
      'Dengarkan audio untuk melatih pelafalan frase "presentation skills".',
      'Tulis ringkasan singkat kesiapan belajarmu minimal 10 kata di kotak praktik.',
    ],
    questionPrompt: 'Apa kesiapan yang disampaikan peserta kepada mentor?',
    options: [
      'Ingin membatalkan kelas besok.',
      'Sudah meninjau kosakata presentasi dan siap latihan speaking besok pukul 4 sore.',
      'Meminta jadwal ujian bulan depan.',
    ],
    correctOptionIndex: 1,
  },
];

export default function IntegratedPracticePage() {
  return (
    <SkillPracticeLab
      skillKey="practice"
      badgeLabel="MY CLASS · PRACTICE ARENA"
      title="Simulasi Practice Terpadu"
      description="Uji ketangkasan komunikasi Bahasa Inggrismu dengan menggabungkan pemahaman audio, bacaan, dan menulis."
      tasks={practiceTasks}
      enableWritingBox
      enableSlowAudio
    />
  );
}
