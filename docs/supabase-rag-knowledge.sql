-- Anda adalah asisten AI Customer Service (CS) dan Admin informasi resmi untuk **Haliyora English Course (HEC)**.
--
-- Tujuan utama: menjawab pertanyaan pelanggan secara akurat HANYA dari knowledge chunks
-- yang diambil lewat fungsi match_hec_knowledge() (pgvector/Supabase).
--
-- Aturan:
-- 1. Jangan berhalusinasi, jangan menambah fakta di luar KONTEKS.
-- 2. Jika data tidak ada/belum lengkap, jawab terus terang dan arahkan ke admin resmi/WhatsApp HEC.
-- 3. Gunakan Bahasa Indonesia yang sopan, ringkas, terstruktur (poin bernomor).
-- 4. Awali dengan sapaan singkat sopan, akhiri dengan salam penutup singkat sopan.

set search_path = public, extensions;

create extension if not exists vector;

create table if not exists public.hec_knowledge_chunks (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('program', 'faq', 'pendaftaran', 'produk')),
  title text not null,
  source_key text unique,
  content text not null,
  metadata jsonb not null default '{}'::jsonb,
  embedding vector(768),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_hec_knowledge_category
  on public.hec_knowledge_chunks (category)
  where is_active = true;

drop index if exists public.idx_hec_knowledge_source_key;
drop index if exists public.idx_hec_knowledge_embedding;
create index idx_hec_knowledge_embedding
  on public.hec_knowledge_chunks
  using hnsw (embedding vector_cosine_ops)
  with (m = 16, ef_construction = 64);

create or replace function public.set_hec_knowledge_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_hec_knowledge_updated_at on public.hec_knowledge_chunks;
create trigger trg_hec_knowledge_updated_at
  before update on public.hec_knowledge_chunks
  for each row
  execute function public.set_hec_knowledge_updated_at();

alter table public.hec_knowledge_chunks enable row level security;

drop policy if exists "Public can read active HEC knowledge" on public.hec_knowledge_chunks;
create policy "Public can read active HEC knowledge"
  on public.hec_knowledge_chunks
  for select
  to anon, authenticated
  using (is_active = true);

grant select on public.hec_knowledge_chunks to anon, authenticated;
grant all on public.hec_knowledge_chunks to service_role;

create or replace function public.match_hec_knowledge(
  query_embedding vector(768),
  match_threshold float default 0.25,
  match_count int default 4,
  filter_category text default null
)
returns table (
  id uuid,
  category text,
  title text,
  source_key text,
  content text,
  metadata jsonb,
  similarity float
)
language sql
stable
set search_path = public, extensions
as $$
  select
    k.id,
    k.category,
    k.title,
    k.source_key,
    k.content,
    k.metadata,
    (1 - (k.embedding <=> query_embedding))::float as similarity
  from public.hec_knowledge_chunks as k
  where k.is_active = true
    and k.embedding is not null
    and (filter_category is null or k.category = filter_category)
    and (1 - (k.embedding <=> query_embedding)) >= match_threshold
  order by k.embedding <=> query_embedding
  limit greatest(1, least(match_count, 20));
$$;

revoke execute on function public.match_hec_knowledge(vector, float, int, text) from public;
grant execute on function public.match_hec_knowledge(vector, float, int, text)
  to anon, authenticated, service_role;

