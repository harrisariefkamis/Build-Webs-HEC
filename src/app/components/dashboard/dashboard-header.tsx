'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  CircleHelp,
  ExternalLink,
  KeyRound,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  ShieldEllipsis,
  ShoppingCart,
  Trash2,
  Trophy,
  UserRound,
} from 'lucide-react';
import { accountSubMenuItems, type AccountSubMenuItem } from '@/data/dashboard-navigation';
import { whatsappUrl } from '@/data/site-content';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { useDashboard } from './dashboard-provider';

function AccountItemIcon({ id }: { id: AccountSubMenuItem['id'] }) {
  switch (id) {
    case 'points':
      return <Trophy size={16} aria-hidden="true" />;
    case '2fa':
      return <ShieldEllipsis size={16} aria-hidden="true" />;
    case 'security':
      return <ShieldCheck size={16} aria-hidden="true" />;
    case 'change-password':
      return <KeyRound size={16} aria-hidden="true" />;
    case 'faq':
      return <CircleHelp size={16} aria-hidden="true" />;
  }
}

export default function DashboardHeader({
  onOpenSidebar,
}: {
  onOpenSidebar: () => void;
}) {
  const router = useRouter();
  const { user, totalPoints, cartLines, cartCount, removeCartLine } = useDashboard();
  const [searchQuery, setSearchQuery] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const headerActionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (
        headerActionsRef.current &&
        !headerActionsRef.current.contains(event.target as Node)
      ) {
        setCartOpen(false);
        setAccountOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setCartOpen(false);
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const q = searchQuery.trim();
    if (!q) {
      router.push('/dashboard/my-class');
      return;
    }
    router.push(`/dashboard/my-class?q=${encodeURIComponent(q)}`);
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } catch {
      // Redirect even if client init fails
    } finally {
      setAccountOpen(false);
      router.replace('/login');
      router.refresh();
    }
  };

  const cartCheckoutMessage = [
    'Halo Haliyora, saya ingin memesan Produk HEC dari Dashboard:',
    ...cartLines.map(
      (line) =>
        `- ${line.name} x${line.quantity}${line.size ? `, ukuran ${line.size}` : ''}${
          line.color ? `, warna ${line.color}` : ''
        }`,
    ),
  ].join('\n');

  return (
    <header className="dash-header">
      <div className="dash-header-left">
        <button
          type="button"
          className="dash-mobile-menu-btn"
          onClick={onOpenSidebar}
          aria-label="Buka menu navigasi dashboard"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
        <search className="dash-search-wrap">
          <form className="dash-search-form" onSubmit={handleSearch}>
            <Search size={16} className="dash-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Cari modul Speaking, Reading, Grammar..."
              aria-label="Cari materi belajar"
            />
          </form>
        </search>
        <Link href="/" className="dash-public-home-link">
          <span>Beranda Publik</span>
          <ExternalLink size={14} aria-hidden="true" />
        </Link>
      </div>

      <div className="dash-header-right" ref={headerActionsRef}>
        <Link
          href="/dashboard/account/points"
          className="dash-points-pill"
          title="Lihat rincian Poin Belajar"
        >
          <Trophy size={15} aria-hidden="true" />
          <span>{totalPoints} Poin</span>
        </Link>

        <div className="dash-popover-anchor">
          <button
            type="button"
            className="dash-cart-btn"
            aria-label={`Keranjang belanja (${cartCount} item)`}
            aria-expanded={cartOpen}
            aria-controls="dash-cart-dropdown"
            onClick={() => {
              setCartOpen((open) => !open);
              setAccountOpen(false);
            }}
          >
            <ShoppingCart size={18} aria-hidden="true" />
            {cartCount > 0 && <span className="dash-cart-badge">{cartCount}</span>}
          </button>

          {cartOpen && (
            <section
              id="dash-cart-dropdown"
              className="dash-dropdown-panel dash-cart-panel"
              aria-label="Ringkasan keranjang Produk HEC"
            >
              <div className="dash-dropdown-header">
                <strong>Keranjang Produk HEC</strong>
                <span>{cartCount} item</span>
              </div>
              {cartLines.length === 0 ? (
                <div className="dash-cart-empty">
                  <p>Keranjang merchandise kamu masih kosong.</p>
                  <Link
                    href="/produk-hec/katalog"
                    className="dash-inline-cta"
                    onClick={() => setCartOpen(false)}
                  >
                    Jelajahi Katalog HEC
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <>
                  <ul className="dash-cart-list">
                    {cartLines.map((line) => (
                      <li key={line.key} className="dash-cart-item">
                        <div>
                          <strong>{line.name}</strong>
                          <small>
                            {line.quantity}x
                            {line.size ? ` · ${line.size}` : ''}
                            {line.color ? ` · ${line.color}` : ''}
                          </small>
                        </div>
                        <button
                          type="button"
                          aria-label={`Hapus ${line.name}`}
                          onClick={() => removeCartLine(line.key)}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="dash-cart-actions">
                    <a
                      href={whatsappUrl(cartCheckoutMessage)}
                      target="_blank"
                      rel="noreferrer"
                      className="button button-small button-primary"
                    >
                      Pesan via WhatsApp
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                    <Link
                      href="/produk-hec/katalog"
                      className="dash-inline-cta"
                      onClick={() => setCartOpen(false)}
                    >
                      Buka Katalog
                    </Link>
                  </div>
                </>
              )}
            </section>
          )}
        </div>

        <div className="dash-popover-anchor">
          <button
            type="button"
            className="dash-account-btn"
            aria-expanded={accountOpen}
            aria-controls="dash-account-dropdown"
            onClick={() => {
              setAccountOpen((open) => !open);
              setCartOpen(false);
            }}
          >
            <span className="dash-account-avatar" aria-hidden="true">
              <UserRound size={16} />
            </span>
            <span className="dash-account-name">{user.fullName}</span>
            <ChevronDown
              size={15}
              aria-hidden="true"
              className={`dash-nav-chevron${accountOpen ? ' is-open' : ''}`}
            />
          </button>

          {accountOpen && (
            <div
              id="dash-account-dropdown"
              className="dash-dropdown-panel dash-account-panel"
              role="region"
              aria-label="Menu Akun Pengguna"
            >
              <div className="dash-account-summary">
                <strong>{user.fullName}</strong>
                <span>{user.email}</span>
                <span className="dash-account-score-badge">
                  <Trophy size={13} aria-hidden="true" />
                  Skor Point: {totalPoints}
                </span>
              </div>

              <div className="dash-account-links">
                {accountSubMenuItems.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    className="dash-account-link"
                    onClick={() => setAccountOpen(false)}
                  >
                    <span className="dash-account-link-icon">
                      <AccountItemIcon id={item.id} />
                    </span>
                    <span className="dash-account-link-copy">
                      <strong>{item.label}</strong>
                      <small>{item.description}</small>
                    </span>
                  </Link>
                ))}
              </div>

              <div className="dash-account-signout-wrap">
                <button
                  type="button"
                  className="dash-account-signout"
                  disabled={signingOut}
                  onClick={() => void handleSignOut()}
                >
                  <LogOut size={16} aria-hidden="true" />
                  <span>{signingOut ? 'Keluar...' : 'Sign Out'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
