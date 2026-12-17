"use client";

import Image from 'next/image';

const skillIcons = [
  { label: 'Listening', image: '/icon/karakter-3D-listening.png' },
  { label: 'Reading', image: '/icon/karakter-3D-reading.png' },
  { label: 'Speaking', image: '/icon/karakter-3D-speaking.png' },
  { label: 'Writing', image: '/icon/karakter-3D-writing.png' },
];

const activeSkillAnimations = new WeakMap<HTMLButtonElement, Animation>();

function animateSkillIcon(button: HTMLButtonElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  activeSkillAnimations.get(button)?.cancel();
  const animation = button.animate(
    [
      {
        transform: 'translateY(0)',
        easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
      },
      {
        transform: 'translateY(-26px)',
        easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      { transform: 'translateY(0)' },
    ],
    { duration: 650, fill: 'none' },
  );
  activeSkillAnimations.set(button, animation);
  animation.addEventListener(
    'finish',
    () => {
      if (activeSkillAnimations.get(button) === animation) {
        activeSkillAnimations.delete(button);
      }
    },
    { once: true },
  );
}

export default function SkillIconGallery() {
  return (
    <div className="skill-icons-grid">
      {skillIcons.map(({ label, image }) => (
        <button
          key={label}
          aria-label={`Gerakkan karakter ${label}`}
          className="skill-icon-trigger"
          onClick={(event) => animateSkillIcon(event.currentTarget)}
          type="button"
        >
          <Image
            src={image}
            alt=""
            className="skill-icon-image"
            width={280}
            height={280}
            quality={75}
            sizes="(max-width: 760px) 42vw, 220px"
          />
        </button>
      ))}
    </div>
  );
}
