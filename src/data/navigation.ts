import { productCategories } from '@/types/produk-hec';

export type NavigationItem = {
  href: string;
  label: string;
  description: string;
};

export type NavigationGroup = {
  id: string;
  label: string;
  items: NavigationItem[];
};

export const navigation: NavigationGroup[] = [
  {
    id: 'about',
    label: 'Tentang Kami',
    items: [
      {
        href: '/tentang-kami/profil-company',
        label: 'Profil Company',
        description: 'Kenali sejarah, visi, misi, dan struktur Haliyora.',
      },
      {
        href: '/tentang-kami/teamwork',
        label: 'Teamwork IT',
        description: 'Kenali tim yang membangun pengalaman belajar digital.',
      },
    ],
  },
  {
    id: 'programs',
    label: 'Program',
    items: [
      {
        href: '/program/class-reguler',
        label: 'Class Reguler',
        description: 'Lihat pilihan kelas reguler dan persiapan ujian.',
      },
      {
        href: '/program/class-privat',
        label: 'Class Privat',
        description: 'Temukan kelas privat dan program untuk tim.',
      },
    ],
  },
  {
    id: 'promotions',
    label: 'Promo',
    items: [
      {
        href: '#paket',
        label: 'Paket Belajar',
        description: 'Lihat pilihan Kelas Reguler, Kelas Privat, dan Intensif Pare.',
      },
      {
        href: '/promo/paket-bulanan',
        label: 'Paket bulanan',
        description: 'Tanyakan promo dan ketersediaan paket bulanan.',
      },
      {
        href: '/promo/paket-tahunan',
        label: 'Paket tahunan',
        description: 'Tanyakan promo dan ketersediaan paket tahunan.',
      },
    ],
  },
  {
    id: 'products',
    label: 'Produk HEC',
    items: [
      {
        href: '/produk-hec/katalog',
        label: 'Katalog',
        description: 'Lihat semua merchandise dan perlengkapan HEC.',
      },
      ...productCategories.map(({ id, name }) => ({
        href: `/produk-hec/katalog?category=${id}`,
        label: name,
        description: `Lihat produk kategori ${name}.`,
      })),
    ],
  },
  {
    id: 'education-hub',
    label: 'Education Hub',
    items: [
      {
        href: '/education-hub/learning-path',
        label: 'Learning Path',
        description: 'Jelajahi jalur belajar Data Plant, Excel Plant, dan Space Code.',
      },
      {
        href: '/education-hub/temu-community',
        label: 'Temu Community',
        description: 'Kenali komunitas dan LSM yang tergabung di Education Hub.',
      },
    ],
  },
];
