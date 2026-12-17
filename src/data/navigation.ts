import { productCategories } from '@/types/produk-hec';

export type NavigationItem = {
  href: string;
  label: string;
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
      },
      {
        href: '/tentang-kami/teamwork',
        label: 'Teamwork IT',
      },
    ],
  },
  {
    id: 'program-promo',
    label: 'Program',
    items: [
      {
        href: '/program/class-reguler',
        label: 'Class Reguler',
      },
      {
        href: '/program/class-privat',
        label: 'Class Privat',
      },
      {
        href: '#paket',
        label: 'Paket Belajar',
      },
      {
        href: '/promo/paket-bulanan',
        label: 'Paket bulanan',
      },
      {
        href: '/promo/paket-tahunan',
        label: 'Paket tahunan',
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
      },
      ...productCategories.map(({ id, name }) => ({
        href: `/produk-hec/katalog?category=${id}`,
        label: name,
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
      },
      {
        href: '/education-hub/temu-community',
        label: 'Temu Community',
      },
    ],
  },
];
