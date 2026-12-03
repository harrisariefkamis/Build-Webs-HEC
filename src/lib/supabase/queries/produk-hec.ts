import { filterPreviewProducts } from '@/data/produk-hec';
import {
  productCategories,
  type Product,
  type ProductActivity,
  type ProductCatalogResult,
  type ProductCategoryId,
  type ProductFilters,
  type ProductGender,
  type ProductSort,
  type ProductStore,
  type ShippingType,
} from '@/types/produk-hec';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const genders = new Set<ProductGender>(['male', 'female', 'unisex', 'kids']);
const activities = new Set<ProductActivity>([
  'everyday',
  'training',
  'outdoor',
  'school',
  'work',
]);
const stores = new Set<ProductStore>(['hec', 'shopee', 'tokopedia']);
const shippingTypes = new Set<ShippingType>(['courier', 'instant', 'pickup']);
const sorts = new Set<ProductSort>(['newest', 'price_asc', 'price_desc']);
const categoryIds = new Set(productCategories.map(({ id }) => id));
const categories = new Set<ProductCategoryId>(
  productCategories.map(({ id }) => id),
);

function isSupportedImageUrl(value: string) {
  if (value.startsWith('/') && !value.startsWith('//')) return true;

  try {
    const url = new URL(value);
    return (
      url.protocol === 'https:' &&
      (url.hostname.endsWith('.supabase.co') ||
        url.hostname === 'images.unsplash.com')
    );
  } catch {
    return false;
  }
}

export type ParsedProductFilters =
  | { filters: ProductFilters }
  | { error: string };

function getOptionalEnum<T extends string>(
  params: URLSearchParams,
  name: string,
  values: Set<T>,
): T | null | 'invalid' {
  const value = params.get(name)?.trim();
  if (!value) return null;
  return values.has(value as T) ? (value as T) : 'invalid';
}

function getPrice(params: URLSearchParams, name: string) {
  const value = params.get(name)?.trim();
  if (!value) return null;

  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : 'invalid';
}

function getPositiveInteger(
  params: URLSearchParams,
  name: string,
  fallback: number,
  maximum: number,
) {
  const value = params.get(name)?.trim();
  if (!value) return fallback;

  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 && parsed <= maximum
    ? parsed
    : 'invalid';
}

function getTextFilter(params: URLSearchParams, name: string) {
  const value = params.get(name)?.trim();
  if (!value) return null;
  return value.length <= 60 ? value : 'invalid';
}

export function parseProductFilters(
  params: URLSearchParams,
): ParsedProductFilters {
  const category = getOptionalEnum(params, 'category', categories);
  const gender = getOptionalEnum(params, 'gender', genders);
  const activity = getOptionalEnum(params, 'activity', activities);
  const store = getOptionalEnum(params, 'store', stores);
  const shipping = getOptionalEnum(params, 'shipping', shippingTypes);
  const sort = getOptionalEnum(params, 'sort', sorts);
  const minPrice = getPrice(params, 'min_price');
  const maxPrice = getPrice(params, 'max_price');
  const color = getTextFilter(params, 'color');
  const size = getTextFilter(params, 'size');
  const page = getPositiveInteger(params, 'page', 1, 100000);
  const pageSize = getPositiveInteger(params, 'page_size', 16, 48);

  if (
    category === 'invalid' ||
    gender === 'invalid' ||
    activity === 'invalid' ||
    store === 'invalid' ||
    shipping === 'invalid' ||
    sort === 'invalid' ||
    minPrice === 'invalid' ||
    maxPrice === 'invalid' ||
    color === 'invalid' ||
    size === 'invalid' ||
    page === 'invalid' ||
    pageSize === 'invalid'
  ) {
    return { error: 'Filter katalog tidak valid.' };
  }

  if (
    typeof minPrice === 'number' &&
    typeof maxPrice === 'number' &&
    minPrice > maxPrice
  ) {
    return { error: 'Harga minimum tidak boleh melebihi harga maksimum.' };
  }

  return {
    filters: {
      category,
      gender,
      minPrice,
      maxPrice,
      color,
      size,
      activity,
      store,
      shipping,
      sort: sort ?? 'newest',
      page,
      pageSize,
    },
  };
}

export async function getProductCatalog(
  filters: ProductFilters,
): Promise<ProductCatalogResult> {
  const supabase = createSupabaseServerClient();

  if (!supabase) {
    const { products, count } = filterPreviewProducts(filters);
    return {
      products,
      count,
      page: filters.page,
      pageSize: filters.pageSize,
      totalPages: Math.ceil(count / filters.pageSize),
      source: 'preview',
    };
  }

  let query = supabase
    .from('products')
    .select(
      'id,slug,name,description,category_id,price,gender,activities,colors,sizes,store,shipping_types,image_url,purchase_links,created_at,published_at,category:product_categories(id,name)',
      { count: 'exact' },
    )
    .eq('is_active', true);

  if (filters.category) query = query.eq('category_id', filters.category);
  if (filters.gender) query = query.eq('gender', filters.gender);
  if (filters.minPrice !== null) query = query.gte('price', filters.minPrice);
  if (filters.maxPrice !== null) query = query.lte('price', filters.maxPrice);
  if (filters.color) query = query.contains('colors', [filters.color]);
  if (filters.size) query = query.contains('sizes', [filters.size]);
  if (filters.activity) {
    query = query.contains('activities', [filters.activity]);
  }
  if (filters.store) query = query.eq('store', filters.store);
  if (filters.shipping) query = query.contains('shipping_types', [filters.shipping]);

  if (filters.sort === 'price_asc') {
    query = query.order('price', { ascending: true, nullsFirst: false });
  } else if (filters.sort === 'price_desc') {
    query = query.order('price', { ascending: false, nullsFirst: false });
  } else {
    query = query.order('published_at', {
      ascending: false,
      nullsFirst: false,
    });
  }

  query = query.order('id', { ascending: true });
  const start = (filters.page - 1) * filters.pageSize;
  query = query.range(start, start + filters.pageSize - 1);

  const { data, error, count } = await query;
  if (error) {
    throw new Error(`Failed to load HEC products: ${error.message}`);
  }

  const products = (data ?? []).flatMap((record) => {
    const category = Array.isArray(record.category)
      ? record.category[0]
      : record.category;
    const imageUrl = record.image_url;
    const safeImageUrl =
      imageUrl && isSupportedImageUrl(imageUrl) ? imageUrl : null;

    if (!categoryIds.has(record.category_id as Product['category_id']) || !category) {
      console.error(`Ignoring product with invalid category: ${record.id}`);
      return [];
    }

    if (imageUrl && !safeImageUrl) {
      console.error(`Ignoring unsupported product image URL: ${record.id}`);
    }

    return [
      {
        ...record,
        image_url: safeImageUrl,
        category,
      } as Product,
    ];
  });

  return {
    products,
    count: count ?? products.length,
    page: filters.page,
    pageSize: filters.pageSize,
    totalPages: Math.ceil((count ?? products.length) / filters.pageSize),
    source: 'supabase',
  };
}
