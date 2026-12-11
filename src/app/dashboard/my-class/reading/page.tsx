'use client';

import SkillPracticeLab, {
  type PracticeTask,
} from '@/app/components/dashboard/skill-practice-lab';

const readingTasks: PracticeTask[] = [
  {
    moduleSlug: 'reading-campus-story',
    moduleTitle: 'Reading Comprehension: Campus & Career',
    category: 'Kelas Persiapan',
    pointsReward: 25,
    instruction:
      'Baca teks singkat berikut, kenali ide pokok paragraf, lalu jawab pertanyaan pemahaman di bawah.',
    sampleEnglish:
      'Joining an English immersion environment helps learners overcome hesitation because daily conversations become part of their natural routine rather than a classroom test.',
    sampleMeaning:
      'Bergabung dalam lingkungan praktik intensif membantu pembelajar mengatasi keraguan karena percakapan harian menjadi rutinitas alami.',
    tips: [
      'Cari kata penghubung seperti "because" untuk menemukan alasan utama penulis.',
      'Jangan berhenti saat menemui satu kata sulit; pahami konteks keseluruhan kalimat.',
    ],
    questionPrompt: 'Mengapa lingkungan praktik harian membantu mengurangi keraguan berbicara?',
    options: [
      'Karena tidak ada kosakata baru yang dipelajari.',
      'Karena percakapan menjadi kebiasaan alami, bukan sekadar ujian kelas.',
      'Karena siswa hanya membaca tanpa berbicara.',
    ],
    correctOptionIndex: 1,
  },
  {
    moduleSlug: 'reading-ielts-academic',
    moduleTitle: 'Reading Lab: Skimming & Scanning IELTS',
    category: 'Kelas Penerapan & Ujian',
    pointsReward: 35,
    instruction:
      'Gunakan teknik scanning untuk menemukan informasi spesifik secara cepat pada teks akademik.',
    sampleEnglish:
      'According to the 2025 education report, learners who combine 15 minutes of spaced vocabulary review with guided speaking practice retain 40% more expressions after eight weeks.',
    sampleMeaning:
      'Menurut laporan pendidikan 2025, pembelajar yang menggabungkan review kosakata berkala 15 menit dan latihan speaking terbimbing mengingat 40% lebih banyak ungkapan setelah 8 minggu.',
    tips: [
      'Tandai angka dan kata kunci (15 minutes, 40%, eight weeks) saat melakukan scanning.',
      'Cocokkan makna pertanyaan dengan sinonim di teks.',
    ],
    questionPrompt: 'Berapa lama durasi evaluasi yang disebutkan dalam laporan tersebut?',
    options: ['2 weeks', '8 weeks', '15 weeks'],
    correctOptionIndex: 1,
  },
];

export default function ReadingClassPage() {
  return (
    <SkillPracticeLab
      skillKey="reading"
      badgeLabel="MY CLASS · READING LAB"
      title="Latihan Pemahaman Reading"
      description="Tingkatkan kecepatan membaca, pemahaman ide pokok, dan strategi skimming & scanning teks Bahasa Inggris."
      tasks={readingTasks}
    />
  );
}
