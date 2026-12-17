import Image from 'next/image';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  Check,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import ContactLinks, { socialLinks } from './components/contact-links';
import BlogSection from './components/blog-section';
import ConsultationForm from './components/consultation-form';
import ConsultationAssistant from './components/consultation-assistant';
import SkillIconGallery from './components/skill-icon-gallery';
import FaqSection from './components/faq-section';
import ParticleFieldLoader from './components/particle-field-loader';
import PageAnimations from './components/page-animations';
import ProgramBrowser from './components/program-browser';
import PromotionPanel from './components/promotion-panel';
import SectionBanner from './components/section-banner';
import PromoPopup from './components/promo-popup';
import ProfilCompany from './components/Profil-Company';
import SiteHeader from './components/site-header';
import UgcArcCarousel from './components/ugc-arc-carousel';
import {
  contactEmail,
  testimonials,
  whatsappUrl,
} from '@/data/site-content';

const heroImages = [
  {
    src: '/tutor-image/usia-dini-image-1.jpg',
    alt: 'Tutor mendampingi siswa usia dini belajar Bahasa Inggris',
  },
  {
    src: '/tutor-image/class-reguler.jpg',
    alt: 'Suasana kelas reguler Haliyora English Course',
  },
  {
    src: '/tutor-image/remaja-image-4.jpg',
    alt: 'Siswa remaja mengikuti kegiatan belajar Bahasa Inggris',
  },
  {
    src: '/tutor-image/dewasa-image-1.jpg',
    alt: 'Kegiatan belajar Bahasa Inggris untuk peserta dewasa',
  },
];

const ugcCards = [
  {
    src: '/images/mentor-k-ange-hec.jpeg',
    alt: 'Tutor Haliyora mendampingi siswa belajar Bahasa Inggris',
    tag: 'Mentor',
    title: 'Tutor yang mendampingi',
    detail:
      'Dapatkan arahan dan umpan balik yang membantu setiap siswa bertumbuh.',
  },
  {
    src: '/tutor-image/class privat-2.jpg',
    alt: 'Siswa aktif berlatih speaking dalam kelas privat',
    tag: 'Speaking',
    title: 'Latihan speaking aktif',
    detail:
      'Bangun keberanian berbicara melalui praktik dan percakapan.',
  },
  {
    src: '/tutor-image/tutor online.jpg',
    alt: 'Tutor mendampingi kelas online Haliyora',
    tag: 'Fleksibel',
    title: 'Online & tatap muka',
    detail:
      'Pilih cara belajar yang paling sesuai dengan rutinitasmu.',
  },
  {
    src: '/tutor-image/usia-dini-image-1.jpg',
    alt: 'Kegiatan belajar Bahasa Inggris untuk siswa usia dini',
    tag: 'Semua usia',
    title: 'Program untuk berbagai usia',
    detail:
      'Mulai dari kelas anak hingga persiapan untuk kebutuhan profesional.',
  },
  {
    src: '/tutor-image/images-learn-2.jpg',
    alt: 'Materi dan aktivitas belajar interaktif Haliyora',
    tag: 'Interaktif',
    title: 'Modul dan aktivitas interaktif',
    detail:
      'Gunakan materi dan latihan untuk mendukung perkembangan di kelas.',
  },
  {
    src: '/tutor-image/class-privat.jpg',
    alt: 'Sesi belajar privat bersama tutor Haliyora',
    tag: 'Terarah',
    title: 'Target belajar lebih terarah',
    detail:
      'Pilih jalur reguler, privat, ujian, atau program intensif sesuai tujuan.',
  },
  {
    src: '/images/Photo_learn.jpeg',
    alt: 'Kegiatan belajar Bahasa Inggris di luar ruang',
    tag: 'Outdoor',
    title: 'Aktivitas luar ruang',
    detail:
      'Belajar di luar kelas lewat aktivitas seru agar pengalaman makin hidup.',
  },
];

