'use client';

import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { useRef, useState, type KeyboardEvent } from 'react';
import {
  programCategories,
  programs,
  whatsappUrl,
  type ProgramCategory,
  type ProgramTheme,
} from '@/data/site-content';

const programThemeStyles: Record<
  ProgramTheme,
  { card: string; accent: string; badge: string }
> = {
  dasher: { card: 'border-lime-200 bg-[#f2ffde]', accent: 'text-lime-800', badge: 'bg-lime-100 text-lime-800' },
  runner: { card: 'border-rose-200 bg-[#fbecef]', accent: 'text-rose-800', badge: 'bg-rose-100 text-rose-800' },
  sprinter: { card: 'border-amber-200 bg-[#fff5d9]', accent: 'text-amber-800', badge: 'bg-amber-100 text-amber-800' },
  ranger: { card: 'border-sky-200 bg-[#edf7fd]', accent: 'text-sky-800', badge: 'bg-sky-100 text-sky-800' },
  explorer: { card: 'border-amber-200 bg-[#fff9dc]', accent: 'text-amber-800', badge: 'bg-amber-100 text-amber-800' },
  ielts: { card: 'border-emerald-200 bg-[#e9f8ef]', accent: 'text-emerald-800', badge: 'bg-emerald-100 text-emerald-800' },
  toefl: { card: 'border-cyan-200 bg-[#e8fbfa]', accent: 'text-cyan-800', badge: 'bg-cyan-100 text-cyan-800' },
  private: { card: 'border-teal-200 bg-teal-50', accent: 'text-teal-800', badge: 'bg-teal-100 text-teal-800' },
  corporate: { card: 'border-sky-200 bg-[#eaf3fa]', accent: 'text-sky-800', badge: 'bg-sky-100 text-sky-800' },
};

export default function ProgramBrowser() {
  const [activeCategory, setActiveCategory] = useState<ProgramCategory>(
    programCategories[0].id,
  );
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const visiblePrograms = programs.filter(
    (program) => program.category === activeCategory,
  );
  const activeCategoryDescription = programCategories.find(
    (category) => category.id === activeCategory,
  )?.description;

  const selectTab = (index: number) => {
    const category = programCategories[index];

    if (!category) {
      return;
    }

    setActiveCategory(category.id);
    tabRefs.current[index]?.focus();
  };

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | undefined;

    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % programCategories.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + programCategories.length) % programCategories.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = programCategories.length - 1;
    }

    if (nextIndex !== undefined) {
      event.preventDefault();
      selectTab(nextIndex);
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-3 sm:p-6">
      <div
        className="mx-auto flex w-fit max-w-full flex-nowrap gap-1 overflow-x-auto rounded-full border-4 border-white bg-teal-50 p-1"
        role="tablist"
        aria-label="Kategori program"
      >
        {programCategories.map((category, index) => {
          const isActive = activeCategory === category.id;

          return (
            <button
              key={category.id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              id={`program-tab-${category.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              className={`relative min-h-11 shrink-0 rounded-full px-4 text-xs font-semibold transition-colors after:absolute after:inset-x-4 after:bottom-1 after:h-0 after:border-b-2 after:content-[''] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-500 ${
                isActive
                  ? 'bg-[var(--color-indigo)] text-white shadow-sm after:border-white forced-colors:after:border-[Highlight]'
                  : 'text-slate-600 hover:bg-white hover:text-[var(--color-indigo)] after:border-transparent'
              }`}
              onClick={() => setActiveCategory(category.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      <p className="mb-5 mt-4 text-sm leading-6 text-slate-600">
        {activeCategoryDescription}
      </p>

      <div
        id="program-panel"
        className="outline-none focus-visible:rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-yellow-500"
        role="tabpanel"
        aria-labelledby={`program-tab-${activeCategory}`}
        tabIndex={0}
      >
        <div className="grid auto-rows-fr grid-cols-1 items-stretch gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visiblePrograms.map((program) => {
            const theme = programThemeStyles[program.theme];

            return (
              <article
                className={`group grid h-full min-h-[142px] min-w-0 grid-cols-[minmax(0,1fr)_96px] overflow-hidden rounded-2xl border shadow-sm sm:grid-cols-[minmax(0,1fr)_110px] motion-safe:transition motion-safe:duration-200 motion-safe:hover:-translate-y-1 motion-safe:hover:shadow-lg ${theme.card}`}
                key={program.name}
              >
                  <div className="relative col-start-2 row-start-1 h-full min-h-[142px] overflow-hidden bg-slate-100">
                  <Image
                    src={program.image}
                    alt={`Suasana pembelajaran untuk ${program.name}`}
                    fill
                    quality={75}
                    sizes="(min-width: 640px) 110px, 96px"
                    className="object-cover object-center motion-safe:transition motion-safe:duration-300 motion-safe:group-hover:scale-[1.03]"
                  />
                </div>

                  <div className="col-start-1 row-start-1 flex min-w-0 flex-col px-4 py-4">
                    <h3 className="text-base font-semibold leading-5 text-slate-950">
                      {program.name}
                    </h3>
                    <p className={`mt-1 text-xs font-bold ${theme.accent}`}>
                      {program.audience}
                    </p>
                    <p className="mt-1 text-xs leading-[1.45] text-slate-600">
                      {program.description}
                    </p>
                    <a
                      className="mt-auto inline-flex min-h-9 items-start gap-1 pt-2 text-xs font-bold text-[var(--color-brand-dark)] transition-colors hover:text-[var(--color-indigo)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-500"
                      href={whatsappUrl(`Halo Haliyora, saya ingin bertanya tentang program ${program.name}.`)}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Konsultasi detail program ${program.name}`}
                    >
                      Detail Program {program.name}
                      <ArrowUpRight size={14} className="mt-px shrink-0" aria-hidden="true" />
                    </a>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <p className="mb-0 mt-5 text-center text-xs leading-5 text-slate-500">
        Belum yakin program yang tepat? Ceritakan usia dan target belajarmu saat
        konsultasi.
      </p>
    </div>
  );
}
