import Link from 'next/link';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import SiteHeader from '@/app/components/layout/site-header';
import SiteFooter from '@/app/components/layout/site-footer';
import { whatsappUrl } from '@/data/site-content';

type PromoPackagePageProps = {
  packageName: 'Paket bulanan' | 'Paket tahunan';
};

export default function PromoPackagePage({
  packageName,
}: PromoPackagePageProps) {
  const message = `Halo Haliyora, saya ingin bertanya tentang promo untuk ${packageName.toLowerCase()} dan syaratnya.`;

  return (
    <>
      <SiteHeader />
      <main className="standalone-page">
        <section className="section-container standalone-page-content">
          <nav className="company-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <span>Promo</span>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{packageName}</span>
          </nav>
          <header className="standalone-page-heading">
            <span className="eyebrow">PROMO HALIYORA</span>
            <h1>{packageName}</h1>
            <p>
              Tanyakan kepada tim Haliyora tentang promo yang tersedia untuk
              {` ${packageName.toLowerCase()}`}. Periode, syarat, dan program
              yang termasuk penawaran dikonfirmasi saat konsultasi.
            </p>
          </header>

          <section className="promo-package-card" aria-labelledby="promo-package-title">
            <div className="promo-package-code">
              <Sparkles size={20} aria-hidden="true" />
              <span>Kode promo HEC52</span>
            </div>
            <h2 id="promo-package-title">Cek ketersediaan sebelum mendaftar.</h2>
            <p>
              Ketersediaan dan ketentuan promo dapat berubah. Hubungi tim kami
              untuk memastikan apakah kode HEC52 berlaku untuk pilihan paketmu.
            </p>
            <a
              className="button button-primary"
              href={whatsappUrl(message)}
              target="_blank"
              rel="noreferrer"
            >
              Tanyakan promo
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </section>
        </section>
      </main>
      <SiteFooter anchorPrefix="/" />
    </>
  );
}
