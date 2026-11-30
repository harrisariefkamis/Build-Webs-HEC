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
    label: 'Tentang',
    items: [
      {
        href: '#profil-company',
        label: 'Profil Company',
        description: 'Kenali pendekatan belajar Haliyora.',
      },
      {
        href: '#teamwork',
        label: 'Teamwork IT',
        description: 'Kenali kolaborasi teknologi dan tim Haliyora.',
      },
    ],
  },
  {
    id: 'programs',
    label: 'Program',
    items: [
      {
        href: '#program',
        label: 'Class Reguler',
        description: 'Program bertahap untuk berbagai usia.',
      },
      {
        href: '#program',
        label: 'Class Privat',
        description: 'Belajar sesuai kebutuhan dan jadwal.',
      },
    ],
  },
  {
    id: 'promotions',
    label: 'Promo',
    items: [
      {
        href: '#promo',
        label: 'Paket bulanan',
        description: 'Tanyakan promo kelas yang sedang tersedia.',
      },
      {
        href: '#promo',
        label: 'Paket tahunan',
        description: 'Konsultasikan rencana belajar jangka panjang.',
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
        description: 'Lihat merchandise dan perlengkapan HEC.',
      },
      ...productCategories.map(({ id, name }) => ({
        href: `/produk-hec/katalog?category=${id}`,
        label: name,
        description: `Lihat produk kategori ${name}.`,
      })),
    ],
  },
];
