export type DashboardNavChild = {
  label: string;
  href: string;
};

export type DashboardNavItem = {
  id: string;
  label: string;
  href: string;
  icon:
    | 'home'
    | 'journey'
    | 'dictionary'
    | 'class'
    | 'program'
    | 'challenge'
    | 'certificate'
    | 'promo'
    | 'voucher'
    | 'about';
  badge?: string;
  children?: DashboardNavChild[];
};

export const dashboardPrimaryNav: DashboardNavItem[] = [
  {
    id: 'homepage',
    label: 'Homepage',
    href: '/dashboard',
    icon: 'home',
  },
  {
    id: 'journey-lab',
    label: 'Journey Lab',
    href: '/dashboard/journey-lab',
    icon: 'journey',
  },
  {
    id: 'dictionary',
    label: 'Dictionary',
    href: '/dashboard/dictionary',
    icon: 'dictionary',
    children: [
      { label: 'Vocabulary', href: '/dashboard/dictionary/vocabulary' },
      { label: 'Pronunciation', href: '/dashboard/dictionary/pronunciation' },
      { label: 'Grammar', href: '/dashboard/dictionary/grammar' },
    ],
  },
  {
    id: 'my-class',
    label: 'My Class',
    href: '/dashboard/my-class',
    icon: 'class',
    badge: 'ACTIVE',
    children: [
      { label: 'All Learning', href: '/dashboard/my-class' },
      { label: 'Speaking', href: '/dashboard/my-class/speaking' },
      { label: 'Reading', href: '/dashboard/my-class/reading' },
      { label: 'Writing', href: '/dashboard/my-class/writing' },
      { label: 'Listening', href: '/dashboard/my-class/listening' },
      { label: 'Practice', href: '/dashboard/my-class/practice' },
      { label: 'Quiz', href: '/dashboard/my-class/quiz' },
    ],
  },
  {
    id: 'program',
    label: 'Program',
    href: '/dashboard/program',
    icon: 'program',
  },
  {
    id: 'challenge',
    label: 'Challenge',
    href: '/dashboard/challenge',
    icon: 'challenge',
  },
  {
    id: 'certificate',
    label: 'My Certificate',
    href: '/dashboard/certificate',
    icon: 'certificate',
  },
];

export const dashboardSecondaryNav: DashboardNavItem[] = [
  {
    id: 'promo',
    label: 'Promo',
    href: '/dashboard/promo',
    icon: 'promo',
  },
  {
    id: 'redeem-voucher',
    label: 'Redeem Voucher',
    href: '/dashboard/redeem-voucher',
    icon: 'voucher',
  },
  {
    id: 'about',
    label: 'Tentang Kami',
    href: '/dashboard/about',
    icon: 'about',
  },
];

export type AccountSubMenuItem = {
  id: 'points' | '2fa' | 'security' | 'change-password' | 'faq';
  label: string;
  description: string;
  href: string;
};

export const accountSubMenuItems: AccountSubMenuItem[] = [
  {
    id: 'points',
    label: 'Poin Belajar / Skor Point',
    description: 'Lihat rincian skor poin & riwayat belajar',
    href: '/dashboard/account/points',
  },
  {
    id: '2fa',
    label: 'Autentikasi 2FA',
    description: 'Verifikasi dua langkah Supabase Auth',
    href: '/dashboard/account/2fa',
  },
  {
    id: 'security',
    label: 'Keamanan Akun',
    description: 'Status sesi & metode login aktif',
    href: '/dashboard/account/security',
  },
  {
    id: 'change-password',
    label: 'Change Password',
    description: 'Perbarui kata sandi akun HEC',
    href: '/dashboard/account/change-password',
  },
  {
    id: 'faq',
    label: 'FAQ',
    description: 'Pertanyaan seputar akun & belajar online',
    href: '/dashboard/account/faq',
  },
];

export type QuickFaqItem = {
  id: string;
  question: string;
  answer: string;
};

export const quickFaqItems: QuickFaqItem[] = [
  {
    id: 'radar',
    question: 'Bagaimana Radar Skill di Journey Lab bekerja?',
    answer:
      'Setiap kali kamu menyelesaikan modul atau latihan di Speaking, Reading, Writing, Listening, Dictionary, atau Quiz, sistem otomatis memperbarui skor radar (L1–L5) dan menambahkan Poin Belajar ke akunmu.',
  },
  {
    id: 'points',
    question: 'Untuk apa Poin Belajar / Skor Point digunakan?',
    answer:
      'Poin Belajar mencatat konsistensi latihan online kamu, membuka pencapaian sertifikat modul, dan dapat ditambah melalui Challenge maupun Redeem Voucher.',
  },
  {
    id: '2fa',
    question: 'Bagaimana cara mengaktifkan Autentikasi 2FA?',
    answer:
      'Buka menu Akun di kanan atas → Autentikasi 2FA, lalu pindai kode QR menggunakan aplikasi Authenticator (Google Authenticator atau Authy) dan masukkan kode 6 digit untuk verifikasi.',
  },
  {
    id: 'program',
    question: 'Apakah belajar online bisa digabung dengan kelas tutor HEC?',
    answer:
      'Bisa. Kamu dapat berlatih mandiri lewat Dashboard HEC lalu berkonsultasi dengan tutor untuk mengambil kelas Reguler, Privat, atau Program Intensif Pare.',
  },
];
