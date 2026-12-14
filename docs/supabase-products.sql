create table if not exists public.product_categories (
  id text primary key,
  name text not null,
  sort_order smallint not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id text not null references public.product_categories(id),
  slug text not null unique,
  name text not null,
  description text not null default 'Produk katalog',
  price integer check (price is null or price >= 0),
  gender text check (gender is null or gender in ('male', 'female', 'unisex', 'kids')),
  activities text[] not null default '{}'::text[],
  colors text[] not null default array['cream', 'navy', 'hitam', 'putih']::text[],
  sizes text[] not null default array['S', 'M', 'L', 'XL', 'XXL']::text[],
  constraint products_activities_allowed_check
    check (activities <@ array['everyday', 'training', 'outdoor', 'school', 'work']::text[]),
  activity text check (
    activity is null or activity in ('everyday', 'training', 'outdoor', 'school', 'work')
  ),
  store text check (store is null or store in ('hec', 'shopee', 'tokopedia')),
  shipping_types text[] not null default '{}'::text[],
  image_url text,
  purchase_links jsonb not null default '{}'::jsonb
    check (jsonb_typeof(purchase_links) = 'object'),
  is_active boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products
  add column if not exists activities text[] not null default '{}'::text[];

do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'products'
      and column_name = 'activity'
  ) then
    execute $migration$
      update public.products
      set activities = array[activity]::text[]
      where activity is not null
        and cardinality(activities) = 0
    $migration$;
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conrelid = 'public.products'::regclass
      and conname = 'products_activities_allowed_check'
  ) then
    update public.products
    set activities = '{}'::text[]
    where activities is null
      or coalesce(
        activities <@ array['everyday', 'training', 'outdoor', 'school', 'work']::text[],
        false
      ) = false;

    alter table public.products
      add constraint products_activities_allowed_check
      check (activities <@ array['everyday', 'training', 'outdoor', 'school', 'work']::text[]);
  end if;
end;
$$;

alter table public.products
  alter column description set default 'Produk katalog',
  alter column colors set default array['cream', 'navy', 'hitam', 'putih']::text[],
  alter column sizes set default array['S', 'M', 'L', 'XL', 'XXL']::text[];

create index if not exists products_active_published_idx
  on public.products (is_active, published_at desc)
  where is_active = true;

create index if not exists products_active_price_idx
  on public.products (price)
  where is_active = true;

create index if not exists products_category_active_idx
  on public.products (category_id, is_active);

create index if not exists products_active_gender_idx
  on public.products (gender)
  where is_active = true;

do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'products'
      and column_name = 'activity'
  ) then
    execute 'create index if not exists products_active_activity_idx '
      || 'on public.products (activity) where is_active = true';
  end if;
end;
$$;

create index if not exists products_active_activities_gin_idx
  on public.products using gin (activities)
  where is_active = true;

create index if not exists products_active_store_idx
  on public.products (store)
  where is_active = true;

create index if not exists products_colors_gin_idx
  on public.products using gin (colors);

create index if not exists products_sizes_gin_idx
  on public.products using gin (sizes);

create index if not exists products_shipping_types_gin_idx
  on public.products using gin (shipping_types);

create or replace function public.set_products_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_updated_at on public.products;

create trigger products_updated_at
before update on public.products
for each row
execute function public.set_products_updated_at();

alter table public.product_categories enable row level security;
alter table public.products enable row level security;

drop policy if exists "Public can read active product categories"
  on public.product_categories;

create policy "Public can read active product categories"
  on public.product_categories
  for select
  to anon, authenticated
  using (is_active);

drop policy if exists "Public can read active products"
  on public.products;

create policy "Public can read active products"
  on public.products
  for select
  to anon, authenticated
  using (
    is_active
    and published_at is not null
    and published_at <= now()
  );

grant select on public.product_categories to anon, authenticated;
grant select on public.products to anon, authenticated;
grant all on public.product_categories to service_role;
grant all on public.products to service_role;

insert into public.product_categories (id, name, sort_order)
values
  ('t-shirt', 'T-Shirt', 1),
  ('hoodie', 'Hoodie', 2),
  ('tumblr', 'Tumbler', 3),
  ('notebook-diary', 'Notebook Diary', 4),
  ('topi', 'Topi', 5),
  ('jacket-hoodie', 'Jacket Hoodie', 6),
  ('mug-glass', 'Mug Glass', 7),
  ('tote-bag', 'Tote Bag', 8)
