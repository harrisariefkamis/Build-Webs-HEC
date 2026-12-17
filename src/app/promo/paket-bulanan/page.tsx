import type { Metadata } from 'next';
import PromoPackagePage from '@/app/components/program/promo-package-page';

export const metadata: Metadata = {
  title: 'Paket Bulanan | Promo Haliyora English Course',
  description:
    'Tanyakan ketersediaan promo dan syarat untuk paket bulanan HEC.',
};

export default function MonthlyPromoPage() {
  return <PromoPackagePage packageName="Paket bulanan" />;
}
