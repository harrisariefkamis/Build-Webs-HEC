import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { learningPathItems } from '@/data/education-hub';
import { HubItemCard, SiteHeader } from '@/app/components/navbar';
import SiteFooter from '@/app/components/layout/site-footer';

export const metadata: Metadata = {
  title: 'Learning Path | Education Hub',
  description:
    'Jelajahi Data Plant, Excel Plant, dan Space Code di Learning Path Education Hub.',
};

const learningPathIcons = [
  { src: '/education-hub/logo-data-plants.png', alt: 'Data Plant' },
  { src: '/education-hub/logo-excel-plants.png', alt: 'Excel Plant' },
  { src: '/education-hub/logo-code-space.png', alt: 'Space Code' },
];

export default function LearningPathPage() {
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
            <span aria-current="page">Learning Path</span>
          </nav>

          <header className="hub-page-heading">
            <span className="eyebrow">EDUCATION HUB · LEARNING PATH</span>
            <h1>Temukan jalur belajar yang sesuai minatmu.</h1>
            <div className="icon-education-hub" style={{ display: 'flex', gap: '25px', alignItems: 'center', margin: '25px 0' }}>
              
            </div>
            <p>
              Jelajahi pilihan belajar seputar data tanaman, Excel, dan coding.
              Buka detail setiap jalur atau tanyakan informasi lebih lanjut.
            </p>
            <Link className="hub-back-link" href="/">
              <ArrowLeft size={16} aria-hidden="true" />
              Kembali ke beranda
            </Link>
          </header>

          <div className="hub-item-grid">
            {learningPathItems.map((item) => (
              <HubItemCard item={item} key={item.id} />
            ))}
          </div>

          <a className="hub-next-link" href="/education-hub/temu-community">
            Jelajahi Temu Community
            <ArrowRight size={17} aria-hidden="true" />
          </a>
        </section>
      </main>
      <SiteFooter anchorPrefix="/" />
    </>
  );
}
