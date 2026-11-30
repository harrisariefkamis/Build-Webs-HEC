'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  PackageOpen,
  Plus,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { whatsappUrl } from '@/data/site-content';
import type {
  Product,
  ProductCatalogResult,
  PurchaseChannel,
} from '@/types/produk-hec';

type CartLine = {
  key: string;
  productId: string;
  name: string;
  price: number | null;
  size: string | null;
  color: string | null;
  quantity: number;
};

const cartStorageKey = 'hec-product-cart';
const purchaseHosts: Record<PurchaseChannel, string[]> = {
  whatsapp: ['api.whatsapp.com', 'wa.me'],
  shopee: ['shopee.co.id', 'www.shopee.co.id'],
  tokopedia: ['tokopedia.com', 'www.tokopedia.com'],
};

function isCartLine(value: unknown): value is CartLine {
  if (!value || typeof value !== 'object') return false;
  const line = value as Partial<CartLine>;

  return (
    typeof line.key === 'string' &&
    typeof line.productId === 'string' &&
    typeof line.name === 'string' &&
    (line.price === null ||
      (typeof line.price === 'number' && Number.isSafeInteger(line.price))) &&
    (line.size === null || typeof line.size === 'string') &&
    (line.color === null || typeof line.color === 'string') &&
    typeof line.quantity === 'number' &&
    Number.isSafeInteger(line.quantity) &&
    line.quantity > 0 &&
    line.quantity <= 99
  );
}

function getSafePurchaseUrl(
  channel: PurchaseChannel,
  value: string | undefined,
) {
  if (!value) return null;

  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || !purchaseHosts[channel].includes(url.hostname)) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(price);
}

