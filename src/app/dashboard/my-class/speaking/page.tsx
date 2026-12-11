'use client';

import SkillPracticeLab, {
  type PracticeTask,
} from '@/app/components/dashboard/skill-practice-lab';

const speakingTasks: PracticeTask[] = [
  {
    moduleSlug: 'speaking-daily-intro',
    moduleTitle: 'Daily Introduction & Small Talk',
    category: 'Kelas Persiapan',
    pointsReward: 25,
    instruction:
      'Dengarkan contoh kalimat perkenalan diri di bawah ini, lalu ucapkan ulang minimal 3 kali dengan intonasi natural.',
    sampleEnglish:
      "Hello everyone! My name is Raka, and I'm currently learning English at Haliyora English Course to speak more confidently at work.",
    sampleMeaning:
      'Halo semuanya! Nama saya Raka, dan saat ini saya belajar bahasa Inggris di HEC agar lebih percaya diri berbicara di tempat kerja.',
    tips: [
      'Tekankan kata kunci seperti "confident" dan nama kamu.',
      'Jaga tempo bicara agar terdengar tenang dan jelas.',
      'Rekam atau praktikkan di depan cermin selama 1 menit.',
    ],
    questionPrompt: 'Ungkapan mana yang paling natural untuk membuka small talk profesional?',
    options: [
      'Give me your job title right now.',
      "Hi! It's great to meet you. How has your week been so far?",
      'I do not want to talk today.',
    ],
    correctOptionIndex: 1,
  },
  {
    moduleSlug: 'speaking-job-interview',
    moduleTitle: 'Speaking Lab: Interview & Presentation',
    category: 'Kelas Fundamental',
    pointsReward: 35,
    instruction:
      'Latih jawaban terstruktur untuk pertanyaan wawancara kerja umum menggunakan metode Present-Past-Future.',
    sampleEnglish:
      'I have three years of experience coordinating customer projects, and I am excited to bring my communication skills to your international team.',
    sampleMeaning:
      'Saya memiliki tiga tahun pengalaman mengoordinasikan proyek pelanggan, dan bersemangat membawa kemampuan komunikasi saya ke tim internasional Anda.',
    tips: [
      'Gunakan kalimat aktif agar kontribusimu terdengar meyakinkan.',
      'Berikan jeda singkat setelah koma untuk mengatur napas.',
    ],
    questionPrompt: 'Struktur terbaik untuk menjawab "Tell me about yourself" adalah:',
    options: [
      'Menceritakan hobi masa kecil secara panjang lebar.',
      'Ringkasan peran saat ini, pengalaman relevan, lalu target kontribusi.',
      'Menjawab hanya dengan satu kata.',
    ],
    correctOptionIndex: 1,
  },
];

export default function SpeakingClassPage() {
  return (
    <SkillPracticeLab
      skillKey="speaking"
      badgeLabel="MY CLASS · SPEAKING LAB"
      title="Latihan Praktik Speaking"
      description="Asah keberanian berbicara, pelafalan, dan alur percakapan Bahasa Inggris dengan audio interaktif."
      tasks={speakingTasks}
    />
  );
}