on conflict (id) do update
set
  name = excluded.name,
  sort_order = excluded.sort_order;

insert into public.products (
  category_id,
  slug,
  name,
  description,
  price,
  image_url,
  is_active,
  published_at
)
values
  (
    't-shirt',
    't-shirt-white',
    'T-Shirt Alumni',
    'Pakaian serbaguna untuk kegiatan harian dan aktivitas luar ruang.',
    100000,
    '/produk/t-shirt-white.jpg',
    true,
    now()
  ),
  (
    't-shirt',
    't-shirt-vol-1',
    'T-Shirt HEC Vol. 1',
    'Pakaian serbaguna untuk kegiatan harian dan aktivitas luar ruang.',
    100000,
    '/produk/t-shirt-Vol.1.jpg',
    true,
    now()
  ),
  (
    'jacket-hoodie',
    't-shirt-hoodie',
    'Jacket Hoodie HEC',
    'Pakaian serbaguna untuk kegiatan harian dan aktivitas luar ruang.',
    250000,
    '/produk/t-shirt-hodie.jpeg',
    true,
    now()
  ),
  (
    't-shirt',
    't-shirt-cream',
    'T-Shirt HEC Cream',
    'Pakaian serbaguna untuk kegiatan harian dan aktivitas luar ruang.',
    100000,
    '/produk/t-shirt-cream.jpg',
    true,
    now()
  ),
  (
    't-shirt',
    't-shirt-mockup',
    'Mockup T-Shirt HEC',
    'Pakaian serbaguna untuk kegiatan harian dan aktivitas luar ruang.',
    100000,
    '/produk/mockup-tshirt.png',
    true,
    now()
  ),
  (
    'hoodie',
    'hoodie',
    'Hoodie HEC',
    'Pakaian serbaguna untuk kegiatan harian dan aktivitas luar ruang.',
    150000,
    '/produk/hodie.jpeg',
    true,
    now()
  ),
  (
    'tumblr',
    'tumbler',
    'Tumbler HEC',
    'Botol minum praktis untuk menemani aktivitas harian.',
    50000,
    '/produk/tumbrl-mugs-diary.jpeg',
    true,
    now()
  ),
  (
    'notebook-diary',
    'notebook-diary',
    'Notebook Diary HEC',
    'Buku catatan ringkas untuk kebutuhan sekolah dan kerja.',
    25000,
    '/produk/tumbrl-mugs-diary.jpeg',
    true,
    now()
  ),
  (
    'topi',
    'topi',
    'Topi HEC',
    'Topi ringan untuk kegiatan harian dan luar ruang.',
    50000,
    '/produk/topi-HEC.jpg',
    true,
    now()
  ),
  (
    'tote-bag',
    'tote-bag',
    'Tote Bag HEC',
    'Tas serbaguna untuk kegiatan harian dan aktivitas luar ruang.',
    28000,
    '/produk/tottebag-hec.jpeg',
    true,
    now()
  ),
  (
    'tote-bag',
    'tote-bag-2',
    'Tote Bag HEC (Edisi 2)',
    'Tas serbaguna untuk kegiatan harian dan aktivitas luar ruang.',
    28000,
    '/produk/tottebag-hec-2.jpeg',
    true,
    now()
  ),
  (
    'tote-bag',
    'tote-bag-version',
    'Tote Bag HEC (Versi 3)',
    'Tas serbaguna untuk kegiatan harian dan aktivitas luar ruang.',
    28000,
    '/produk/totbag-version.jpeg',
    true,
    now()
  ),
  (
    'mug-glass',
    'mug-glass',
    'Mug HEC',
    'Mug praktis untuk menikmati minuman di rumah atau tempat kerja.',
    30000,
    '/produk/mugs-hec.jpg',
    true,
    now()
  )
on conflict (slug) do nothing;

update public.products as product
set
  description = catalog.description,
  activities = catalog.activities,
  colors = catalog.colors,
  sizes = catalog.sizes
