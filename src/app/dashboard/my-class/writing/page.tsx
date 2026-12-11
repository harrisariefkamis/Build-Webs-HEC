'use client';

import SkillPracticeLab, {
  type PracticeTask,
} from '@/app/components/dashboard/skill-practice-lab';

const writingTasks: PracticeTask[] = [
  {
    moduleSlug: 'writing-professional-email',
    moduleTitle: 'Writing Lab: Structured Sentences & Email',
    category: 'Kelas Fundamental',
    pointsReward: 30,
    instruction:
      'Pelajari struktur email singkat yang sopan, lalu tulis minimal 10 kata perkenalan atau permohonan jadwal kelas dalam Bahasa Inggris.',
    sampleEnglish:
      'Dear Tutor Team, I hope this message finds you well. I would like to schedule an online speaking consultation this Friday afternoon. Best regards, Nadia.',
    sampleMeaning:
      'Yth. Tim Tutor, semoga kabar Anda baik. Saya ingin menjadwalkan konsultasi speaking online pada Jumat sore ini. Salam hangat, Nadia.',
    tips: [
      'Awali dengan sapaan sopan seperti "Dear..." atau "Hello...".',
      'Sampaikan tujuan utama di kalimat kedua secara ringkas.',
      'Tutup dengan salam penutup seperti "Best regards,". ',
    ],
  },
  {
    moduleSlug: 'writing-opinion-essay',
    moduleTitle: 'Writing Lab: Opinion & IELTS Task 2',
    category: 'Kelas Penerapan & Ujian',
    pointsReward: 35,
    instruction:
      'Tulis satu paragraf pendapat singkat (minimal 10 kata) tentang manfaat belajar Bahasa Inggris secara konsisten setiap hari.',
    sampleEnglish:
      'In my opinion, practicing English for fifteen minutes daily is more effective than cramming once a week, because regular exposure builds lasting confidence.',
    sampleMeaning:
      'Menurut pendapat saya, berlatih bahasa Inggris 15 menit setiap hari lebih efektif dibanding belajar menumpuk seminggu sekali.',
    tips: [
      'Gunakan penanda opini seperti "In my opinion," atau "I believe that...".',
      'Tambahkan alasan dengan "because" atau "therefore".',
    ],
  },
];

export default function WritingClassPage() {
  return (
    <SkillPracticeLab
      skillKey="writing"
      badgeLabel="MY CLASS · WRITING LAB"
      title="Latihan Praktik Writing"
      description="Latih penulisan kalimat efektif, email profesional, dan paragraf opini Bahasa Inggris secara terstruktur."
      tasks={writingTasks}
      enableWritingBox
    />
  );
}
