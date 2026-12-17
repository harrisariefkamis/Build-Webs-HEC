'use client';

import Image, { type StaticImageData } from 'next/image';
import { ArrowUpRight } from 'lucide-react';

export type SectionBannerVariant = 'program' | 'promo' | 'tutor' | 'chat';

type SectionBannerProps = {
  src: string | StaticImageData;
  alt: string;
  ctaLabel: string;
  variant: SectionBannerVariant;
  href?: string;
  event?: string;
  sizes?: string;
};

const defaultSizes = '(max-width: 1248px) calc(100vw - 48px), 1200px';

export default function SectionBanner({
  src,
  alt,
  ctaLabel,
  variant,
  href,
  event,
  sizes = defaultSizes,
}: SectionBannerProps) {
  const ctaContent = (
    <>
      <span className="section-banner-cta-label">{ctaLabel}</span>
      <ArrowUpRight
        className="section-banner-cta-icon"
        size={16}
        aria-hidden="true"
      />
    </>
  );

  return (
    <article className={`section-banner section-banner--${variant}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        quality={78}
        className="section-banner-media"
      />
      {event ? (
        <button
          type="button"
          className="section-banner-cta"
          onClick={() => {
            window.dispatchEvent(new Event(event));
          }}
        >
          {ctaContent}
        </button>
      ) : (
        <a className="section-banner-cta" href={href}>
          {ctaContent}
        </a>
      )}
    </article>
  );
}
