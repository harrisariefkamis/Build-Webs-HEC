import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Download, MapPin } from 'lucide-react';
import SiteHeader from '@/app/components/layout/site-header';
import SiteFooter from '@/app/components/layout/site-footer';
import { companyProfile, type CompanyPerson } from '@/data/company-profile';
import { whatsappUrl } from '@/data/site-content';

export const metadata: Metadata = {
  title: 'Profil Company | Haliyora English Course',
  description:
    'Kenali perjalanan, struktur organisasi, visi, dan misi Haliyora English Course.',
};

function PersonCard({ person }: { person: CompanyPerson }) {
  return (
    <article className="company-person-card">
      <Image
        className="company-person-image"
        src={person.image}
        alt=""
        width={72}
        height={72}
      />
      <div>
        <p className="company-person-role">{person.role}</p>
        <h4>{person.name}</h4>
        <p className="company-person-description">{person.description}</p>
      </div>
    </article>
  );
}

export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main className="company-profile-page">
        <div className="company-profile-content section-container">
          <nav className="company-breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Beranda</Link>
            <span aria-hidden="true">/</span>
            <span>Tentang Kami</span>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Profil Company</span>
          </nav>

          <header className="company-intro">
            <span className="eyebrow">PROFIL COMPANY</span>
            <h1>Tumbuh dari Halmahera Timur, belajar bersama untuk masa depan.</h1>
            <p>{companyProfile.origin}</p>
            <div className="company-facts">
              <span>
                <strong>Berdiri</strong>
                {companyProfile.foundedAt}
              </span>
              <span>
                <MapPin size={17} aria-hidden="true" />
                Soasangaji, Mabapura · Halmahera Timur
              </span>
            </div>
            <div className="company-page-actions">
              <a
                className="button button-primary"
                href="/documents/profil-company-haliyora-english-course.pdf"
                download
              >
                <Download size={17} aria-hidden="true" />
                Unduh Profil Company (PDF)
              </a>
              <a
                className="button button-outline"
                href={whatsappUrl(
                  'Halo Haliyora, saya ingin mengetahui lebih lanjut tentang Haliyora English Course.',
                )}
                target="_blank"
                rel="noreferrer"
              >
                Hubungi Haliyora <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </header>

          <section className="company-section" aria-labelledby="company-structure-title">
            <div className="company-section-heading">
              <span className="eyebrow">ORANG-ORANG DI BALIK HALIYORA</span>
              <h2 id="company-structure-title">Struktur organisasi</h2>
              <p>
                Founder memimpin arah perusahaan bersama tim pengajar dan
                teamwork yang mendukung layanan belajar digital.
              </p>
            </div>

            <div className="company-org-chart">
              <div className="company-founder-node">
                <PersonCard person={companyProfile.founder} />
              </div>
              <div className="company-org-branches">
                <section className="company-org-branch" aria-labelledby="mentor-team-title">
                  <h3 id="mentor-team-title">Pengajar & Mentor</h3>
                  <div className="company-people-list">
                    {companyProfile.mentors.map((person) => (
                      <PersonCard person={person} key={person.name} />
                    ))}
                  </div>
                </section>
                <section className="company-org-branch" aria-labelledby="digital-team-title">
                  <h3 id="digital-team-title">Teamwork Digital & Data</h3>
                  <div className="company-people-list">
                    {companyProfile.teamwork.map((person) => (
                      <PersonCard person={person} key={person.name} />
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </section>

          <section className="company-section company-vision" aria-labelledby="company-vision-title">
            <span className="eyebrow">ARAH KAMI</span>
            <h2 id="company-vision-title">Visi</h2>
            <p>{companyProfile.vision}</p>
          </section>

          <section className="company-section" aria-labelledby="company-mission-title">
            <div className="company-section-heading">
              <span className="eyebrow">LANGKAH YANG KAMI TEMPUH</span>
              <h2 id="company-mission-title">Misi</h2>
            </div>
            <ol className="company-mission-list">
              {companyProfile.missions.map((mission, index) => (
                <li className="company-mission-card" key={mission.title}>
                  <span className="company-mission-number">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <h3>{mission.title}</h3>
                    <p>{mission.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </main>
      <SiteFooter anchorPrefix="/" />
    </>
  );
}
