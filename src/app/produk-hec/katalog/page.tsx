import type { Metadata } from 'next';
import Image from 'next/image';
import SiteHeader from '@/app/components/layout/site-header';
import SiteFooter from '@/app/components/layout/site-footer';
import ProductCatalogGrid from '@/app/components/products/product-catalog-grid';
import {
  getProductCatalog,
  parseProductFilters,
} from '@/lib/supabase/queries/produk-hec';
import {
  productCategories,
  type ProductCategoryId,
  type ProductCatalogResult,
  type ProductActivity,
  type ProductGender,
  type ProductSort,
  type ProductStore,
  type ShippingType,
} from '@/types/produk-hec';

export const metadata: Metadata = {
  title: 'Katalog Produk HEC | Haliyora English Course',
  description:
    'Jelajahi merchandise Haliyora English Course, lihat variasi produk, dan tanyakan pembelian melalui WhatsApp.',
};

type CatalogSearchParams = Record<string, string | string[] | undefined>;

const genderOptions: { value: ProductGender; label: string }[] = [
  { value: 'male', label: 'Pria' },
  { value: 'female', label: 'Wanita' },
  { value: 'unisex', label: 'Unisex' },
  { value: 'kids', label: 'Anak' },
];

const categoryOptions: { value: ProductCategoryId; label: string }[] =
  productCategories.map(({ id, name }) => ({ value: id, label: name }));

const activityOptions: { value: ProductActivity; label: string }[] = [
  { value: 'everyday', label: 'Harian' },
  { value: 'training', label: 'Latihan' },
  { value: 'outdoor', label: 'Outdoor' },
  { value: 'school', label: 'Sekolah' },
  { value: 'work', label: 'Kerja' },
];

const storeOptions: { value: ProductStore; label: string }[] = [
  { value: 'hec', label: 'Toko HEC' },
  { value: 'shopee', label: 'Shopee' },
  { value: 'tokopedia', label: 'Tokopedia' },
];

const shippingOptions: { value: ShippingType; label: string }[] = [
  { value: 'courier', label: 'Kurir' },
  { value: 'instant', label: 'Instant' },
  { value: 'pickup', label: 'Ambil di tempat' },
];

const sortOptions: { value: ProductSort; label: string }[] = [
  { value: 'newest', label: 'Terbaru' },
  { value: 'price_asc', label: 'Harga terendah' },
  { value: 'price_desc', label: 'Harga tertinggi' },
];

function toSearchParams(searchParams: CatalogSearchParams) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (typeof value === 'string') {
      params.set(key, value);
    } else if (Array.isArray(value)) {
      value.forEach((entry) => params.append(key, entry));
    }
  }
  return params;
}

