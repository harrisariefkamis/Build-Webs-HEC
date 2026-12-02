import {
  productCategories,
  type Product,
  type ProductCategoryId,
  type ProductFilters,
} from '@/types/produk-hec';

const previewTimestamp = '2026-01-01T00:00:00.000Z';

const previewProductEntries: {
  id: string;
  name: string;
  categoryId: ProductCategoryId;
  image: string;
}[] = [
  {
    id: 't-shirt-white',
    name: 'T-Shirt Alumni',
    categoryId: 't-shirt',
    image: '/produk/t-shirt-white.jpg',
  },
  {
    id: 't-shirt-vol-1',
    name: 'T-Shirt HEC Vol. 1',
    categoryId: 't-shirt',
    image: '/produk/t-shirt-Vol.1.jpg',
  },
  {
    id: 't-shirt-hoodie',
    name: 'Jacket Hoodie HEC',
    categoryId: 'jacket-hoodie',
    image: '/produk/t-shirt-hodie.jpeg',
  },
  {
    id: 't-shirt-cream',
    name: 'T-Shirt HEC Cream',
    categoryId: 't-shirt',
    image: '/produk/t-shirt-cream.jpg',
  },
  {
    id: 't-shirt-mockup',
    name: 'Mockup T-Shirt HEC',
    categoryId: 't-shirt',
    image: '/produk/mockup-tshirt.png',
  },
  {
    id: 'hoodie',
    name: 'Hoodie HEC',
    categoryId: 'hoodie',
    image: '/produk/hodie.jpeg',
  },
  {
    id: 'tumbler',
    name: 'Tumbler HEC',
    categoryId: 'tumblr',
    image: '/produk/tumbrl-mugs-diary.jpeg',
  },
  {
    id: 'notebook-diary',
    name: 'Notebook Diary HEC',
    categoryId: 'notebook-diary',
    image: '/produk/tumbrl-mugs-diary.jpeg',
  },
  {
    id: 'topi',
    name: 'Topi HEC',
    categoryId: 'topi',
    image: '/produk/topi-HEC.jpg',
  },
  {
    id: 'tote-bag',
    name: 'Tote Bag HEC',
    categoryId: 'tote-bag',
    image: '/produk/tottebag-hec.jpeg',
  },
  {
    id: 'tote-bag-2',
    name: 'Tote Bag HEC (Edisi 2)',
    categoryId: 'tote-bag',
    image: '/produk/tottebag-hec-2.jpeg',
  },
  {
    id: 'tote-bag-version',
    name: 'Tote Bag HEC (Versi 3)',
    categoryId: 'tote-bag',
    image: '/produk/totbag-version.jpeg',
  },
  {
    id: 'mug-glass',
    name: 'Mug HEC',
    categoryId: 'mug-glass',
    image: '/produk/mugs-hec.jpg',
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
      'Harga, ukuran, warna, dan ketersediaan dikonfirmasi melalui WhatsApp.',
    category_id: category.id,
    category,
    price: null,
    gender: null,
    colors: ['navy', 'white', 'black'],
    sizes: [],
    activity: null,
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

    if (filters.gender || filters.activity || filters.store || filters.shipping) {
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