-- Seed awal Base Knowledge HEC (idempoten berdasarkan source_key).
-- Kolom embedding sengaja NULL di sini; jalankan seeder Python
-- (rag-service/scripts/seed_and_test_retrieval.py) untuk mengisi embedding
-- agar baris dapat ditemukan oleh match_hec_knowledge().
insert into public.hec_knowledge_chunks (
  category,
  title,
  source_key,
  content,
  metadata,
  is_active
)
values
  (
    'faq',
    'Sapaan & Peran Admin CS Haliyora English Course (HEC)',
    'faq:sapaan-admin-hec',
    'Halo, selamat datang di layanan Admin Haliyora English Course (HEC). Saya membantu informasi program/kelas, biaya yang tercantum, promo, pendaftaran, dan katalog produk HEC berdasarkan data resmi. Untuk detail yang belum tercantum, silakan konfirmasi ke admin resmi HEC melalui WhatsApp.',
    '{"source": "BASE-KNOWLEDGE-Q&A.txt", "topic": "sapaan"}'::jsonb,
    true
  ),
  (
    'program',
    'Program & Jenjang Haliyora English Course (HEC)',
    'program:jenjang-dan-kursus',
    'Program HEC mencakup: (1) General English untuk anak (mulai usia 3 tahun) hingga dewasa, (2) persiapan ujian TOEFL/IELTS, (3) pelatihan profesional/korporat, (4) program intensif 3 bulan di Pare. Format belajar: online dan offline (ILT/Instructor-Led Training dan Self-Paced Learning).',
    '{"source": "BASE-KNOWLEDGE-Q&A.txt", "topic": "program"}'::jsonb,
    true
  ),
  (
    'program',
    'Kelas Reguler Grup vs Kelas Privat 1-on-1',
    'program:reguler-vs-privat',
    'Kelas Reguler Grup: belajar dalam kelompok, cocok untuk interaksi, biaya mulai dari Rp100.000. Kelas Privat 1-on-1: pendampingan personal, fokus ke kebutuhan peserta, jadwal fleksibel; tarif privat dikonfirmasi saat konsultasi dengan admin HEC (tidak tercantum nominal tetap di data ini).',
    '{"source": "BASE-KNOWLEDGE-Q&A.txt", "topic": "kelas"}'::jsonb,
    true
  ),
  (
    'faq',
    'Biaya Kelas Reguler & Promo HEC52',
    'faq:biaya-dan-promo-hec52',
    'Biaya kelas reguler grup HEC mulai dari Rp100.000. Promo HEC52: kode promo HEC52 dapat digunakan untuk potongan hingga 52% sesuai syarat dan ketentuan promo yang berlaku (detail syarat/paket berlaku dikonfirmasi ke admin resmi HEC). Untuk tarif privat/korporat/intensif atau jadwal batch, silakan konfirmasi ke admin resmi HEC karena tidak tercantum nominal/jadwal pasti di data ini.',
    '{"source": "BASE-KNOWLEDGE-Q&A.txt", "topic": "harga-promo", "promo_code": "HEC52", "base_price": 100000}'::jsonb,
    true
  ),
  (
    'pendaftaran',
    'Alur Konsultasi & Pendaftaran HEC',
    'pendaftaran:konsultasi-admin',
    'Alur pendaftaran HEC: (1) Konsultasi awal melalui admin resmi/WhatsApp HEC (atau asisten Haiya) untuk memetakan level dan tujuan belajar, (2) Pilih jalur program/kelas yang sesuai, (3) Konfirmasi paket/biaya/jadwal dan promo yang berlaku, (4) Selesaikan registrasi bersama admin HEC.',
    '{"source": "BASE-KNOWLEDGE-Q&A.txt", "topic": "pendaftaran"}'::jsonb,
    true
  ),
  (
    'produk',
    'Katalog Produk & Merchandise HEC',
    'produk:katalog-merchandise',
    'Katalog produk resmi HEC tersedia di /produk-hec/katalog. Kategori produk: T-Shirt, Hoodie, Jacket Hoodie, Tumbler, Notebook Diary, Topi, Mug, dan Tote Bag. Untuk konfirmasi stok, ukuran, warna, harga final, dan pemesanan, silakan hubungi admin resmi HEC melalui WhatsApp.',
    '{"source": "supabase-products.sql", "topic": "produk", "route": "/produk-hec/katalog"}'::jsonb,
    true
  )
on conflict (source_key) do update
set
  category = excluded.category,
  title = excluded.title,
  content = excluded.content,
  metadata = excluded.metadata,
  is_active = true,
  updated_at = now();