from (
  values
    ('t-shirt-white', 'Pakaian serbaguna untuk kegiatan harian dan aktivitas luar ruang.',
      array['everyday', 'training', 'outdoor', 'school', 'work']::text[],
      array['cream', 'navy', 'hitam', 'putih']::text[],
      array['S', 'M', 'L', 'XL', 'XXL']::text[]),
    ('t-shirt-vol-1', 'Pakaian serbaguna untuk kegiatan harian dan aktivitas luar ruang.',
      array['everyday', 'training', 'outdoor', 'school', 'work']::text[],
      array['cream', 'navy', 'hitam', 'putih']::text[],
      array['S', 'M', 'L', 'XL', 'XXL']::text[]),
    ('t-shirt-hoodie', 'Pakaian serbaguna untuk kegiatan harian dan aktivitas luar ruang.',
      array['everyday', 'training', 'outdoor', 'school', 'work']::text[],
      array['cream', 'navy', 'hitam', 'putih']::text[],
      array['S', 'M', 'L', 'XL', 'XXL']::text[]),
    ('t-shirt-cream', 'Pakaian serbaguna untuk kegiatan harian dan aktivitas luar ruang.',
      array['everyday', 'training', 'outdoor', 'school', 'work']::text[],
      array['cream', 'navy', 'hitam', 'putih']::text[],
      array['S', 'M', 'L', 'XL', 'XXL']::text[]),
    ('t-shirt-mockup', 'Pakaian serbaguna untuk kegiatan harian dan aktivitas luar ruang.',
      array['everyday', 'training', 'outdoor', 'school', 'work']::text[],
      array['cream', 'navy', 'hitam', 'putih']::text[],
      array['S', 'M', 'L', 'XL', 'XXL']::text[]),
    ('hoodie', 'Pakaian serbaguna untuk kegiatan harian dan aktivitas luar ruang.',
      array['everyday', 'training', 'outdoor', 'school', 'work']::text[],
      array['cream', 'navy', 'hitam', 'putih']::text[],
      array['S', 'M', 'L', 'XL', 'XXL']::text[]),
    ('tumbler', 'Botol minum praktis untuk menemani aktivitas harian.',
      array['everyday', 'outdoor', 'school', 'work']::text[],
      array['cream', 'navy', 'hitam', 'putih']::text[],
      array['6–10 oz', '12–16 oz', '20–25 oz', '30–40 oz']::text[]),
    ('notebook-diary', 'Buku catatan ringkas untuk kebutuhan sekolah dan kerja.',
      array['everyday', 'school', 'work']::text[],
      array['navy', 'hitam']::text[],
      array['B6', 'A5', 'A4']::text[]),
    ('topi', 'Topi ringan untuk kegiatan harian dan luar ruang.',
      array['everyday', 'outdoor', 'school', 'work']::text[],
      array['cream', 'navy', 'hitam', 'putih']::text[],
      array['S', 'M', 'L', 'XL', 'XXL']::text[]),
    ('tote-bag', 'Tas serbaguna untuk kegiatan harian dan aktivitas luar ruang.',
      array['everyday', 'outdoor', 'school', 'work']::text[],
      array['cream', 'navy', 'hitam', 'putih']::text[],
      array['25 × 30 cm', '35 × 40 cm', '45 × 50 cm']::text[]),
    ('tote-bag-2', 'Tas serbaguna untuk kegiatan harian dan aktivitas luar ruang.',
      array['everyday', 'outdoor', 'school', 'work']::text[],
      array['cream', 'navy', 'hitam', 'putih']::text[],
      array['25 × 30 cm', '35 × 40 cm', '45 × 50 cm']::text[]),
    ('tote-bag-version', 'Tas serbaguna untuk kegiatan harian dan aktivitas luar ruang.',
      array['everyday', 'outdoor', 'school', 'work']::text[],
      array['cream', 'navy', 'hitam', 'putih']::text[],
      array['25 × 30 cm', '35 × 40 cm', '45 × 50 cm']::text[]),
    ('mug-glass', 'Mug praktis untuk menikmati minuman di rumah atau tempat kerja.',
      array['everyday', 'outdoor', 'school', 'work']::text[],
      array['navy', 'hitam', 'putih']::text[],
      array['200 – 250 ml', '300 – 350 ml', '400 – 450 ml']::text[])
) as catalog(slug, description, activities, colors, sizes)
where product.slug = catalog.slug;
