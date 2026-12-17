import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import SiteHeader from '@/app/components/layout/site-header';
import SiteFooter from '@/app/components/layout/site-footer';
import { companyProfile } from '@/data/company-profile';

export const metadata: Metadata = {
  title: 'Teamwork IT | Haliyora English Course',
  description:
    'Kenali tim digital dan data yang mendukung pengalaman belajar Haliyora English Course.',
};

export default function TeamworkPage() {
  return (
    <>
      <SiteHeader />
      <main className="standalone-page">
        <section className="section-container standalone-page-content">
          <nav className="company-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <span>Tentang Kami</span>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Teamwork IT</span>
          </nav>
          <header className="standalone-page-heading">
            <span className="eyebrow">TENTANG KAMI · TEAMWORK IT</span>
            <h1>Tim yang mendukung pengalaman belajar digital.</h1>
            <p>
              Berkolaborasi dengan founder dan pengajar, tim digital membantu
              membangun pengalaman belajar yang informatif, mudah digunakan,
              dan responsif.
            </p>
          </header>

          <div className="teamwork-profile-grid">
            {companyProfile.teamwork.map((person) => (
              <article className="teamwork-profile-card" key={person.name}>
                <Image
                  src={person.image}
                  alt=""
                  width={96}
                  height={96}
                  className="teamwork-profile-image"
                />
                <div>
                  <span className="program-listing-audience">{person.role}</span>
                  <h2>{person.name}</h2>
                  <p>{person.description}</p>
                </div>
              </article>
            ))}
          </div>

          <a className="hub-back-link" href="/tentang-kami/profil-company">
            <ArrowLeft size={16} aria-hidden="true" />
            Lihat Profil Company dan struktur organisasi
          </a>
        </section>
      </main>
      <SiteFooter anchorPrefix="/" />
    </>
  );
}
