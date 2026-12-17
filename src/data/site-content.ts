export const whatsappPhone = '6282137209780';

export const whatsappUrl = (message: string) =>
  `https://api.whatsapp.com/send?phone=${whatsappPhone}&text=${encodeURIComponent(message)}`;

export const contactEmail = 'haliyora@gmail.com';

export type ProgramCategory = 'kids' | 'adult' | 'private';
export type ProgramTheme =
  | 'dasher'
  | 'runner'
  | 'sprinter'
  | 'ranger'
  | 'explorer'
  | 'ielts'
  | 'toefl'
  | 'private'
  | 'corporate';

export type Program = {
  name: string;
  image: string;
  theme: ProgramTheme;
  audience: string;
  format: string;
  category: ProgramCategory;
  description: string;
  outcome: string;
};

export const programs: Program[] = [
  {
    name: 'Dasher',
    image: '/tutor-image/usia-dini-image-1.jpg',
    theme: 'dasher',
    audience: 'Usia 3–6 tahun',
    format: 'Reguler',
    category: 'kids',
    description:
      'Pengenalan fonik, kosakata dasar, dan keberanian berbicara melalui lagu serta permainan interaktif.',
    outcome: 'Online & Offline',
  },
  {
    name: 'Runner',
    image: '/tutor-image/remaja-image-2.jpg',
    theme: 'runner',
    audience: 'Usia 7–10 tahun',
    format: 'Reguler',
    category: 'kids',
    description:
      'Membangun kelancaran membaca, menyusun kalimat, dan percakapan sehari-hari dengan proyek kreatif.',
    outcome: 'Online & Offline',
  },
  {
    name: 'Sprinter',
    image: '/tutor-image/remaja-image-3.jpg',
    theme: 'sprinter',
    audience: 'Usia 11–14 tahun',
    format: 'Reguler',
    category: 'kids',
    description:
      'Grammar terapan, presentasi, dan pemahaman bacaan untuk mendukung pelajaran di sekolah.',
    outcome: 'Online & Offline',
  },
  {
    name: 'Ranger',
    image: '/tutor-image/remaja-image-4.jpg',
    theme: 'ranger',
    audience: 'Usia 15–18 tahun',
    format: 'Reguler',
    category: 'kids',
    description:
      'Debat, academic writing, dan komunikasi tingkat lanjut untuk pelajar SMA.',
    outcome: 'Online & Offline',
  },
  {
    name: 'Explorer',
    image: '/tutor-image/dewasa-image-1.jpg',
    theme: 'explorer',
    audience: 'Usia 19–22 tahun',
    format: 'Reguler & privat',
    category: 'kids',
    description:
      'Public speaking, wawancara kerja, dan komunikasi akademik untuk mahasiswa dan pencari kerja.',
    outcome: 'Online & Offline',
  },
  {
    name: 'IELTS Complete Prep',
    image: '/tutor-image/dewasa-image-1.jpg',
    theme: 'ielts',
    audience: 'Usia 15 tahun ke atas',
    format: 'Exam prep',
    category: 'adult',
    description:
      'Strategi Listening, Reading, Writing, dan Speaking dengan simulasi skor serta umpan balik personal.',
    outcome: 'Target band 7.0+',
  },
  {
    name: 'TOEFL ITP',
    image: '/tutor-image/class-reguler.jpg',
    theme: 'toefl',
    audience: 'Usia 15 tahun ke atas',
    format: 'Exam prep',
    category: 'adult',
    description:
      'Latihan Structure, Written Expression, dan Reading untuk kebutuhan beasiswa maupun wisuda.',
    outcome: 'Target skor 550+',
  },
  {
    name: 'TOEIC',
    image: '/tutor-image/dewasa-image-1.jpg',
    theme: 'ielts',
    audience: 'Usia 17 tahun ke atas',
    format: 'Exam prep',
    category: 'adult',
    description:
      'Persiapan Listening dan Reading untuk komunikasi profesional dan kebutuhan sertifikasi kerja.',
    outcome: 'Siap untuk dunia kerja',
  },
  {
    name: 'Private Class',
    image: '/class-privat.jpg',
    theme: 'private',
    audience: 'Explorer & exam prep',
    format: '1-on-1',
    category: 'private',
    description:
      'Materi dan jadwal disesuaikan dengan kebutuhan target skor atau karier bersama tutor khusus.',
    outcome: 'Jadwal fleksibel',
  },
  {
    name: 'Corporate English',
    image: '/tutor-image/corporate-image-2.jpg',
    theme: 'corporate',
    audience: 'Perusahaan & tim',
    format: 'In-house / online',
    category: 'private',
    description:
      'Pelatihan komunikasi bisnis, negosiasi, presentasi, dan korespondensi untuk tim perusahaan.',
    outcome: 'Jadwal fleksibel',
  },
  {
    name: 'Customer Service',
    image: '/tutor-image/corporate-image.jpg',
    theme: 'corporate',
    audience: 'Tim layanan pelanggan',
    format: 'In-house / online',
    category: 'private',
    description:
      'Percakapan profesional, penanganan keluhan, dan komunikasi pelanggan untuk tim global.',
    outcome: 'Jadwal fleksibel',
  },
  {
    name: 'Custom Program',
    image: '/class privat-2.jpg',
    theme: 'private',
    audience: 'Sesuai kebutuhan tim',
    format: 'In-house / online',
    category: 'private',
    description:
      'Kurikulum disusun khusus untuk target, industri, jumlah peserta, dan jadwal perusahaan.',
    outcome: 'Materi disesuaikan',
  },
];

