'use client';

import { ArrowRight, Check, Copy, Sparkles } from 'lucide-react';
import { useState } from 'react';
import SectionBanner from './section-banner';

const promoCode = 'HEC52';

export default function PromotionPanel({
  consultationHref = '#konsultasi',
  standalone = false,
}: {
  consultationHref?: string;
  standalone?: boolean;
}) {
  const [status, setStatus] = useState('');
  const Heading = standalone ? 'h1' : 'h2';

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(promoCode);
      setStatus('Kode promo berhasil disalin.');
    } catch {
      setStatus(`Tidak dapat menyalin otomatis. Gunakan kode ${promoCode}.`);
    }
  };

  return (
    <section className="promotion-section section-space" id="promo">
      <div className="section-container">
        <SectionBanner
          variant="promo"
          src="/asset-banner/banner-section-layout-promo.png"
          alt="Lihat beragam promo spesial untukmu di Bulan Januari 2027 — redeem voucher kamu sekarang di HEC, belajar seru GRATIS hanya untukmu"
          ctaLabel="Lihat Promo"
          event="hec-open-promo"
        />
      </div>
    </section>
  );
}
