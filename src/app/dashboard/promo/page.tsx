'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Sparkles, Tag } from 'lucide-react';
import { whatsappUrl } from '@/data/site-content';

export default function DashboardPromoPage() {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText('HEC52');
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <div className="dash-page-header">
        <div>
          <span className="dash-eyebrow-mini">
            <Tag size={13} aria-hidden="true" /> PROMO &amp; PAKET BELAJAR
          </span>
          <h1>Promo Aktif Haliyora English Course</h1>
          <p>
            Cek penawaran Paket Bulanan, Paket Tahunan, serta kode promo resmi HEC52
            untuk program kelas online maupun tatap muka.
          </p>
        </div>
      </div>

      <section className="dash-card" style={{ background: 'linear-gradient(125deg, #123b43 0%, #087c75 100%)', color: '#fff' }}>
        <span className="dash-eyebrow-mini" style={{ color: '#fef08a' }}>
          <Sparkles size={13} aria-hidden="true" /> KODE PROMO RESMI HEC
        </span>
        <h2 style={{ margin: '8px 0 6px', fontSize: '28px', color: '#fff' }}>
          Gunakan Kode: <span style={{ color: '#ffdc5e' }}>HEC52</span>
        </h2>
        <p style={{ margin: '0 0 16px', color: 'rgb(255 255 255 / 88%)', maxWidth: '620px' }}>
          Hemat hingga 52% untuk program terpilih. Kamu juga bisa menukarkan kode
          ini di menu Redeem Voucher untuk mendapatkan tambahan Poin Belajar!
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <button
            type="button"
            className="button button-small button-primary"
            onClick={() => void handleCopy()}
          >
            {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            {copied ? 'Kode HEC52 Tersalin' : 'Salin Kode HEC52'}
          </button>
          <Link href="/dashboard/redeem-voucher" className="button button-small button-light">
            Tukar di Redeem Voucher
          </Link>
        </div>
      </section>

      <div className="dash-card-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
        <article className="dash-module-card">
          <div>
            <span className="dash-stage-tag">PAKET BULANAN</span>
            <h2 style={{ margin: '10px 0 6px', color: 'var(--color-indigo)' }}>
              Promo Paket Bulanan
            </h2>
            <p style={{ margin: 0, color: 'var(--color-ink-soft)', fontSize: '14px' }}>
              Cocok untuk mulai rutin berlatih Speaking &amp; Grammar bersama tutor
              mulai dari Rp100.000/bulan (konfirmasi ketersediaan ke admin).
            </p>
          </div>
          <a
            href={whatsappUrl('Halo Haliyora, saya ingin menanyakan promo Paket Bulanan dari Dashboard.')}
            target="_blank"
            rel="noreferrer"
            className="button button-small button-primary"
          >
            Tanyakan Paket Bulanan <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </article>

        <article className="dash-module-card">
          <div>
            <span className="dash-stage-tag">PAKET TAHUNAN</span>
            <h2 style={{ margin: '10px 0 6px', color: 'var(--color-indigo)' }}>
              Promo Paket Tahunan
            </h2>
            <p style={{ margin: 0, color: 'var(--color-ink-soft)', fontSize: '14px' }}>
              Pendampingan jangka panjang untuk target kefasihan bertahap atau
              persiapan beasiswa IELTS/TOEFL.
            </p>
          </div>
          <a
            href={whatsappUrl('Halo Haliyora, saya ingin menanyakan promo Paket Tahunan dari Dashboard.')}
            target="_blank"
            rel="noreferrer"
            className="button button-small button-primary"
          >
            Tanyakan Paket Tahunan <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </article>
      </div>
    </>
  );
}
