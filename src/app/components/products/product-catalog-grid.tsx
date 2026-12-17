'use client';

import Image from 'next/image';
import { useEffect, useId, useState } from 'react';
import {
  ArrowUpRight,
  PackageOpen,
  ShoppingBag,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { previewProducts } from '@/data/produk-hec';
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
const legacyProductDescription =
  'Tanyakan ukuran, warna, dan ketersediaan produk melalui WhatsApp.';
const previewProductsBySlug = new Map(
  previewProducts.map((product) => [product.slug, product] as const),
);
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

function formatOptionLabel(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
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
  const previewProduct = previewProductsBySlug.get(product.slug);
  const variantGroupId = useId();
  const sizes =
    product.sizes.length > 0
      ? product.sizes
      : previewProduct?.sizes ?? [];
  const colors =
    product.colors.length > 0
      ? product.colors
      : previewProduct?.colors ?? [];
  const description =
    product.description === legacyProductDescription && previewProduct
      ? previewProduct.description
      : product.description;
  const [size, setSize] = useState(sizes[0] ?? '');
  const [color, setColor] = useState(colors[0] ?? '');
  const whatsappLink =
    getSafePurchaseUrl('whatsapp', product.purchase_links.whatsapp) ??
    whatsappUrl(
      `Halo Haliyora, saya ingin bertanya tentang ${product.name}${
        size ? ` ukuran ${size}` : ''
      }${color ? ` warna ${formatOptionLabel(color)}` : ''}.`,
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
            sizes="(max-width: 640px) 48vw, (max-width: 1024px) 31vw, 23vw"
          />
        ) : (
          <PackageOpen size={44} strokeWidth={1.4} aria-hidden="true" />
        )}
        {isPreview && <span className="product-preview-badge">Pratinjau</span>}
      </div>
      <div className="product-card-content">
        <p className="product-category">{product.category.name}</p>
        <h3>{product.name}</h3>
        <p className="product-description">{description}</p>
        {product.activities.length > 0 && (
          <div className="product-card-activities">
            <span className="product-card-activities-label">Cocok untuk</span>
            <ul>
              {product.activities.map((activity) => (
                <li key={activity}>{formatOptionLabel(activity)}</li>
              ))}
            </ul>
          </div>
        )}
        <p className="product-price">
          {product.price === null
            ? 'Harga belum tersedia'
            : formatPrice(product.price)}
        </p>
        {(sizes.length > 0 || colors.length > 0) && (
          <div className="product-options">
            {sizes.length > 0 && (
              <fieldset className="product-variant">
                <legend>Ukuran</legend>
                <div className="product-size-options">
                  {sizes.map((option) => (
                    <label className="product-size-option" key={option}>
                      <input
                        type="radio"
                        name={`${variantGroupId}-size`}
                        value={option}
                        checked={size === option}
                        onChange={() => setSize(option)}
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            {colors.length > 0 && (
              <fieldset className="product-variant">
                <legend>
                  Warna <span>{color ? formatOptionLabel(color) : ''}</span>
                </legend>
                <div className="product-color-options">
                  {colors.map((option) => (
                    <label
                      className="product-color-option"
                      data-color={option.toLowerCase()}
                      key={option}
                      title={formatOptionLabel(option)}
                    >
                      <input
                        type="radio"
                        name={`${variantGroupId}-color`}
                        value={option}
                        checked={color === option}
                        onChange={() => setColor(option)}
                      />
                      <span className="product-color-swatch" aria-hidden="true" />
                      <span className="visually-hidden">
                        {formatOptionLabel(option)}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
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
              <ShoppingCart size={16} aria-hidden="true" />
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
    queueMicrotask(() => {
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
    });
  }, []);

  useEffect(() => {
    if (!cartReady) return;

    try {
      window.localStorage.setItem(cartStorageKey, JSON.stringify(cart));
      window.dispatchEvent(new Event('hec-cart-updated'));
    } catch (error) {
      console.error('Unable to save the HEC product cart.', error);
      queueMicrotask(() =>
        setCartStatus('Keranjang tidak dapat disimpan di perangkat ini.'),
      );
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
                      {line.color
                        ? `Warna ${formatOptionLabel(line.color)}`
                        : 'Warna dikonfirmasi'} ·{' '}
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