export const programCategories: {
  id: ProgramCategory;
  label: string;
  description: string;
}[] = [
  {
    id: 'kids',
    label: 'General English',
    description: 'Program bertahap untuk usia dini, anak, remaja, dan dewasa muda.',
  },
  {
    id: 'adult',
    label: 'Exam Preparation',
    description: 'Persiapan tes untuk studi, beasiswa, imigrasi, dan target akademik.',
  },
  {
    id: 'private',
    label: 'Corporate Training',
    description: 'Pelatihan privat dan korporat dengan jadwal serta materi sesuai kebutuhan.',
  },
];

export const testimonials = [
  {
    name: 'Riski Akbar Mologotu',
    detail: 'Alumni Pare 3 bulan · IELTS 7.5',
    quote:
      'Awalnya gugup setiap kali harus speaking di kelas. Setelah 3 bulan di Kampung Pare bareng tutor HEC, saya berani presentasi penuh dalam bahasa Inggris.',
    initials: 'RAM',
    image: '/tutor-image/remaja-image-4.jpg',
    imageAlt: 'Siswa remaja berlatih speaking dalam kelas Haliyora English Course',
  },
  {
    name: 'Adik Aco',
    detail: 'Alumni Pare 3 bulan · TOEFL 583',
    quote:
      'Lingkungan camp-nya suportif banget. Setiap hari praktik speaking dan,saya bisa lancar speaking.',
    initials: 'AD',
    image: '/tutor-image/class-privat.jpg',
    imageAlt: 'Sesi kelas privat bersama tutor Haliyora English Course',
  },
  {
    name: 'Saida Salmin Saragi',
    detail: 'Alumni Pare 3 bulan · Explorer',
    quote:
      'Programnya terstruktur dan tutornya sabar membimbing dari dasar. Setelah pulang dari Pare, saya lanjut ke perguruan tinggi dan lulus untuk mengasah kemampuan bahasa Inggris saya.',
    initials: 'SS',
    image: '/tutor-image/dewasa-image-1.jpg',
    imageAlt: 'Peserta dewasa belajar bahasa Inggris di Haliyora English Course',
  },
];

export const consultationTopics = [
  'Rekomendasi program usia',
  'Info promo HEC52',
  'Cabang atau online',
  'Program Pare 3 bulan',
];
