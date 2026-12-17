'use client';

import Image, { getImageProps } from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  MoveHorizontal,
  Play,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

export type UgcCard = {
  src: string;
  alt: string;
  tag: string;
  title: string;
  detail: string;
};

type UgcArcCarouselProps = {
  cards: UgcCard[];
  videoSrc?: string;
  videoPoster?: string;
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export default function UgcArcCarousel({
  cards,
  videoSrc = '/tutor-image/tutor-online-hec.mp4',
  videoPoster = '/tutor-image/tutor online.jpg',
}: UgcArcCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const activeRef = useRef(0);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startLeft: number;
    moved: boolean;
  } | null>(null);
  const [active, setActive] = useState(0);
  const [videoTitle, setVideoTitle] = useState('');
  const [status, setStatus] = useState('');

  const { props: posterProps } = getImageProps({
    alt: '',
    src: videoPoster,
    width: 735,
    height: 490,
    quality: 75,
  });

  const nearestIndex = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 0;
    const center = track.scrollLeft + track.clientWidth / 2;
    let best = 0;
    let bestDistance = Number.POSITIVE_INFINITY;
    slideRefs.current.forEach((slide, index) => {
      if (!slide) return;
      const distance = Math.abs(
        slide.offsetLeft + slide.offsetWidth / 2 - center,
      );
      if (distance < bestDistance) {
        bestDistance = distance;
        best = index;
      }
    });
    return best;
  }, []);

  const goTo = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track || !cards.length) return;
      const target = ((index % cards.length) + cards.length) % cards.length;
      const slide = slideRefs.current[target];
      if (!slide) return;
      const reduce = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      track.scrollTo({
        left:
          slide.offsetLeft +
          slide.offsetWidth / 2 -
          track.clientWidth / 2,
        behavior: reduce ? 'auto' : 'smooth',
      });
    },
    [cards.length],
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const reduceQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    );
    let frame = 0;

    const applyArc = () => {
      frame = 0;
      const center = track.scrollLeft + track.clientWidth / 2;
      slideRefs.current.forEach((slide) => {
        if (!slide) return;
        if (reduceQuery.matches) {
          slide.style.transform = '';
          slide.style.opacity = '';
          slide.style.zIndex = '';
          return;
        }
        const distance =
          (slide.offsetLeft + slide.offsetWidth / 2 - center) /
          (slide.offsetWidth * 0.92);
        const d = clamp(distance, -2.4, 2.4);
        const lift = Math.min(88, 26 * Math.pow(Math.abs(d), 1.55));
        const rotate = clamp(d * -7, -14, 14);
        const tilt = clamp(d * -16, -30, 30);
        const scale = 1 - Math.min(0.16, Math.abs(d) * 0.07);
        const opacity = 1 - Math.min(0.4, Math.abs(d) * 0.16);
        slide.style.transform = `translate3d(0, ${lift.toFixed(1)}px, 0) rotate(${rotate.toFixed(2)}deg) rotateY(${tilt.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        slide.style.opacity = opacity.toFixed(3);
        slide.style.zIndex = String(100 - Math.round(Math.abs(d) * 10));
      });
    };

    const requestArc = () => {
      if (!frame) frame = window.requestAnimationFrame(applyArc);
    };

    requestArc();
    track.addEventListener('scroll', requestArc, { passive: true });
    const observer = new ResizeObserver(requestArc);
    observer.observe(track);
    reduceQuery.addEventListener('change', requestArc);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      track.removeEventListener('scroll', requestArc);
      observer.disconnect();
      reduceQuery.removeEventListener('change', requestArc);
    };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let settle = 0;
    const syncActive = () => {
      const index = nearestIndex();
      if (index !== activeRef.current) {
        activeRef.current = index;
        setActive(index);
      }
      return index;
    };

    const handleScroll = () => {
      syncActive();
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        const index = syncActive();
        const card = cards[index];
        if (card) {
          setStatus(
            `Video ${index + 1} dari ${cards.length}: ${card.title}`,
          );
        }
      }, 160);
    };

    syncActive();
    track.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      track.removeEventListener('scroll', handleScroll);
      window.clearTimeout(settle);
    };
  }, [cards, nearestIndex]);

  const handlePointerDown = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const target = event.target as HTMLElement;
    if (target.closest('button, a, dialog')) return;
    const track = trackRef.current;
    if (!track) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startLeft: track.scrollLeft,
      moved: false,
    };
    track.classList.add('is-dragging');
    track.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (
    event: React.PointerEvent<HTMLDivElement>,
  ) => {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag || !track || drag.pointerId !== event.pointerId) return;
    const delta = event.clientX - drag.startX;
    if (Math.abs(delta) > 4) drag.moved = true;
    track.scrollLeft = drag.startLeft - delta;
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const track = trackRef.current;
    if (!drag || !track) return;
    dragRef.current = null;
    track.classList.remove('is-dragging');
    if (track.hasPointerCapture(event.pointerId)) {
      track.releasePointerCapture(event.pointerId);
    }
    if (drag.moved) goTo(nearestIndex());
  };

  const openVideo = (title: string) => {
    setVideoTitle(title);
    dialogRef.current?.showModal();
  };

  return (
    <div
      className="ugc-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Galeri video suasana belajar Haliyora"
    >
      <div className="ugc-track-wrap">
        <button
          type="button"
          className="ugc-arrow ugc-arrow-prev"
          onClick={() => goTo(activeRef.current - 1)}
          aria-label="Video sebelumnya"
        >
          <ArrowLeft size={19} aria-hidden="true" />
        </button>
        <div
          className="ugc-track"
          ref={trackRef}
          tabIndex={0}
          role="group"
          aria-label="Deretan video pendek, geser untuk menjelajah"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          {cards.map((card, index) => (
            <article
              className="ugc-slide"
              key={card.title}
              ref={(element) => {
                slideRefs.current[index] = element;
              }}
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} dari ${cards.length}: ${card.title}`}
            >
              <div className="ugc-card">
                <Image
                  src={card.src}
                  alt={card.alt}
                  fill
                  quality={75}
                  sizes="(max-width: 760px) 68vw, 252px"
                  className="ugc-card-img"
                />
                <span className="ugc-card-shade" aria-hidden="true" />
                <span className="ugc-card-tag">{card.tag}</span>
                <button
                  type="button"
                  className="ugc-play"
                  onClick={() => openVideo(card.title)}
                  aria-label={`Putar video: ${card.title}`}
                >
                  <Play size={18} fill="currentColor" aria-hidden="true" />
                </button>
                <div className="ugc-card-copy">
                  <h3>{card.title}</h3>
                  <p>{card.detail}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
        <button
          type="button"
          className="ugc-arrow ugc-arrow-next"
          onClick={() => goTo(activeRef.current + 1)}
          aria-label="Video berikutnya"
        >
          <ArrowRight size={19} aria-hidden="true" />
        </button>
      </div>

      <div className="ugc-footer">
        <div className="ugc-markers" role="group" aria-label="Pilih video">
          {cards.map((card, index) => (
            <button
              key={card.title}
              type="button"
              className="ugc-marker"
              aria-current={index === active ? 'true' : undefined}
              aria-label={`Ke video ${index + 1}: ${card.title}`}
              onClick={() => goTo(index)}
            />
          ))}
        </div>
        <button
          type="button"
          className="ugc-drag-hint"
          onClick={() => goTo(activeRef.current + 1)}
          aria-label="Geser ke video berikutnya"
        >
          <MoveHorizontal size={16} aria-hidden="true" />
          <span>Geser untuk jelajah</span>
        </button>
      </div>

      <p className="visually-hidden" role="status" aria-live="polite">
        {status}
      </p>

      <dialog
        ref={dialogRef}
        className="tutor-video-dialog"
        aria-labelledby="ugc-video-title"
        onClose={() => {
          dialogRef.current
            ?.querySelector('video')
            ?.pause();
        }}
      >
        <div className="tutor-dialog-header">
          <div>
            <span>HEC VIDEO</span>
            <h2 id="ugc-video-title">
              {videoTitle || 'Suasana belajar di Haliyora'}
            </h2>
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
          poster={posterProps.src}
          className="tutor-dialog-video"
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
      </dialog>
    </div>
  );
}
