'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  ChevronDown,
  Compass,
  Gift,
  GraduationCap,
  Home,
  Info,
  Sparkles,
  Tag,
  Trophy,
  X,
} from 'lucide-react';
import {
  dashboardPrimaryNav,
  dashboardSecondaryNav,
  type DashboardNavItem,
} from '@/data/dashboard-navigation';

function NavIcon({ icon }: { icon: DashboardNavItem['icon'] }) {
  switch (icon) {
    case 'home':
      return <Home size={18} aria-hidden="true" />;
    case 'journey':
      return <Compass size={18} aria-hidden="true" />;
    case 'dictionary':
      return <BookOpen size={18} aria-hidden="true" />;
    case 'class':
      return <GraduationCap size={18} aria-hidden="true" />;
    case 'program':
      return <Sparkles size={18} aria-hidden="true" />;
    case 'challenge':
      return <Trophy size={18} aria-hidden="true" />;
    case 'certificate':
      return <Award size={18} aria-hidden="true" />;
    case 'promo':
      return <Tag size={18} aria-hidden="true" />;
    case 'voucher':
      return <Gift size={18} aria-hidden="true" />;
    case 'about':
      return <Info size={18} aria-hidden="true" />;
  }
}

export default function DashboardSidebar({
  mobileOpen,
  onCloseMobile,
}: {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const pathname = usePathname();
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    dictionary: pathname.startsWith('/dashboard/dictionary'),
    'my-class': pathname.startsWith('/dashboard/my-class'),
  });

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderNavItem = (item: DashboardNavItem) => {
    const hasChildren = Boolean(item.children && item.children.length > 0);
    const isActive =
      item.href === '/dashboard'
        ? pathname === '/dashboard'
        : pathname === item.href || pathname.startsWith(`${item.href}/`);
    const isExpanded = Boolean(expandedGroups[item.id]);

    if (hasChildren && item.children) {
      return (
        <div className="dash-nav-group" key={item.id}>
          <button
            type="button"
            className={`dash-nav-item dash-nav-trigger${isActive ? ' is-active' : ''}`}
            aria-expanded={isExpanded}
            aria-controls={`dash-submenu-${item.id}`}
            onClick={() => toggleGroup(item.id)}
          >
            <span className="dash-nav-item-label">
              <NavIcon icon={item.icon} />
              <span>{item.label}</span>
              {item.badge && <span className="dash-nav-badge">{item.badge}</span>}
            </span>
            <ChevronDown
              size={15}
              aria-hidden="true"
              className={`dash-nav-chevron${isExpanded ? ' is-open' : ''}`}
            />
          </button>
          <div
            id={`dash-submenu-${item.id}`}
            className="dash-nav-submenu"
            hidden={!isExpanded}
          >
            {item.children.map((child) => {
              const childActive = pathname === child.href;
              return (
                <Link
                  key={child.href}
                  href={child.href}
                  className={`dash-nav-sublink${childActive ? ' is-active' : ''}`}
                  aria-current={childActive ? 'page' : undefined}
                  onClick={onCloseMobile}
                >
                  {child.label}
                </Link>
              );
            })}
          </div>
        </div>
      );
    }

    return (
      <Link
        key={item.id}
        href={item.href}
        className={`dash-nav-item${isActive ? ' is-active' : ''}`}
        aria-current={isActive ? 'page' : undefined}
        onClick={onCloseMobile}
      >
        <span className="dash-nav-item-label">
          <NavIcon icon={item.icon} />
          <span>{item.label}</span>
        </span>
      </Link>
    );
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="dash-sidebar-backdrop"
          aria-hidden="true"
          onClick={onCloseMobile}
        />
      )}
      <aside
        className={`dash-sidebar${mobileOpen ? ' is-mobile-open' : ''}`}
        aria-label="Navigasi Dashboard Haliyora"
      >
        <div className="dash-sidebar-brand">
          <Link href="/dashboard" className="dash-brand-link" onClick={onCloseMobile}>
            <Image
              src="/icon/logo-2-webs-HEC.png"
              alt="Haliyora English Course"
              width={144}
              height={41}
              priority
              className="dash-brand-logo"
            />
            <span className="dash-brand-caption">Haliyora English Course (HEC)</span>
          </Link>
          <button
            type="button"
            className="dash-sidebar-close"
            onClick={onCloseMobile}
            aria-label="Tutup menu dashboard"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="dash-sidebar-nav" aria-label="Menu utama belajar">
          <p className="dash-nav-section-label">Menu Utama</p>
          <div className="dash-nav-list">
            {dashboardPrimaryNav.map(renderNavItem)}
          </div>

          <hr className="dash-nav-divider" />

          <p className="dash-nav-section-label">Lainnya</p>
          <div className="dash-nav-list">
            {dashboardSecondaryNav.map(renderNavItem)}
          </div>
        </nav>
      </aside>
    </>
  );
}