const plans = [
  {
    name: 'Kelas Reguler',
    description: 'Belajar bertahap dalam kelas bersama teman.',
    price: 'Mulai Rp100.000',
    priceNote: 'Tanyakan ketersediaan paket dan jadwal.',
    features: [
      'Pilihan program sesuai usia',
      'Latihan speaking dan kosakata',
      'Pilihan belajar online atau cabang',
    ],
    featured: true,
  },
  {
    name: 'Kelas Privat',
    description: 'Materi dan jadwal yang mengikuti kebutuhanmu.',
    price: 'Biaya fleksibel',
    priceNote: 'Disesuaikan dengan tujuan dan format kelas.',
    features: [
      'Pendampingan lebih personal',
      'Fokus pada target belajar',
      'Jadwal dapat dikonsultasikan',
    ],
    featured: false,
  },
  {
    name: 'Program Intensif Pare',
    description: 'Pengalaman belajar intensif di Kampung Inggris.',
    price: 'Program 3 bulan',
    priceNote: 'Tanyakan jadwal dan biaya program.',
    features: [
      'Praktik Bahasa Inggris harian',
      'Lingkungan belajar yang suportif',
      'Konsultasi program dan keberangkatan',
    ],
    featured: false,
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <PromoPopup />
      <main className="landing-page">
        <PageAnimations />
        <section className="hero-section" id="home">
          <ParticleFieldLoader />
          <div className="hero-container">
            <div className="hero-copy">
              <span className="eyebrow" data-hero-reveal>
                ENGLISH ACADEMY · KELAS ONLINE & TATAP MUKA
              </span>
              <h1 data-hero-reveal>
                Kursus Bahasa Inggris dengan
                <span>Program Sesuai Jenjang Usia</span>
              </h1>
              <p className="hero-description" data-hero-reveal>
                Pilih program untuk anak, remaja, dewasa, hingga profesional.
                Belajar percaya diri bersama tutor yang mendampingi progresmu.
              </p>
              <div className="hero-actions" data-hero-reveal>
                <a className="button button-primary magnetic-cta" href="#program">
                  Temukan program <ArrowRight size={17} aria-hidden="true" />
                </a>
                <a
                  className="button button-outline"
                  href={whatsappUrl('Halo Haliyora, saya ingin konsultasi kelas Bahasa Inggris.')}
                  target="_blank"
                  rel="noreferrer"
                >
                  <MessageCircle size={17} aria-hidden="true" /> Konsultasi online
                </a>
              </div>
              <div className="hero-proof" data-hero-reveal>
                <div className="proof-avatars" aria-hidden="true">
                  <span>H</span><span>E</span><span>C</span>
                </div>
                <p>
                  <strong>Untuk setiap tahap belajar</strong>
                  <span>Usia 3 tahun hingga kebutuhan profesional</span>
                </p>
              </div>
            </div>
            <div className="hero-visual" data-hero-reveal>
              <div className="hero-collage">
                {heroImages.map(({ src, alt }, index) => (
                  <div
                    className={`hero-collage-tile hero-collage-tile-${index + 1}`}
                    key={src}
                  >
                    <Image
                      src={src}
                      alt={alt}
                      fill
                      priority={index === 0}
                      sizes="(max-width: 760px) 48vw, 24vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
              <div className="hero-photo-note">
                <span className="note-icon"><Sparkles size={18} aria-hidden="true" /></span>
                <span><strong>Coba aja dulu.!</strong><small>Belajar tanpa takut salah</small></span>
              </div>
              <span className="hero-sticker" aria-hidden="true">Gabung<br />Hari Ini</span>
              <span className="hero-sparkle sparkle-one" aria-hidden="true">✳</span>
              <span className="hero-sparkle sparkle-two" aria-hidden="true">✦</span>
            </div>
            <a className="scroll-cue" href="#tentang">
              Kenali Haliyora <ArrowDown size={15} aria-hidden="true" />
            </a>
          </div>
        </section>

        <section
          className="skill-highlights"
          aria-label="Ikon keterampilan Bahasa Inggris"
        >
          <div className="section-container">
            <div className="skill-icons">
              <SkillIconGallery />
            </div>
          </div>
        </section>

        <section className="program-section section-space" id="program">
          <div className="section-container">
            <SectionBanner
              variant="program"
              src="/asset-banner/banner-section-layout-program.png"
              alt="Promo Haliyora mulai dari 100rb untuk berani ngomong bahasa Inggris dari nol — daftarkan diri dan bergabung bersama HEC"
              ctaLabel="Daftar Sekarang"
              href={whatsappUrl(
                'Halo Haliyora, saya ingin mendaftar kelas Bahasa Inggris (mulai Rp100.000). Mohon info jadwal dan caranya.',
              )}
            />
            <ProgramBrowser />
          </div>
        </section>

        <section className="strength-section section-space" id="tentang">
          <div className="section-container">
            <SectionBanner
              variant="tutor"
              src="/asset-banner/banner-section-layout-tutor-online.png"
              alt="haliyora — belajar dengan cara yang seru didampingi mentor yang berpengalaman dan profesional untuk meraih masa depan"
              ctaLabel="Lihat Program"
              href="#program"
            />
            <div className="ugc-hero">
              <span className="ugc-badge">
                <span className="ugc-badge-dot" aria-hidden="true" />                
              </span>
              <h2 className="ugc-title">
                one Platform. <span>Learn.Speak.</span> Learn English with HEC
              </h2>
              <a className="ugc-cta" href="#konsultasi">
                Konsultasi Sekarang{' '}
                <ArrowRight size={17} aria-hidden="true" />
              </a>
              <UgcArcCarousel cards={ugcCards} />
            </div>
          </div>
        </section>

        <ContactLinks />

        <section className="pricing-section section-space" id="paket">
          <div className="section-container">
            <div className="section-heading">
              <h2>
                Program yang pas untuk <span>targetmu.</span>
              </h2>
            </div>
            <div className="pricing-grid">
              {plans.map((plan) => (
                <article
                  className={`pricing-card${plan.featured ? ' pricing-card-featured' : ''}`}
                  key={plan.name}
                >
                  {plan.featured && (
                    <span className="popular-badge">Pilihan populer</span>
                  )}
                  <h3>{plan.name}</h3>
                  <p className="pricing-description">{plan.description}</p>
                  <p className="pricing-amount">{plan.price}</p>
                  <p className="pricing-note">{plan.priceNote}</p>
                  <ul className="pricing-features">
                    {plan.features.map((feature) => (
                      <li key={feature}>
                        <Check size={16} aria-hidden="true" /> {feature}
                      </li>
                    ))}
                  </ul>
                  <a
                    className={`button ${plan.featured ? 'button-primary' : 'button-outline'}`}
                    href={whatsappUrl(`Halo Haliyora, saya ingin konsultasi tentang ${plan.name}.`)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Konsultasi paket <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <PromotionPanel />

        <section className="consultation-section section-space" id="konsultasi">
          <div className="section-container">
            <SectionBanner
              variant="chat"
              src="/asset-banner/banner-section-layout-chat-haiya.png"
              alt="Mau tanya apa hari ini? Tanyakan semua informasi pada Assistant Haiya Ai"
              ctaLabel="Buka konsultasi Haiya Ai"
              event="hec-open-chat"
            />
            <div className="consultation-layout">
              <div className="consultation-copy">
                <ConsultationAssistant />
              </div>
              <div className="consultation-card">
                <div className="consultation-card-heading">
                  <span className="consultation-avatar haiya-avatar"><Sparkles size={19} aria-hidden="true" /></span>
                  <span><strong>Haiya · konsultasi HEC</strong><small>Tim kami siap membantu menjawab pertanyaanmu</small></span>
                  <span className="online-indicator">WhatsApp</span>
                </div>
                <p className="consultation-prompt">
                  Isi data singkat agar tim kami dapat memahami kebutuhanmu:
                </p>
                <a
                  className="haiya-help-link"
                  href={whatsappUrl('Halo Haiya, saya ingin bertanya dan berkonsultasi tentang program belajar Haliyora.')}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="haiya-help-icon">
                    <MessageCircle size={18} aria-hidden="true" />
                  </span>
                  <span>
                    <strong>Tanya Haiya</strong>
                    <small>Dapatkan bantuan dari tim HEC lewat WhatsApp</small>
                  </span>
                  <ArrowUpRight size={17} aria-hidden="true" />
                </a>
                <ConsultationForm />
              </div>
            </div>
          </div>
        </section>

        <section className="testimonial-section section-space" id="testimoni">
          <div className="section-container">
            <div className="section-heading">
              <div>
                <span className="eyebrow eyebrow-dark"></span>
                <h2>Cerita alumni <span>program intensif Pare.</span></h2>
              </div>

            </div>
            <div className="testimonial-grid">
              {testimonials.map((testimonial) => (
                <article className="testimonial-card" key={testimonial.name}>
                  <div className="rating" aria-label="5 dari 5 bintang">
                    <span aria-hidden="true">★★★★★</span>
                    <BookOpenCheck size={17} aria-hidden="true" />
                  </div>
                  <blockquote>“{testimonial.quote}”</blockquote>
                  <div className="testimonial-author">
                    <span className="author-avatar" aria-hidden="true">{testimonial.initials}</span>
                    <span>
                      <strong>{testimonial.name}</strong>
                      <small>{testimonial.detail}</small>
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <ProfilCompany />

        <BlogSection />

        <FaqSection />

      </main>
      <footer className="site-footer">
        <div className="section-container footer-main">
          <div className="footer-brand">
            <a className="brand brand-footer" href="#home">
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
              <li><a href="#tentang">Tentang Haliyora</a></li>
              <li><a href="#profil-company">Profil company</a></li>
              <li><a href="#testimoni">Cerita alumni</a></li>
              <li><a href="#blog">Blog &amp; tips</a></li>
            </ul>
          </nav>
          <nav className="footer-column" aria-label="Program belajar">
            <h2>Program</h2>
            <ul>
              <li><a href="#program">Program belajar</a></li>
              <li><a href="#paket">Paket belajar</a></li>
              <li><a href="#promo">Promo</a></li>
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
              <li><a href="#contact-links">Lokasi & kanal resmi</a></li>
            </ul>
          </nav>
        </div>
        <div className="section-container footer-bottom">
          <span>
            © {new Date().getFullYear()} Haliyora English Course. Seluruh hak
            cipta dilindungi.
          </span>
          <a href="#home">Kembali ke atas <ArrowUpRight size={14} aria-hidden="true" /></a>
        </div>
      </footer>
    </>
  );
}
