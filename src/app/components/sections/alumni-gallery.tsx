'use client';

import Image from 'next/image';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  MoveHorizontal,
  Play,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';

export type AlumniStory = {
  name: string;
  detail: string;
  quote: string;
  initials: string;
  image: string;
  imageAlt: string;
};

type AlumniGalleryProps = {
  items: AlumniStory[];
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export default function AlumniGallery({ items }: AlumniGalleryProps) {
  const lastIndex = Math.max(0, items.length - 1);
  const initial = Math.min(lastIndex, Math.floor(items.length / 2));
  const positionRef = useRef(initial);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startPosition: number;
    moved: boolean;
  } | null>(null);
  const suppressClickRef = useRef(false);
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [position, setPositionState] = useState(initial);
  const [detailIndex, setDetailIndex] = useState<number | null>(null);

  const active = clamp(Math.round(position), 0, lastIndex);

  const setPosition = (value: number) => {
    positionRef.current = value;
    setPositionState(value);
  };

  const activeIndex = () =>
    clamp(Math.round(positionRef.current), 0, lastIndex);

  const goTo = (index: number) => {
    const target = clamp(index, 0, lastIndex);
    if (target === activeIndex()) return;
    positionRef.current = target;
    setPositionState(target);
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (!event.isPrimary) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startPosition: positionRef.current,
      moved: false,
    };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const stage = event.currentTarget;
    const delta = event.clientX - drag.startX;

    if (!drag.moved) {
      if (Math.abs(delta) < 6) return;
      drag.moved = true;
      stage.classList.add('is-dragging');
      stage.setPointerCapture(event.pointerId);
    }

    const card = stage.querySelector<HTMLElement>('.alumni-slide');
    const step = Math.max(76, (card?.offsetWidth ?? 210) * 0.56);
    setPosition(
      clamp(drag.startPosition - delta / step, -0.3, lastIndex + 0.3),
    );
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    const stage = event.currentTarget;
    stage.classList.remove('is-dragging');
    if (stage.hasPointerCapture(event.pointerId)) {
      stage.releasePointerCapture(event.pointerId);
    }
    if (drag.moved) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
      setPosition(clamp(Math.round(positionRef.current), 0, lastIndex));
    }
  };

  const handleClickCapture = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!suppressClickRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClickRef.current = false;
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goTo(activeIndex() - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(activeIndex() + 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      goTo(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      goTo(lastIndex);
    }
  };

  const openDetail = (index: number) => {
    setDetailIndex(index);
    dialogRef.current?.showModal();
  };

  const detailItem = detailIndex === null ? null : items[detailIndex];

  return (
    <div className="alumni-gallery">
      <div className="alumni-gallery-head">
        <div className="alumni-gallery-heading">
          <span className="alumni-eyebrow">
            <span className="alumni-eyebrow-dot" aria-hidden="true" />
            
          </span>
          <h2 className="alumni-title" id="alumni-heading">
            Cerita alumni <span>program intensif Pare.</span>
          </h2>
        </div>
        <button
          type="button"
          className="alumni-cta"
          onClick={() => openDetail(activeIndex())}
        >
          Lihat Detail
          <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>

      <div
        className="alumni-gallery-carousel"
        role="region"
        aria-roledescription="carousel"
        aria-labelledby="alumni-heading"
      >
        <div
          className="alumni-stage"
          tabIndex={0}
          role="group"
          aria-label="Kipas cerita alumni, geser atau gunakan tombol panah untuk menjelajah"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={handleKeyDown}
          onClickCapture={handleClickCapture}
        >
          <button
            type="button"
            className="alumni-arrow alumni-arrow-prev"
            onClick={() => goTo(active - 1)}
            disabled={active === 0}
            aria-label="Cerita alumni sebelumnya"
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </button>

          {items.map((item, index) => {
            const offset = index - position;
            const abs = Math.abs(offset);
            const angle = clamp(offset * 16, -30, 30);
            const turn = clamp(offset * -10, -22, 22);
            const scale = 1 - Math.min(0.2, abs * 0.09);
            const opacity = 1 - Math.min(0.62, Math.max(0, abs - 0.1) * 0.34);
            const zIndex = 100 - Math.round(abs * 12);
            const style: React.CSSProperties = {
              transform: `translateX(calc(${offset.toFixed(3)} * var(--fan-spread))) translateY(calc(${abs.toFixed(3)} * var(--fan-drop))) rotate(${angle.toFixed(2)}deg) rotateY(${turn.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
              opacity: opacity.toFixed(3),
              zIndex,
            };

            return (
              <article
                className="alumni-slide"
                key={item.name}
                style={style}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} dari ${items.length}: ${item.name}`}
                aria-hidden={Math.abs(offset) > 1.5 ? 'true' : undefined}
              >
                <div className="alumni-card">
                  <button
                    type="button"
                    className="alumni-card-open"
                    onClick={() => openDetail(index)}
                    tabIndex={Math.abs(offset) > 1.5 ? -1 : undefined}
                    aria-label={`Lihat detail cerita ${item.name}`}
                  >
                    <span className="alumni-card-photo">
                      <Image
                        src={item.image}
                        alt={item.imageAlt}
                        fill
                        quality={75}
                        sizes="(max-width: 760px) 54vw, 232px"
                        className="alumni-card-img"
                      />
                      <span className="alumni-card-shade" aria-hidden="true" />
                    </span>
                    <span className="alumni-card-copy">
                      <span className="alumni-card-name">{item.name}</span>
                      <span className="alumni-card-role">{item.detail}</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="alumni-float-play"
                    onClick={() => openDetail(index)}
                    tabIndex={Math.abs(offset) > 1.5 ? -1 : undefined}
                    aria-label={`Putar cerita ${item.name}`}
                  >
                    <Play size={17} fill="currentColor" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}

          <button
            type="button"
            className="alumni-arrow alumni-arrow-next"
            onClick={() => goTo(active + 1)}
            disabled={active === lastIndex}
            aria-label="Cerita alumni berikutnya"
          >
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="alumni-controls">
          <div className="alumni-markers" role="group" aria-label="Pilih cerita alumni">
            {items.map((item, index) => (
              <button
                key={item.name}
                type="button"
                className="alumni-marker"
                aria-current={index === active ? 'true' : undefined}
                aria-label={`Ke cerita ${index + 1}: ${item.name}`}
                onClick={() => goTo(index)}
              />
            ))}
          </div>
          <button
            type="button"
            className="alumni-drag-hint"
            onClick={() => goTo(active >= lastIndex ? 0 : active + 1)}
            aria-label="Geser ke cerita alumni berikutnya"
          >
            <span className="alumni-drag-icon" aria-hidden="true">
              <MoveHorizontal size={15} />
            </span>
            <span>Geser untuk jelajah</span>
          </button>
        </div>
      </div>

      <p className="visually-hidden" role="status" aria-live="polite">
        {items[active]
          ? `Cerita ${active + 1} dari ${items.length}: ${items[active].name}`
          : ''}
      </p>

      <dialog
        ref={dialogRef}
        className="alumni-dialog"
        aria-labelledby="alumni-detail-title"
        onClose={() => setDetailIndex(null)}
      >
        {detailItem ? (
          <div className="alumni-dialog-card">
            <div className="alumni-dialog-media">
              <Image
                src={detailItem.image}
                alt={detailItem.imageAlt}
                fill
                quality={80}
                sizes="(max-width: 700px) 92vw, 360px"
                className="alumni-dialog-img"
              />
              <span className="alumni-dialog-shade" aria-hidden="true" />
              <form method="dialog" className="alumni-dialog-close-form">
                <button
                  type="submit"
                  className="alumni-dialog-close"
                  aria-label="Tutup detail cerita"
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </form>
              <span className="alumni-dialog-badge">
                <Play size={12} fill="currentColor" aria-hidden="true" />
                Alumni Pare
              </span>
            </div>
            <div className="alumni-dialog-body">
              <div className="alumni-dialog-rating" aria-label="5 dari 5 bintang">
                <span aria-hidden="true">★★★★★</span>
                <BookOpenCheck size={17} aria-hidden="true" />
              </div>
              <span className="alumni-eyebrow">
                <span className="alumni-eyebrow-dot" aria-hidden="true" />
                Cerita Alumni
              </span>
              <h2 id="alumni-detail-title">{detailItem.name}</h2>
              <p className="alumni-dialog-role">{detailItem.detail}</p>
              <blockquote>“{detailItem.quote}”</blockquote>
              <div className="alumni-dialog-footer">
                <span className="alumni-dialog-avatar" aria-hidden="true">
                  {detailItem.initials}
                </span>
                <a
                  className="alumni-dialog-cta"
                  href="#konsultasi"
                  onClick={() => dialogRef.current?.close()}
                >
                  Konsultasi Sekarang
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
