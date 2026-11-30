export const productCategories = [
  { id: 't-shirt', name: 'T-Shirt' },
  { id: 'hoodie', name: 'Hoodie' },
  { id: 'tumblr', name: 'Tumblr' },
  { id: 'notebook-diary', name: 'Notebook Diary' },
  { id: 'topi', name: 'Topi' },
  { id: 'jacket-hoodie', name: 'Jacket Hoodie' },
  { id: 'mug-glass', name: 'Mug Glass' },
  { id: 'tote-bag', name: 'Tote Bag' },
] as const;

export type ProductCategoryId = (typeof productCategories)[number]['id'];
export type ProductGender = 'male' | 'female' | 'unisex' | 'kids';
export type ProductActivity =
  | 'everyday'
  | 'training'
  | 'outdoor'
  | 'school'
  | 'work';
export type ProductStore = 'hec' | 'shopee' | 'tokopedia';
export type ShippingType = 'courier' | 'instant' | 'pickup';
export type PurchaseChannel = 'whatsapp' | 'shopee' | 'tokopedia';
export type ProductSort = 'newest' | 'price_asc' | 'price_desc';

export type ProductCategory = {
  id: ProductCategoryId;
  name: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  category_id: ProductCategoryId;
  category: ProductCategory;
  price: number | null;
  gender: ProductGender | null;
  colors: string[];
  sizes: string[];
  activity: ProductActivity | null;
  store: ProductStore | null;
  shipping_types: ShippingType[];
  image_url: string | null;
  purchase_links: Partial<Record<PurchaseChannel, string>>;
  created_at: string;
  published_at: string | null;
};

export type ProductFilters = {
  category: ProductCategoryId | null;
  gender: ProductGender | null;
  minPrice: number | null;
  maxPrice: number | null;
  color: string | null;
  size: string | null;
  activity: ProductActivity | null;
  store: ProductStore | null;
  shipping: ShippingType | null;
  sort: ProductSort;
  page: number;
  pageSize: number;
};

export type ProductCatalogResult = {
  products: Product[];
  count: number;
  page: number;
  pageSize: number;
  totalPages: number;
  source: 'supabase' | 'preview';
};
