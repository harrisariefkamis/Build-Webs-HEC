import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { socialLinks } from '@/app/components/contact-links';
import { contactEmail, whatsappUrl } from '@/data/site-content';

type SiteFooterProps = {
  anchorPrefix?: string;
};

export default function SiteFooter({ anchorPrefix = '' }: SiteFooterProps) {
  const withPrefix = (href: string) =>
    href.startsWith('#') ? `${anchorPrefix}${href}` : href;

  return (
    <footer className="site-footer">
      <div className="section-container footer-main">
        <div className="footer-brand">
          <a className="brand brand-footer" href={withPrefix('#home')}>
            <Image
              src="/icon/logo-3-nav-webs.png"
              alt="Haliyora English Course"
              width={140}
              height={40}
              quality={75}
            />
          </a>
          <p>
            Platform Kursus Bahasa Inggris interaktif untuk tumbuh, berani mencoba,
            dan melangkah lebih jauh.
          </p>
          <nav className="footer-socials" aria-labelledby="footer-socials-title">
            <span className="footer-social-label" id="footer-socials-title">
            </span>
            {socialLinks.map(({ label, href, icon: Icon }) => (
              <a
                key={label}
                href={href}
                target={href.startsWith('mailto:') ? undefined : '_blank'}
                rel={href.startsWith('mailto:') ? undefined : 'noreferrer'}
                aria-label={label}
                title={label}
              >
                <Icon size={17} aria-hidden="true" />
              </a>
            ))}
          </nav>
        </div>
        <nav className="footer-column" aria-label="Jelajahi Haliyora">
          <h2>Jelajahi</h2>
          <ul>
            <li><a href={withPrefix('#tentang')}>Tentang Haliyora</a></li>
            <li><a href={withPrefix('#profil-company')}>Profil company</a></li>
            <li><a href={withPrefix('#testimoni')}>Cerita alumni</a></li>
            <li><a href={withPrefix('#blog')}>Blog &amp; tips</a></li>
          </ul>
        </nav>
        <nav className="footer-column" aria-label="Program belajar">
          <h2>Program</h2>
          <ul>
            <li><a href={withPrefix('#program')}>Program belajar</a></li>
            <li><a href={withPrefix('#paket')}>Paket belajar</a></li>
            <li><a href={withPrefix('#promo')}>Promo</a></li>
          </ul>
        </nav>
        <nav className="footer-column" aria-label="Informasi kontak">
          <h2>Hubungi kami</h2>
          <ul>
            <li><a href={`mailto:${contactEmail}`}>{contactEmail}</a></li>
            <li>
              <a
                href={whatsappUrl('Halo Haliyora, saya ingin bertanya tentang kelas.')}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </li>
            <li><a href={withPrefix('#contact-links')}>Lokasi & kanal resmi</a></li>
          </ul>
        </nav>
      </div>
      <div className="section-container footer-bottom">
        <span>
          © {new Date().getFullYear()} Haliyora English Course. Seluruh hak
          cipta dilindungi.
        </span>
        <a href={withPrefix('#home')}>Kembali ke atas <ArrowUpRight size={14} aria-hidden="true" /></a>
      </div>
    </footer>
  );
}
