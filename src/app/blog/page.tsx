import type { Metadata } from 'next';
import Link from 'next/link';
import SiteHeader from '@/app/components/layout/site-header';
import SiteFooter from '@/app/components/layout/site-footer';
import BlogSection from '@/app/components/sections/blog-section';

export const metadata: Metadata = {
  title: 'Blog & Tips | Haliyora English Course',
  description:
    'Ide sederhana seputar speaking, kebiasaan belajar, dan memilih program Bahasa Inggris di Haliyora English Course.',
};

export default function BlogPage() {
  return (
    <>
      <SiteHeader />
      <main className="standalone-page" id="main-content">
        <section className="section-container standalone-page-content">
          <nav className="company-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Blog</span>
          </nav>
          <header className="standalone-page-heading">
            <span className="eyebrow">BLOG &amp; TIPS</span>
            <h1>Ide praktis untuk belajar lebih percaya diri.</h1>
            <p>
              Kumpulan tips singkat seputar speaking, kebiasaan belajar, dan
              memilih program yang sesuai tujuanmu.
            </p>
          </header>
        </section>
        <BlogSection />
      </main>
      <SiteFooter anchorPrefix="/" />
    </>
  );
}
