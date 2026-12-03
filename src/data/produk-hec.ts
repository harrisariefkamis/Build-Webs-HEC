import {
  productCategories,
  type Product,
  type ProductActivity,
  type ProductCategoryId,
  type ProductFilters,
} from '@/types/produk-hec';

const previewTimestamp = '2026-01-01T00:00:00.000Z';
const standardColors = ['cream', 'navy', 'hitam', 'putih'];
const apparelSizes = ['S', 'M', 'L', 'XL', 'XXL'];
const apparelActivities: ProductActivity[] = [
  'everyday',
  'training',
  'outdoor',
  'school',
  'work',
];
const versatileActivities: ProductActivity[] = [
  'everyday',
  'outdoor',
  'school',
  'work',
];
const stationeryActivities: ProductActivity[] = ['everyday', 'school', 'work'];
const apparelDescription =
  'Pakaian serbaguna untuk kegiatan harian dan aktivitas luar ruang.';
const tumblerSizes = ['6–10 oz', '12–16 oz', '20–25 oz', '30–40 oz'];
const notebookColors = ['navy', 'hitam'];
const notebookSizes = ['B6', 'A5', 'A4'];
const notebookDescription =
  'Buku catatan ringkas untuk kebutuhan sekolah dan kerja.';
const toteBagSizes = ['25 × 30 cm', '35 × 40 cm', '45 × 50 cm'];
const toteBagDescription =
  'Tas serbaguna untuk kegiatan harian dan aktivitas luar ruang.';
const mugColors = ['navy', 'hitam', 'putih'];
const mugSizes = ['200 – 250 ml', '300 – 350 ml', '400 – 450 ml'];
const mugDescription =
  'Mug praktis untuk menikmati minuman di rumah atau tempat kerja.';

const previewProductEntries: {
  id: string;
  name: string;
  categoryId: ProductCategoryId;
  image: string;
  colors?: string[];
  sizes?: string[];
  activities?: ProductActivity[];
  description?: string;
}[] = [
  {
    id: 't-shirt-white',
    name: 'T-Shirt Alumni',
    categoryId: 't-shirt',
    image: '/produk/t-shirt-white.jpg',
    colors: standardColors,
    sizes: apparelSizes,
    activities: apparelActivities,
    description: apparelDescription,
  },
  {
    id: 't-shirt-vol-1',
    name: 'T-Shirt HEC Vol. 1',
    categoryId: 't-shirt',
    image: '/produk/t-shirt-Vol.1.jpg',
    colors: standardColors,
    sizes: apparelSizes,
    activities: apparelActivities,
    description: apparelDescription,
  },
  {
    id: 't-shirt-hoodie',
    name: 'Jacket Hoodie HEC',
    categoryId: 'jacket-hoodie',
    image: '/produk/t-shirt-hodie.jpeg',
    colors: standardColors,
    sizes: apparelSizes,
    activities: apparelActivities,
    description: apparelDescription,
  },
  {
    id: 't-shirt-cream',
    name: 'T-Shirt HEC Cream',
    categoryId: 't-shirt',
    image: '/produk/t-shirt-cream.jpg',
    colors: standardColors,
    sizes: apparelSizes,
    activities: apparelActivities,
    description: apparelDescription,
  },
  {
    id: 't-shirt-mockup',
    name: 'Mockup T-Shirt HEC',
    categoryId: 't-shirt',
    image: '/produk/mockup-tshirt.png',
    colors: standardColors,
    sizes: apparelSizes,
    activities: apparelActivities,
    description: apparelDescription,
  },
  {
    id: 'hoodie',
    name: 'Hoodie HEC',
    categoryId: 'hoodie',
    image: '/produk/hodie.jpeg',
    colors: standardColors,
    sizes: apparelSizes,
    activities: apparelActivities,
    description: apparelDescription,
  },
  {
    id: 'tumbler',
    name: 'Tumbler HEC',
    categoryId: 'tumblr',
    image: '/produk/tumbrl-mugs-diary.jpeg',
    colors: standardColors,
    sizes: tumblerSizes,
    activities: versatileActivities,
    description: 'Botol minum praktis untuk menemani aktivitas harian.',
  },
  {
    id: 'notebook-diary',
    name: 'Notebook Diary HEC',
    categoryId: 'notebook-diary',
    image: '/produk/tumbrl-mugs-diary.jpeg',
    colors: notebookColors,
    sizes: notebookSizes,
    activities: stationeryActivities,
    description: notebookDescription,
  },
  {
    id: 'topi',
    name: 'Topi HEC',
    categoryId: 'topi',
    image: '/produk/topi-HEC.jpg',
    colors: standardColors,
    sizes: apparelSizes,
    activities: versatileActivities,
    description: 'Topi ringan untuk kegiatan harian dan luar ruang.',
  },
  {
    id: 'tote-bag',
    name: 'Tote Bag HEC',
    categoryId: 'tote-bag',
    image: '/produk/tottebag-hec.jpeg',
    colors: standardColors,
    sizes: toteBagSizes,
    activities: versatileActivities,
    description: toteBagDescription,
  },
  {
    id: 'tote-bag-2',
    name: 'Tote Bag HEC (Edisi 2)',
    categoryId: 'tote-bag',
    image: '/produk/tottebag-hec-2.jpeg',
    colors: standardColors,
    sizes: toteBagSizes,
    activities: versatileActivities,
    description: toteBagDescription,
  },
  {
    id: 'tote-bag-version',
    name: 'Tote Bag HEC (Versi 3)',
    categoryId: 'tote-bag',
    image: '/produk/totbag-version.jpeg',
    colors: standardColors,
    sizes: toteBagSizes,
    activities: versatileActivities,
    description: toteBagDescription,
  },
  {
    id: 'mug-glass',
    name: 'Mug HEC',
    categoryId: 'mug-glass',
    image: '/produk/mugs-hec.jpg',
    colors: mugColors,
    sizes: mugSizes,
    activities: versatileActivities,
    description: mugDescription,
  },
];

