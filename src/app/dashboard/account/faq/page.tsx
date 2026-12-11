import Link from 'next/link';
import { ArrowUpRight, CircleHelp } from 'lucide-react';
import { quickFaqItems } from '@/data/dashboard-navigation';
import { whatsappUrl } from '@/data/site-content';

const extendedFaqs = [
  ...quickFaqItems,
  {
    id: 'voucher',
    question: 'Di mana saya menukarkan kode voucher belajar?',
    answer:
      'Buka menu Redeem Voucher di sidebar kiri bagian bawah, masukkan kode voucher resmi HEC seperti HECWELCOME atau HEC52, lalu klik Klaim Voucher.',
  },
  {
    id: 'certificate',
    question: 'Bagaimana cara membuka sertifikat di My Certificate?',
    answer:
      'Selesaikan minimal 2 modul latihan pada skill yang sama (misalnya Speaking atau Reading). Sertifikat milestone akan terbuka otomatis di menu My Certificate.',
  },
];

export default function AccountFaqPage() {
  return (
    <>
      <div className="dash-page-header">
        <div>
          <span className="dash-eyebrow-mini">
            <CircleHelp size={13} aria-hidden="true" /> AKUN · PUSAT BANTUAN &amp; FAQ
          </span>
          <h1>Pertanyaan yang Sering Diajukan</h1>
          <p>
            Temukan panduan penggunaan Dashboard Belajar, Journey Lab, Poin Belajar,
            2FA, serta pendaftaran program tutor HEC.
          </p>
        </div>
        <a
          href={whatsappUrl('Halo Haiya, saya butuh bantuan mengenai Dashboard HEC.')}
          target="_blank"
          rel="noreferrer"
          className="button button-primary"
        >
          Chat Admin WhatsApp <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      </div>

      <div style={{ display: 'grid', gap: '10px' }}>
        {extendedFaqs.map((faq) => (
          <details key={faq.id} className="dash-card" style={{ padding: '16px 20px' }}>
            <summary
              style={{
                cursor: 'pointer',
                color: 'var(--color-indigo)',
                fontFamily: 'Inter, sans-serif',
                fontWeight: 700,
                fontSize: '15px',
              }}
            >
              {faq.question}
            </summary>
            <p
              style={{
                margin: '10px 0 0',
                color: 'var(--color-ink-soft)',
                fontSize: '14px',
                lineHeight: 1.65,
              }}
            >
              {faq.answer}
            </p>
          </details>
        ))}
      </div>

      <section className="dash-card">
        <p style={{ margin: '0 0 10px', color: 'var(--color-ink-soft)', fontSize: '14px' }}>
          Masih ada pertanyaan? Kamu bisa langsung menggunakan widget maskot{' '}
          <strong>Haiya</strong> di pojok kanan bawah atau kembali ke{' '}
          <Link href="/dashboard" className="dash-inline-cta">
            Homepage Dashboard
          </Link>
          .
        </p>
      </section>
    </>
  );
}
