import Image from 'next/image';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { whatsappUrl } from '@/data/site-content';
import type { EducationHubItem } from '@/types/education-hub';

type HubItemCardProps = {
  item: EducationHubItem;
};

export default function HubItemCard({ item }: HubItemCardProps) {
  return (
    <article className="hub-item-card" id={item.id}>
      <div className="hub-item-profile">
        <div className="hub-item-logo">
          <Image
            src={item.logo}
            alt=""
            width={180}
            height={120}
          />
        </div>
        <span className="hub-item-category">{item.category}</span>
      </div>

      <div className="hub-item-content">
        <h2>{item.name}</h2>
        <p>{item.description}</p>
        <details className="hub-item-details">
          <summary>
            Lihat detail
            <ChevronDown size={16} aria-hidden="true" />
          </summary>
          <p>{item.details}</p>
        </details>
        <a
          className="button button-primary hub-item-cta"
          href={whatsappUrl(item.whatsappMessage)}
          target="_blank"
          rel="noreferrer"
        >
          {item.ctaLabel}
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
