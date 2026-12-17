import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { communityItems } from '@/data/education-hub';
import { HubItemCard, SiteHeader } from '@/app/components/navbar';
import SiteFooter from '@/app/components/layout/site-footer';

export const metadata: Metadata = {
  title: 'Temu Community | Education Hub',
  description:
    'Kenali komunitas dan LSM Sodarah Haliyora, Galeri Hati, WCD Haltim, dan Coconut Mabapura.',
};

export default function TemuCommunityPage() {
  return (
    <>
      <SiteHeader />
      <main className="education-hub-page" id="main-content">
        <section className="hub-page-content section-container">
          <nav className="hub-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <span>Education Hub</span>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Temu Community</span>
          </nav>

          <header className="hub-page-heading">
            <span className="eyebrow">EDUCATION HUB · TEMU COMMUNITY</span>
            <h1>Kenali komunitas dan LSM di sekitar kita.</h1>
            <p>
              Temukan profil komunitas Education Hub, lihat informasi
              selengkapnya, dan hubungi kami jika ingin bertanya.
            </p>
            <Link className="hub-back-link" href="/">
              <ArrowLeft size={16} aria-hidden="true" />
              Kembali ke beranda
            </Link>
          </header>

          <div className="hub-item-grid">
            {communityItems.map((item) => (
              <HubItemCard item={item} key={item.id} />
            ))}
          </div>

          <a className="hub-next-link" href="/education-hub/learning-path">
            Jelajahi Learning Path
            <ArrowRight size={17} aria-hidden="true" />
          </a>
        </section>
      </main>
      <SiteFooter anchorPrefix="/" />
    </>
  );
}
