'use client';

import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { navigation } from '@/data/navigation';
import EducationHubDropdown from './navbar/EducationHubDropdown';

export default function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const dropdownButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const closeNavigation = () => {
    setMenuOpen(false);
    setOpenDropdown(null);
  };
  const resolveHref = (href: string) =>
    href.startsWith('#') && pathname !== '/' ? `/${href}` : href;

  return (
    <>
      <div className="announcement">
        <span>Mulai belajar dari Rp100.000</span>
        <a href="/promo/paket-bulanan">
          Lihat promo HEC <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
      <header className="site-header">
        <div className="site-header-inner">
          <a
            className="brand"
            href={pathname === '/' ? '#home' : '/'}
            aria-label="Haliyora English Course"
          >
            <Image
              src="/icon/logo-3-nav-webs.png"
              alt=""
              width={140}
              height={40}
              quality={75}
              priority
            />
          </a>
          <button
            ref={menuButtonRef}
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Tutup navigasi' : 'Buka navigasi'}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => {
              setMenuOpen((open) => !open);
              setOpenDropdown(null);
            }}
          >
            {menuOpen ? (
              <X size={22} aria-hidden="true" />
            ) : (
              <Menu size={22} aria-hidden="true" />
            )}
          </button>
          <nav
            id="primary-navigation"
            className={`nav-links${menuOpen ? ' is-open' : ''}`}
            aria-label="Navigasi utama"
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.preventDefault();
                const triggerToFocus = menuOpen
                  ? menuButtonRef.current
                  : dropdownButtonRefs.current[openDropdown ?? ''];
                closeNavigation();
                triggerToFocus?.focus();
              }
            }}
          >
            {navigation.map((item) => {
              const isOpen = openDropdown === item.id;
              const menuId = `nav-dropdown-${item.id}`;

              if (item.id === 'education-hub') {
                return (
                  <EducationHubDropdown
                    key={item.id}
                    item={item}
                    isOpen={isOpen}
                    menuId={menuId}
                    pathname={pathname}
                    onToggle={() =>
                      setOpenDropdown((current) =>
                        current === item.id ? null : item.id,
                      )
                    }
                    onNavigate={closeNavigation}
                    triggerRef={(element) => {
                      dropdownButtonRefs.current[item.id] = element;
                    }}
                  />
                );
              }

              return (
                <div className="nav-dropdown" key={item.id}>
                  <button
                    ref={(element) => {
                      dropdownButtonRefs.current[item.id] = element;
                    }}
                    className="nav-dropdown-trigger"
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={menuId}
                    onClick={() =>
                      setOpenDropdown((current) =>
                        current === item.id ? null : item.id,
                      )
                    }
                  >
                    {item.label}
                    <ChevronDown
                      size={15}
                      aria-hidden="true"
                      className={isOpen ? 'chevron is-open' : 'chevron'}
                    />
                  </button>
                  <div
                    className="nav-dropdown-menu"
                    id={menuId}
                    hidden={!isOpen}
                  >
                    {item.items.map((subitem) => (
                      <a
                        className="nav-dropdown-link"
                        href={resolveHref(subitem.href)}
                        key={subitem.label}
                        aria-current={
                          pathname === subitem.href ? 'page' : undefined
                        }
                        onClick={closeNavigation}
                      >
                        <span>{subitem.label}</span>
                        <small>{subitem.description}</small>
                      </a>
                    ))}
                  </div>
                </div>
              );
            })}
            <a
              className="nav-direct-link"
              href={resolveHref('#paket')}
              onClick={closeNavigation}
            >
              Paket Belajar
            </a>
            <a
              className="nav-direct-link"
              href={resolveHref('#testimoni')}
              onClick={closeNavigation}
            >
              Cerita Alumni
            </a>
            <a
              className="nav-direct-link"
              href={resolveHref('#blog')}
              onClick={closeNavigation}
            >
              Blog
            </a>
            <a
              className="button button-small button-primary nav-cta magnetic-cta"
              href={resolveHref('#konsultasi')}
              onClick={closeNavigation}
            >
              Konsultasi Sekarang <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}
