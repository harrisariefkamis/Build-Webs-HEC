'use client';

import Image, { getImageProps } from 'next/image';
import { Play, UsersRound, X } from 'lucide-react';
import { useRef } from 'react';

type TutorVideoCardProps = {
  title: string;
  detail: string;
  number?: string;
  image?: string;
  poster?: string;
};

export default function TutorVideoCard({
  title,
  detail,
  number = '03',
  image = '/tutor-image/tutor online.jpg',
  poster = '/tutor-image/tutor online.jpg',
}: TutorVideoCardProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { props: optimizedPoster } = getImageProps({
    alt: '',
    src: poster,
    width: 735,
    height: 490,
    quality: 90,
  });

  return (
    <>
      <article
        className={`feature-card tutor-video-card ${number === '01' ? 'feature-card-1' : 'feature-card-3'}`}
      >
        <div className="tutor-card-copy">
          <span className="strength-icon strength-icon-3">
            <UsersRound size={22} strokeWidth={1.8} aria-hidden="true" />
          </span>
          <span className="feature-number">{number}</span>
          <div>
            <h3>{title}</h3>
            <p>{detail}</p>
          </div>
          <button
            type="button"
            className="tutor-watch-button"
            onClick={() => dialogRef.current?.showModal()}
            aria-label="Tonton video tutor online"
          >
            <Play size={16} fill="currentColor" aria-hidden="true" />
            Tonton tutor online
          </button>
        </div>
        <div className="tutor-card-media">
          <Image
            src={image}
            alt="Tutor mendampingi pembelajaran online"
            fill
            quality={90}
            sizes="(min-width: 1024px) 220px, 45vw"
            className="object-cover"
          />
          <span className="tutor-live-badge">
            <span aria-hidden="true" />
            Kelas live
          </span>
        </div>
      </article>

      <dialog
        ref={dialogRef}
        className="tutor-video-dialog"
        aria-labelledby="tutor-video-title"
      >
        <div className="tutor-dialog-header">
          <div>
            <span>HEC ONLINE</span>
            <h2 id="tutor-video-title">Tutor mendampingi dari mana saja</h2>
          </div>
          <form method="dialog">
            <button
              type="submit"
              className="tutor-dialog-close"
              aria-label="Tutup video"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </form>
        </div>
        <video
          controls
          playsInline
          preload="metadata"
          poster={optimizedPoster.src}
          className="tutor-dialog-video"
        >
          <source src="/tutor-image/tutor-online-hec.mp4" type="video/mp4" />
        </video>
      </dialog>
    </>
  );
}
