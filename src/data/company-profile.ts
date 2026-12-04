export type CompanyPerson = {
  name: string;
  role: string;
  image: string;
  description: string;
};

export const companyProfile = {
  name: 'Haliyora English Course',
  foundedAt: '25 September 2024',
  origin:
    'Haliyora English Course lahir dari kesadaran dan kepekaan para pemuda di Desa Soasangaji, Mabapura terhadap akses pendidikan di Halmahera Timur yang masih tertinggal, terutama dalam pembelajaran berbasis digital. Karena itu, kami menghadirkan satu platform website yang mendorong generasi muda belajar secara inklusif, transparan, dan komunikatif.',
  vision:
    'Menjadi lembaga pendidikan bahasa Inggris berbasis digital dan tatap muka yang inspiratif, komunikatif, serta adaptif dalam mencetak generasi yang percaya diri dan berdaya saing global melalui ekosistem belajar yang terintegrasi.',
  missions: [
    {
      title: 'Menghadirkan Pembelajaran Blended yang Fleksibel',
      description:
        'Mengintegrasikan sesi tatap muka (Instructor-Led Training) yang interaktif dengan akses belajar mandiri (Self-Paced Learning) berbasis teknologi digital yang mudah dijangkau.',
    },
    {
      title: 'Menyediakan Kurikulum yang Relevan dan Terukur',
      description:
        'Menyusun program pembelajaran terstruktur untuk anak, remaja, dewasa, persiapan ujian, kelas privat, dan korporat lengkap dengan informasi program, paket, dan panduan yang jelas.',
    },
    {
      title: 'Membangun Pengalaman Digital yang Responsif dan Aksesibel',
      description:
        'Mengembangkan platform web modern yang cepat, responsif di berbagai perangkat, mendukung aksesibilitas (navigasi keyboard dan reduced motion), serta memudahkan eksplorasi program maupun katalog produk HEC.',
    },
    {
      title: 'Mempermudah Akses Informasi, Konsultasi, dan Layanan',
      description:
        'Menghubungkan calon peserta dan pelanggan secara langsung melalui konsultasi WhatsApp kontekstual, alur pemesanan produk terarah, serta autentikasi akun yang aman.',
    },
    {
      title: 'Mendorong Pertumbuhan Komunitas dan Kepercayaan',
      description:
        'Membangun ekosistem belajar yang suportif melalui profil tutor, testimoni terverifikasi, promo transparan, serta kolaborasi berkelanjutan antara pengajar, peserta didik, dan mitra.',
    },
  ],
  founder: {
    name: 'Ismir A. Maneke',
    role: 'Founder Haliyora English Course',
    image: '/images/founder_hec.jpeg',
    description:
      'Membangun lingkungan belajar yang suportif agar siswa dapat berkembang dan percaya diri menggunakan Bahasa Inggris.',
  } satisfies CompanyPerson,
  mentors: [
    {
      name: 'Alhasan Mahabatullah',
      role: 'Teacher & Mentor LPDP',
      image: '/images/mentor-k-ange-hec.jpeg',
      description:
        'Mendampingi proses belajar dengan arahan yang terstruktur, latihan yang konsisten, dan perhatian pada progres setiap siswa.',
    },
    {
      name: 'Mr. Puni',
      role: 'Teacher & Mentor LPDP',
      image: '/images/Mentor-mr.puni.jpg',
      description:
        'Menciptakan suasana belajar yang nyaman dan membantu siswa membangun keterampilan komunikasi secara bertahap.',
    },
  ] satisfies CompanyPerson[],
  teamwork: [
    {
      name: 'Rhavi A. Syamsi',
      role: 'Software Developer',
      image: '/images/team-frontend.jpeg',
      description:
        'Membangun pengalaman belajar digital melalui antarmuka yang informatif, mudah digunakan, dan responsif.',
    },
    {
      name: 'harryyss.arf',
      role: 'Data Enthusiast',
      image: '/images/teamworkIT-harryss.JPG',
      description:
        'Membangun infrastruktur database dan menjaga privasi data untuk mendukung kebutuhan belajar di Haliyora English Course.',
    },
  ] satisfies CompanyPerson[],
};
