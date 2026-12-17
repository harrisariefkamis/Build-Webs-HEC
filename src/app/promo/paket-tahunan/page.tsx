import type { Metadata } from 'next';
import PromoPackagePage from '@/app/components/program/promo-package-page';

export const metadata: Metadata = {
  title: 'Paket Tahunan | Promo Haliyora English Course',
  description:
    'Tanyakan ketersediaan promo dan syarat untuk paket tahunan HEC.',
};

export default function AnnualPromoPage() {
  return <PromoPackagePage packageName="Paket tahunan" />;
}
