import Image from 'next/image';
import { ChevronDown } from 'lucide-react';
import type { NavigationGroup } from '@/data/navigation';

const learningPathIcons = [
  { src: '/education-hub/logo-data-plants.png', alt: 'Data Plant' },
  { src: '/education-hub/logo-excel-plants.png', alt: 'Excel Plant' },
  { src: '/education-hub/logo-code-space.png', alt: 'Space Code' },
];

type EducationHubDropdownProps = {
  item: NavigationGroup;
  isOpen: boolean;
  menuId: string;
  pathname: string;
  onToggle: () => void;
  onNavigate: () => void;
  triggerRef: (element: HTMLButtonElement | null) => void;
};

export default function EducationHubDropdown({
  item,
  isOpen,
  menuId,
  pathname,
  onToggle,
  onNavigate,
  triggerRef,
}: EducationHubDropdownProps) {
  return (
    <div className="nav-dropdown education-hub-dropdown">
      <button
        ref={triggerRef}
        className="nav-dropdown-trigger"
        type="button"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={onToggle}
      >
        {item.label}
        <ChevronDown
          size={15}
          aria-hidden="true"
          className={isOpen ? 'chevron is-open' : 'chevron'}
        />
      </button>
      <div className="education-hub-menu" id={menuId} hidden={!isOpen}>
        {item.items.map((subitem) => (
          <a
            className="education-hub-menu-link"
            href={subitem.href}
            key={subitem.href}
            aria-current={pathname === subitem.href ? 'page' : undefined}
            onClick={onNavigate}
          >
            <span className="education-hub-menu-label">{subitem.label}</span>
            <small>{subitem.description}</small>
            {subitem.href === '/education-hub/learning-path' ? (
              <span
                className="education-hub-menu-icons"
                aria-label="Data Plant, Excel Plant, Space Code"
                style={{ display: 'flex', gap: '8px', marginTop: '8px', alignItems: 'center' }}
              >
                {learningPathIcons.map((icon) => (
                  <Image
                    key={icon.src}
                    src={icon.src}
                    alt={icon.alt}
                    width={28}
                    height={28}
                    style={{ objectFit: 'contain' }}
                  />
                ))}
              </span>
            ) : null}
          </a>
        ))}
      </div>
    </div>
  );
}
