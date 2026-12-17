import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { whatsappUrl, type Program } from '@/data/site-content';

type ProgramSubpageProps = {
  title: string;
  description: string;
  programs: Program[];
};

export default function ProgramSubpage({
  title,
  description,
  programs,
}: ProgramSubpageProps) {
  return (
    <main className="standalone-page">
      <section className="section-container standalone-page-content">
        <nav className="company-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Beranda</Link>
          <span aria-hidden="true">/</span>
          <span>Program</span>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{title}</span>
        </nav>
        <header className="standalone-page-heading">
          <span className="eyebrow">PROGRAM HALIYORA</span>
          <h1>{title}</h1>
          <p>{description}</p>
        </header>

        <div className="program-listing-grid">
          {programs.map((program) => (
            <article className="program-listing-card" key={program.name}>
              <div className="program-listing-image">
                <Image
                  src={program.image}
                  alt={`Suasana pembelajaran untuk ${program.name}`}
                  fill
                  sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 33vw"
                  className="object-cover"
                />
              </div>
              <div className="program-listing-content">
                <span className="program-listing-audience">{program.audience}</span>
                <h2>{program.name}</h2>
                <p>{program.description}</p>
                <div className="program-listing-meta">
                  <span>{program.format}</span>
                  <span>{program.outcome}</span>
                </div>
                <a
                  className="button button-primary program-listing-cta"
                  href={whatsappUrl(
                    `Halo Haliyora, saya ingin bertanya tentang program ${program.name}.`,
                  )}
                  target="_blank"
                  rel="noreferrer"
                >
                  Tanya program <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
