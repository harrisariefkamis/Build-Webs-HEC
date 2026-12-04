import { ChevronDown } from 'lucide-react';
import type { NavigationGroup } from '@/data/navigation';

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
      <div
        className="education-hub-menu"
        id={menuId}
        hidden={!isOpen}
      >
        {item.items.map((subitem) => (
          <a
            className="education-hub-menu-link"
            href={subitem.href}
            key={subitem.href}
            aria-current={pathname === subitem.href ? 'page' : undefined}
            onClick={onNavigate}
          >
            <span>{subitem.label}</span>
            <small>{subitem.description}</small>
          </a>
        ))}
      </div>
    </div>
  );
}
