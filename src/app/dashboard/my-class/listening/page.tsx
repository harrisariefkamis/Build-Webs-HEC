'use client';

import SkillPracticeLab, {
  type PracticeTask,
} from '@/app/components/dashboard/skill-practice-lab';

const listeningTasks: PracticeTask[] = [
  {
    moduleSlug: 'listening-airport-dialogue',
    moduleTitle: 'Listening Lab: Everyday Dialogues',
    category: 'Kelas Persiapan',
    pointsReward: 25,
    instruction:
      'Tekan tombol "Dengarkan Audio" (gunakan kecepatan lambat jika perlu), simak detail informasi, lalu jawab pertanyaannya.',
    sampleEnglish:
      'Good morning! Welcome to Haliyora English Course. Your speaking placement session starts at ten thirty in Room B, right across from the library.',
    sampleMeaning:
      'Selamat pagi! Selamat datang di HEC. Sesi placement speaking Anda dimulai pukul 10.30 di Ruang B, tepat di seberang perpustakaan.',
    tips: [
      'Fokus pada kata kunci waktu (ten thirty) dan lokasi (Room B).',
      'Coba dengarkan sekali tanpa membaca teks terlebih dahulu.',
    ],
    questionPrompt: 'Jam berapa sesi placement speaking dimulai menurut audio?',
    options: ['09:30', '10:30', '11:30'],
    correctOptionIndex: 1,
  },
  {
    moduleSlug: 'listening-business-meeting',
    moduleTitle: 'Listening Lab: Meeting & Keynote Notes',
    category: 'Kelas Fundamental',
    pointsReward: 30,
    instruction:
      'Dengarkan pengumuman rapat kerja berikut dan tangkap keputusan jadwal terbarunya.',
    sampleEnglish:
      'Attention team, our client presentation has been moved from Wednesday to Thursday at two PM so everyone has extra time to review the slides.',
    sampleMeaning:
      'Perhatian tim, presentasi klien dipindahkan dari Rabu ke Kamis pukul 14.00 agar semua punya waktu ekstra meninjau slide.',
    tips: [
      'Perhatikan kata kerja pasif perubahan jadwal seperti "has been moved from ... to ...".',
      'Catat hari tujuan, bukan hari sebelumnya.',
    ],
    questionPrompt: 'Kapan presentasi klien yang baru akan dilaksanakan?',
    options: [
      'Wednesday at 2 PM',
      'Thursday at 2 PM',
      'Friday at 2 PM',
    ],
    correctOptionIndex: 1,
  },
];

export default function ListeningClassPage() {
  return (
    <SkillPracticeLab
      skillKey="listening"
      badgeLabel="MY CLASS · LISTENING LAB"
      title="Latihan Praktik Listening"
      description="Latih ketajaman pendengaran Bahasa Inggris dengan pemutar audio normal & lambat serta kuis pemahaman."
      tasks={listeningTasks}
      enableSlowAudio
    />
  );
}