export const previewProducts: Product[] = previewProductEntries.map((entry) => {
  const category = productCategories.find(({ id }) => id === entry.categoryId);
  if (!category) {
    throw new Error(`Unknown preview product category: ${entry.categoryId}`);
  }

  return {
    id: `preview-${entry.id}`,
    slug: entry.id,
    name: entry.name,
    description:
      entry.description ??
      'Harga, ukuran, warna, dan ketersediaan dikonfirmasi melalui WhatsApp.',
    category_id: category.id,
    category,
    price: null,
    gender: null,
    activities: entry.activities ?? [],
    colors: entry.colors ?? ['navy', 'white', 'black'],
    sizes: entry.sizes ?? [],
    store: null,
    shipping_types: [],
    image_url: entry.image,
    purchase_links: {},
    created_at: previewTimestamp,
    published_at: null,
  };
});

export function filterPreviewProducts(
  filters: ProductFilters,
): { products: Product[]; count: number } {
  let products = previewProducts.filter((product) => {
    if (filters.category && product.category_id !== filters.category) {
      return false;
    }

    if (filters.gender || filters.store || filters.shipping) {
      return false;
    }

    if (filters.activity && !product.activities.includes(filters.activity)) {
      return false;
    }

    if (filters.minPrice !== null || filters.maxPrice !== null) {
      return false;
    }

    const colorFilter = filters.color?.toLowerCase();
    const sizeFilter = filters.size?.toLowerCase();

    if (
      (colorFilter &&
        !product.colors.some((color) =>
          color.toLowerCase().includes(colorFilter),
        )) ||
      (sizeFilter &&
        !product.sizes.some((size) => size.toLowerCase() === sizeFilter))
    ) {
      return false;
    }

    return true;
  });

  if (filters.sort === 'price_asc' || filters.sort === 'price_desc') {
    products = [...products].sort((a, b) => {
      if (a.price === null) return 1;
      if (b.price === null) return -1;
      return filters.sort === 'price_asc'
        ? a.price - b.price
        : b.price - a.price;
    });
  }

  const count = products.length;
  const start = (filters.page - 1) * filters.pageSize;
  return {
    products: products.slice(start, start + filters.pageSize),
    count,
  };
}
