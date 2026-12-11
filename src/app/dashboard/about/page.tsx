import Link from 'next/link';
import { ArrowUpRight, Info } from 'lucide-react';
import { companyProfile } from '@/data/company-profile';
import { whatsappUrl } from '@/data/site-content';

export default function DashboardAboutPage() {
  return (
    <>
      <div className="dash-page-header">
        <div>
          <span className="dash-eyebrow-mini">
            <Info size={13} aria-hidden="true" /> TENTANG KAMI
          </span>
          <h1>{companyProfile.name}</h1>
          <p>{companyProfile.origin}</p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link href="/tentang-kami/profil-company" className="button button-outline">
            Profil Lengkap <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
          <a
            href={whatsappUrl('Halo Haliyora, saya ingin mengenal lebih jauh program belajar HEC.')}
            target="_blank"
            rel="noreferrer"
            className="button button-primary"
          >
            Hubungi Tim HEC <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
      </div>

      <section className="dash-card">
        <span className="dash-eyebrow-mini">VISI HALYORA</span>
        <h2 style={{ margin: '8px 0 8px', color: 'var(--color-indigo)' }}>
          Membantu Setiap Pembelajar Berani Berbahasa Inggris
        </h2>
        <p style={{ margin: 0, color: 'var(--color-ink-soft)', fontSize: '15px' }}>
          {companyProfile.vision}
        </p>
      </section>

      <section className="dash-card">
        <span className="dash-eyebrow-mini">MISI KAMI</span>
        <h2 style={{ margin: '8px 0 14px', color: 'var(--color-indigo)' }}>
          Pilar Pendampingan Belajar HEC
        </h2>
        <div className="dash-card-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
          {companyProfile.missions.map((mission, idx) => (
            <article key={mission.title} className="dash-module-card">
              <div>
                <span className="dash-stage-tag">0{idx + 1}</span>
                <h3 style={{ margin: '10px 0 6px', color: 'var(--color-indigo)', fontSize: '16px' }}>
                  {mission.title}
                </h3>
                <p style={{ margin: 0, color: 'var(--color-ink-soft)', fontSize: '13px' }}>
                  {mission.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