function ProductCard({
  product,
  isPreview,
  onAdd,
}: {
  product: Product;
  isPreview: boolean;
  onAdd: (product: Product, size: string | null, color: string | null) => void;
}) {
  const [size, setSize] = useState(product.sizes[0] ?? '');
  const [color, setColor] = useState(product.colors[0] ?? '');
  const whatsappLink =
    getSafePurchaseUrl('whatsapp', product.purchase_links.whatsapp) ??
    whatsappUrl(
      `Halo Haliyora, saya ingin bertanya tentang ${product.name}${
        size ? ` ukuran ${size}` : ''
      }${color ? ` warna ${color}` : ''}.`,
    );
  const marketplaceLinks = (
    ['shopee', 'tokopedia'] as const
  ).flatMap((channel) => {
    const href = getSafePurchaseUrl(channel, product.purchase_links[channel]);
    return href ? [{ channel, href }] : [];
  });

  return (
    <article className="product-card">
      <div className="product-card-image">
        {product.image_url ? (
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 320px"
          />
        ) : (
          <PackageOpen size={44} strokeWidth={1.4} aria-hidden="true" />
        )}
        {isPreview && <span className="product-preview-badge">Pratinjau</span>}
      </div>
      <div className="product-card-content">
        <p className="product-category">{product.category.name}</p>
        <h3>{product.name}</h3>
        <p className="product-description">{product.description}</p>
        <p className="product-price">
          {product.price === null
            ? 'Harga belum tersedia'
            : formatPrice(product.price)}
        </p>
        <dl className="product-details">
          <div>
            <dt>Ukuran</dt>
            <dd>{product.sizes.length ? product.sizes.join(', ') : 'Tanyakan'}</dd>
          </div>
          <div>
            <dt>Warna</dt>
            <dd>{product.colors.length ? product.colors.join(', ') : 'Tanyakan'}</dd>
          </div>
        </dl>
        {!isPreview && (product.sizes.length > 0 || product.colors.length > 0) && (
          <div className="product-options">
            {product.sizes.length > 0 && (
              <label>
                Ukuran
                <select value={size} onChange={(event) => setSize(event.target.value)}>
                  {product.sizes.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label>
            )}
            {product.colors.length > 0 && (
              <label>
                Warna
                <select value={color} onChange={(event) => setColor(event.target.value)}>
                  {product.colors.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </label>
            )}
          </div>
        )}
        <div className="product-actions">
          <a
            className="button button-primary product-buy-link"
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            {isPreview || product.price === null
              ? 'Tanyakan via WhatsApp'
              : 'Beli via WhatsApp'}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          {marketplaceLinks.map(({ channel, href }) => (
            <a
              className="product-marketplace-link"
              href={href}
              key={channel}
              target="_blank"
              rel="noopener noreferrer"
            >
              {channel === 'shopee' ? 'Shopee' : 'Tokopedia'}
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ))}
          {!isPreview && (
            <button
              className="product-cart-add"
              type="button"
              onClick={() => onAdd(product, size || null, color || null)}
            >
              <Plus size={16} aria-hidden="true" />
              Tambah ke keranjang
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default function ProductCatalogGrid({
  products,
  count,
  source,
}: ProductCatalogResult) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartReady, setCartReady] = useState(false);
  const [cartStatus, setCartStatus] = useState('');
  const isPreview = source === 'preview';

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(cartStorageKey);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const validLines = parsed.filter(isCartLine);
          if (validLines.length !== parsed.length) {
            console.error('Discarding invalid entries from the saved product cart.');
          }
          setCart(validLines.slice(0, 50));
        } else {
          console.error('Stored HEC product cart is not a valid list.');
        }
      }
    } catch (error) {
      console.error('Unable to read the saved HEC product cart.', error);
    } finally {
      setCartReady(true);
    }
  }, []);

  useEffect(() => {
    if (!cartReady) return;

    try {
      window.localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    } catch (error) {
      console.error('Unable to save the HEC product cart.', error);
      setCartStatus('Keranjang tidak dapat disimpan di perangkat ini.');
    }
  }, [cart, cartReady]);

  const addToCart = (
    product: Product,
    size: string | null,
    color: string | null,
  ) => {
    const key = `${product.id}:${size ?? ''}:${color ?? ''}`;
    if (!cart.some((line) => line.key === key) && cart.length >= 50) {
      setCartStatus('Keranjang sudah mencapai batas 50 jenis produk.');
      return;
    }

    setCart((current) => {
      const existing = current.find((line) => line.key === key);
      if (existing) {
        return current.map((line) =>
          line.key === key
            ? { ...line, quantity: Math.min(line.quantity + 1, 99) }
            : line,
        );
      }

      return [
        ...current,
        {
          key,
          productId: product.id,
          name: product.name,
          price: product.price,
          size,
          color,
          quantity: 1,
        },
      ];
    });
    setCartStatus(`${product.name} ditambahkan ke keranjang.`);
  };

  const removeFromCart = (key: string) => {
    setCart((current) => current.filter((line) => line.key !== key));
    setCartStatus('Produk dihapus dari keranjang.');
  };

  const totalQuantity = cart.reduce((total, line) => total + line.quantity, 0);
  const hasUnpricedItems = cart.some((line) => line.price === null);
  const subtotal = cart.reduce(
    (total, line) => total + (line.price ?? 0) * line.quantity,
    0,
  );
  const checkoutMessage = [
    'Halo Haliyora, saya ingin memesan Produk HEC:',
    ...cart.map(
      (line) =>
        `- ${line.name} x${line.quantity}${
          line.size ? `, ukuran ${line.size}` : ''
        }${line.color ? `, warna ${line.color}` : ''}${
          line.price === null ? ', harga mohon dikonfirmasi' : ''
        }`,
    ),
  ].join('\n');

  return (
    <section className="product-results" aria-labelledby="product-results-heading">
      <div className="product-results-heading">
        <div>
          <p className="eyebrow eyebrow-dark">KATALOG PRODUK HEC</p>
          <h2 id="product-results-heading">
            {count} {count === 1 ? 'produk' : 'produk'} ditemukan
          </h2>
        </div>
        <button
          className="product-cart-toggle"
          type="button"
          aria-expanded={cartOpen}
          aria-controls="product-cart-panel"
          onClick={() => setCartOpen((open) => !open)}
        >
          <ShoppingBag size={18} aria-hidden="true" />
          Keranjang ({totalQuantity})
        </button>
      </div>

      <p className="visually-hidden" role="status" aria-live="polite">
        {cartStatus}
      </p>

      <section
        className="product-cart-panel"
        id="product-cart-panel"
        aria-labelledby="product-cart-heading"
        hidden={!cartOpen}
      >
        <div className="product-cart-panel-heading">
          <h3 id="product-cart-heading">Keranjang belanja</h3>
          {cart.length > 0 && (
            <button type="button" onClick={() => setCart([])}>
              Kosongkan keranjang
            </button>
          )}
        </div>
        {cart.length === 0 ? (
          <p>Keranjang masih kosong.</p>
        ) : (
          <>
            <ul className="product-cart-list">
              {cart.map((line) => (
                <li key={line.key}>
                  <div>
                    <strong>{line.name}</strong>
                    <span>
                      {line.size ? `Ukuran ${line.size}` : 'Ukuran dikonfirmasi'} ·{' '}
                      {line.color ? `Warna ${line.color}` : 'Warna dikonfirmasi'} ·{' '}
                      {line.quantity} item
                    </span>
                    <span>
                      {line.price === null
                        ? 'Harga dikonfirmasi via WhatsApp'
                        : formatPrice(line.price * line.quantity)}
                    </span>
                  </div>
                  <button
                    type="button"
                    aria-label={`Hapus ${line.name} dari keranjang`}
                    onClick={() => removeFromCart(line.key)}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <p className="product-cart-total">
              {hasUnpricedItems
                ? `Subtotal sementara ${formatPrice(subtotal)}; harga produk yang belum tersedia dikonfirmasi via WhatsApp.`
                : `Subtotal ${formatPrice(subtotal)}`}
            </p>
            <a
              className="button button-primary"
              href={whatsappUrl(checkoutMessage)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Lanjutkan pesanan via WhatsApp
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </>
        )}
      </section>

      {products.length === 0 ? (
        <div className="product-empty-state">
          <PackageOpen size={34} aria-hidden="true" />
          <h3>Produk belum ditemukan</h3>
          <p>Coba ubah filter atau hapus sebagian pilihan filter.</p>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isPreview={isPreview}
              onAdd={addToCart}
            />
          ))}
        </div>
      )}
    </section>
  );
}
