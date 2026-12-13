'use client';

import {
  ArrowUpRight,
  ChevronDown,
  CircleHelp,
  Compass,
  KeyRound,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  ShieldEllipsis,
  ShoppingCart,
  Trophy,
  UserRound,
  X,
} from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { navigation } from '@/data/navigation';
import {
  accountSubMenuItems,
  type AccountSubMenuItem,
} from '@/data/dashboard-navigation';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import EducationHubDropdown from './navbar/EducationHubDropdown';

const CART_STORAGE_KEY = 'hec-product-cart';

function AccountItemIcon({ id }: { id: AccountSubMenuItem['id'] }) {
  switch (id) {
    case 'points':
      return <Trophy size={15} aria-hidden="true" />;
    case '2fa':
      return <ShieldEllipsis size={15} aria-hidden="true" />;
    case 'security':
      return <ShieldCheck size={15} aria-hidden="true" />;
    case 'change-password':
      return <KeyRound size={15} aria-hidden="true" />;
    case 'faq':
      return <CircleHelp size={15} aria-hidden="true" />;
  }
}

function readCartCount(): number {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return 0;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return 0;
    return parsed.reduce<number>((total, line) => {
      const quantity =
        line && typeof line === 'object' && 'quantity' in line
          ? Number((line as { quantity?: unknown }).quantity)
          : 0;
      return total + (Number.isFinite(quantity) && quantity > 0 ? quantity : 0);
    }, 0);
  } catch {
    return 0;
  }
}

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [userLabel, setUserLabel] = useState<string | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const dropdownButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    let active = true;

    queueMicrotask(() => {
      if (active) setCartCount(readCartCount());
    });

    const refreshCart = () => {
      if (active) setCartCount(readCartCount());
    };
    window.addEventListener('storage', refreshCart);
    window.addEventListener('focus', refreshCart);
    window.addEventListener('hec-cart-updated', refreshCart);

    return () => {
      active = false;
      window.removeEventListener('storage', refreshCart);
      window.removeEventListener('focus', refreshCart);
      window.removeEventListener('hec-cart-updated', refreshCart);
    };
  }, []);

  useEffect(() => {
    let active = true;
    try {
      const supabase = createSupabaseBrowserClient();
      void supabase.auth.getUser().then(({ data }) => {
        if (!active || !data.user) return;
        const metaName =
          typeof data.user.user_metadata?.full_name === 'string'
            ? data.user.user_metadata.full_name.trim()
            : '';
        const fallback = data.user.email?.split('@')[0] ?? 'Akun';
        setUserLabel((metaName || fallback).split(' ')[0]);
      });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!active) return;
        if (!session?.user) {
          setUserLabel(null);
          return;
        }
        const metaName =
          typeof session.user.user_metadata?.full_name === 'string'
            ? session.user.user_metadata.full_name.trim()
            : '';
        const fallback = session.user.email?.split('@')[0] ?? 'Akun';
        setUserLabel((metaName || fallback).split(' ')[0]);
      });

      return () => {
        active = false;
        subscription.unsubscribe();
      };
    } catch {
      return () => {
        active = false;
      };
    }
  }, []);

  const closeNavigation = () => {
    setMenuOpen(false);
    setOpenDropdown(null);
  };
  const resolveHref = (href: string) =>
    href.startsWith('#') && pathname !== '/' ? `/${href}` : href;

  const handleSignOut = async () => {
    closeNavigation();
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } finally {
      setUserLabel(null);
      router.refresh();
    }
  };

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
            <a
              className="nav-direct-link nav-dashboard-link"
              href="/dashboard"
              aria-current={pathname.startsWith('/dashboard') ? 'page' : undefined}
              onClick={closeNavigation}
            >
              <LayoutDashboard size={15} aria-hidden="true" />
              <span>Dashboard</span>
            </a>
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
              className="nav-direct-link nav-cart-link"
              href="/produk-hec/katalog"
              aria-label={
                cartCount > 0
                  ? `Keranjang belanja, ${cartCount} item`
                  : 'Keranjang belanja'
              }
              onClick={closeNavigation}
            >
              <ShoppingCart size={16} aria-hidden="true" />
              {cartCount > 0 ? (
                <span className="nav-cart-badge">{cartCount}</span>
              ) : null}
            </a>
            {userLabel ? (
              <div className="nav-dropdown">
                <button
                  ref={(element) => {
                    dropdownButtonRefs.current.account = element;
                  }}
                  className="nav-dropdown-trigger nav-auth-link"
                  type="button"
                  aria-expanded={openDropdown === 'account'}
                  aria-controls="nav-dropdown-account"
                  onClick={() =>
                    setOpenDropdown((current) =>
                      current === 'account' ? null : 'account',
                    )
                  }
                >
                  <UserRound size={15} aria-hidden="true" />
                  <span>{userLabel}</span>
                  <ChevronDown
                    size={15}
                    aria-hidden="true"
                    className={
                      openDropdown === 'account' ? 'chevron is-open' : 'chevron'
                    }
                  />
                </button>
                <div
                  className="nav-dropdown-menu"
                  id="nav-dropdown-account"
                  hidden={openDropdown !== 'account'}
                >
                  <a
                    className="nav-dropdown-link"
                    href="/dashboard"
                    onClick={closeNavigation}
                  >
                    <span>Dashboard Belajar</span>
                    <small>Buka Homepage, My Class, dan latihan online.</small>
                  </a>
                  <a
                    className="nav-dropdown-link"
                    href="/dashboard/journey-lab"
                    onClick={closeNavigation}
                  >
                    <span>Journey Lab &amp; Radar</span>
                    <small>Pantau progres Speaking, Reading, Writing, Listening.</small>
                  </a>
                  {accountSubMenuItems.map((item) => (
                    <a
                      className="nav-dropdown-link"
                      href={item.href}
                      key={item.id}
                      onClick={closeNavigation}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '7px',
                        }}
                      >
                        <AccountItemIcon id={item.id} />
                        {item.label}
                      </span>
                      <small>{item.description}</small>
                    </a>
                  ))}
                  <button
                    type="button"
                    className="nav-dropdown-link"
                    style={{ textAlign: 'left', border: 0, background: 'transparent', cursor: 'pointer', width: '100%' }}
                    onClick={() => void handleSignOut()}
                  >
                    <span style={{ color: '#9f1239', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <LogOut size={14} aria-hidden="true" /> Sign Out
                    </span>
                    <small>Keluar dari sesi akun HEC Anda.</small>
                  </button>
                </div>
              </div>
            ) : (
              <a
                className="nav-direct-link nav-auth-link"
                href="/login"
                aria-current={pathname === '/login' ? 'page' : undefined}
                onClick={closeNavigation}
              >
                <LogIn size={15} aria-hidden="true" />
                <span>Masuk</span>
              </a>
            )}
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