export default async function ProductCatalogPage({
  searchParams,
}: {
  searchParams?: Promise<CatalogSearchParams>;
}) {
  const resolvedSearchParams = searchParams ? await searchParams : {};
  const params = toSearchParams(resolvedSearchParams);
  const parsedFilters = parseProductFilters(params);
  let catalog: ProductCatalogResult = {
    products: [],
    count: 0,
    page: 1,
    pageSize: 16,
    totalPages: 0,
    source: 'preview',
  };
  let pageError: string | null = null;

  if ('error' in parsedFilters) {
    pageError = parsedFilters.error;
  } else {
    try {
      catalog = await getProductCatalog(parsedFilters.filters);
    } catch (error) {
      console.error('Unable to render the HEC product catalog.', error);
      pageError = 'Katalog belum dapat dimuat. Silakan coba beberapa saat lagi.';
    }
  }

  const filters = 'filters' in parsedFilters ? parsedFilters.filters : null;
  const hasAdvancedFilters = Boolean(
    filters &&
      (filters.gender ||
        filters.minPrice !== null ||
        filters.maxPrice !== null ||
        filters.color ||
        filters.size ||
        filters.activity ||
        filters.store ||
        filters.shipping),
  );

  return (
    <>
      <SiteHeader />
      <main className="product-catalog-page">
        <section className="product-catalog-hero" aria-labelledby="catalog-title">
          <div className="section-container product-catalog-hero-grid">
            <div className="product-catalog-hero-copy">
              <p className="eyebrow eyebrow-dark">MERCHANDISE HALIYORA</p>
              <h1 id="catalog-title">Produk HEC</h1>
              <p>
                Jelajahi pilihan produk HEC dan konsultasikan ukuran, harga,
                serta pengiriman sebelum memesan.
              </p>
            </div>
            <Image
              className="product-catalog-hero-image"
              src="/produk/poster-1.png"
              alt="Poster merchandise HEC menampilkan pilihan produk dan keterampilan Bahasa Inggris."
              width={560}
              height={560}
              priority
              sizes="(max-width: 760px) 90vw, 42vw"
            />
          </div>
        </section>

        <div className="section-container product-catalog-content">
          {catalog.source === 'preview' && (
            <aside className="product-preview-notice">
              Katalog menampilkan pratinjau kategori. Harga, ukuran, warna,
              stok, dan tautan toko belum tersedia; konfirmasikan detail melalui
              WhatsApp.
            </aside>
          )}

          <section className="product-filter-panel" aria-labelledby="filter-title">
            <div className="product-filter-heading">
              <div>
                <p className="eyebrow eyebrow-dark">TEMUKAN PRODUK</p>
                <h2 id="filter-title">Filter produk</h2>
                <p className="product-filter-description">
                  Pilih kategori atau buka filter lanjutan untuk menyaring
                  pilihan yang tersedia.
                </p>
              </div>
            </div>
            <search aria-label="Filter katalog produk">
              <form
                action="/produk-hec/katalog"
                method="get"
                aria-labelledby="filter-title"
              >
                <div className="product-filter-primary">
                  <label>
                    Kategori
                    <select
                      name="category"
                      defaultValue={filters?.category ?? ''}
                    >
                      <option value="">Semua kategori</option>
                      {categoryOptions.map((option) => (
                        <option value={option.value} key={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Urutkan
                    <select name="sort" defaultValue={filters?.sort ?? 'newest'}>
                      {sortOptions.map((option) => (
                        <option value={option.value} key={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <details
                  className="product-filter-advanced"
                  open={hasAdvancedFilters}
                >
                  <summary>Filter lanjutan</summary>
                  <div className="product-filter-grid">
                    <label>
                      Gender
                      <select name="gender" defaultValue={filters?.gender ?? ''}>
                        <option value="">Semua</option>
                        {genderOptions.map((option) => (
                          <option value={option.value} key={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Harga minimum (Rp.10.000)
                      <input
                        type="number"
                        name="min_price"
                        min="0"
                        step="1"
                        inputMode="numeric"
                        defaultValue={filters?.minPrice ?? ''}
                      />
                    </label>
                    <label>
                      Harga maksimum (Rp.500.000)
                      <input
                        type="number"
                        name="max_price"
                        min="0"
                        step="1"
                        inputMode="numeric"
                        defaultValue={filters?.maxPrice ?? ''}
                      />
                    </label>
                    <label>
                      Warna
                      <input
                        type="search"
                        name="color"
                        maxLength={60}
                        defaultValue={filters?.color ?? ''}
                        placeholder="Contoh: navy"
                      />
                    </label>
                    <label>
                      Ukuran
                      <input
                        type="search"
                        name="size"
                        maxLength={60}
                        defaultValue={filters?.size ?? ''}
                        placeholder="Contoh: M"
                      />
                    </label>
                    <label>
                      Aktivitas
                      <select
                        name="activity"
                        defaultValue={filters?.activity ?? ''}
                      >
                        <option value="">Semua aktivitas</option>
                        {activityOptions.map((option) => (
                          <option value={option.value} key={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Toko
                      <select name="store" defaultValue={filters?.store ?? ''}>
                        <option value="">Semua toko</option>
                        {storeOptions.map((option) => (
                          <option value={option.value} key={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Tipe pengiriman
                      <select
                        name="shipping"
                        defaultValue={filters?.shipping ?? ''}
                      >
                        <option value="">Semua tipe</option>
                        {shippingOptions.map((option) => (
                          <option value={option.value} key={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                </details>
                <div className="product-filter-actions">
                  <button className="button button-primary" type="submit">
                    Terapkan filter
                  </button>
                  <a className="product-filter-reset" href="/produk-hec/katalog">
                    Hapus filter
                  </a>
                </div>
              </form>
            </search>
          </section>

          {pageError ? (
            <p className="product-catalog-error" role="alert">{pageError}</p>
          ) : (
            <>
              <ProductCatalogGrid {...catalog} />
              {catalog.totalPages > 1 && (
                <nav className="product-pagination" aria-label="Halaman katalog">
                  {catalog.page > 1 && (
                    <a href={getPageHref(params, catalog.page - 1)}>
                      Halaman sebelumnya
                    </a>
                  )}
                  <span>
                    Halaman {catalog.page} dari {catalog.totalPages}
                  </span>
                  {catalog.page < catalog.totalPages && (
                    <a href={getPageHref(params, catalog.page + 1)}>
                      Halaman berikutnya
                    </a>
                  )}
                </nav>
              )}
            </>
          )}
        </div>
      </main>
      <SiteFooter anchorPrefix="/" />
    </>
  );
}

function getPageHref(params: URLSearchParams, page: number) {
  const nextParams = new URLSearchParams(params);
  if (page === 1) {
    nextParams.delete('page');
  } else {
    nextParams.set('page', String(page));
  }
  return `/produk-hec/katalog?${nextParams.toString()}`;
}
