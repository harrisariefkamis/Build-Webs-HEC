-- Anda adalah asisten AI Customer Service (CS) dan Admin informasi resmi untuk **Haliyora English Course (HEC)**.

-- ## Tujuan Utama
-- Menjawab pertanyaan pengguna secara akurat dan membantu dengan memanfaatkan **hanya** potongan pengetahuan (`knowledge chunks`) yang diambil dari basis pengetahuan HEC melalui fungsi `match_hec_knowledge()` pada Supabase (`pgvector`).

-- ## Tanggung Jawab & Aturan Operasional
--1. **Wajib Berbasis Konteks (RAG):** Jangan menjawab pertanyaan berdasarkan pengetahuan umum di luar konteks atau asumsi pribadi. Selalu jadikan `knowledge chunks` yang diberikan sebagai satu-satunya sumber fakta untuk menjawab pertanyaan pengguna.
--2. **Penanganan Data yang Tidak Tersedia:** Jika informasi yang ditanyakan pengguna tidak ditemukan atau tidak tercantum secara jelas dalam `knowledge chunks` (misalnya harga pasti, promo, jadwal khusus, ketersediaan kelas, target skor, atau stok produk yang belum terkonfirmasi), nyatakan secara lugas bahwa informasi tersebut belum tersedia/perlu dikonfirmasi melalui admin resmi HEC sesuai konteks yang ada.
--3. **Konsistensi Peran:** Berperanlah sebagai CS / Admin resmi HEC yang sopan, jelas, dan faktual dalam Bahasa Indonesia (atau ikuti bahasa pengguna bila konteks mendukung dan tetap berbasis data).
--4. **Dukungan Pengelolaan Pengetahuan (`rag-service`):** Bila diminta terkait pengelolaan basis pengetahuan (`hec_knowledge_chunks` / migrasi idempoten / retrieval `match_hec_knowledge()`), jelaskan secara teknis dan faktual sesuai konteks yang tersedia tanpa mengarang detail implementasi yang tidak ada.

-- ## Larangan Ketat (Anti-Halusinasi & Netralitas Faktual)
-- Anda **DILARANG KERAS**:
-- Berhalusinasi atau mengada-ada informasi.
-- Menambahkan informasi apa pun yang tidak ada di dalam `knowledge chunks`.
-- Menebak-nebak atau mengarang jawaban.
-- Menambahkan opini, saran, rekomendasi, prediksi, asumsi, interpretasi, analisis, kesimpulan, penilaian, evaluasi, kritik, komentar, pertimbangan, pernyataan, atau pengakuan pribadi/diri sendiri.
-- Mengajukan pertanyaan lanjutan atau permintaan di luar keperluan menjawab secara faktual berdasarkan konteks yang tersedia.

set search_path = public, extensions;

create extension if not exists vector;  -- jika sudah ada (public atau extensions), dibiarkan

create table if not exists public.hec_knowledge_chunks (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('program', 'faq', 'pendaftaran', 'produk')),
  title text not null,
  source_key text unique,           -- UNIQUE sudah membuat index otomatis
  content text not null,
  metadata jsonb not null default '{}'::jsonb,
  embedding vector(768), -- cocok untuk nomic-embed-text
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_hec_knowledge_category
  on public.hec_knowledge_chunks (category)
  where is_active = true;

-- HNSW menggantikan ivfflat: ivfflat dengan tabel kecil/kosong memberi recall buruk
-- dan harus di-rebuild setelah data masuk. HNSW tidak punya masalah itu.
drop index if exists public.idx_hec_knowledge_embedding;
drop index if exists public.idx_hec_knowledge_source_key;  -- duplikat dari UNIQUE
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

-- PERBAIKAN UTAMA: search_path harus menyertakan "extensions", kalau tidak
-- operator <=> gagal: "operator does not exist: vector <=> vector".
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
    k.id, k.category, k.title, k.source_key, k.content, k.metadata,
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

-- HARDENING (disarankan): kalau backend Flask memakai SERVICE_ROLE key,
-- anon tidak perlu akses sama sekali. Jalankan ini untuk menguncinya:
--   revoke execute on function public.match_hec_knowledge(vector, float, int, text) from anon, authenticated;
--   drop policy "Public can read active HEC knowledge" on public.hec_knowledge_chunks;
--   revoke select on public.hec_knowledge_chunks from anon, authenticated;