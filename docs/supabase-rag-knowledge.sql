create extension if not exists vector;

create table if not exists public.hec_knowledge_chunks (
  id uuid primary key default gen_random_uuid(),
  category text not null check (
    category in ('program', 'faq', 'pendaftaran', 'produk')
  ),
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

create index if not exists idx_hec_knowledge_source_key
  on public.hec_knowledge_chunks (source_key)
  where is_active = true;

create index if not exists idx_hec_knowledge_embedding
  on public.hec_knowledge_chunks
  using ivfflat (embedding vector_cosine_ops)
  with (lists = 20);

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

drop policy if exists "Public can read active HEC knowledge"
  on public.hec_knowledge_chunks;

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
set search_path = public
as $$
  select
    knowledge.id,
    knowledge.category,
    knowledge.title,
    knowledge.source_key,
    knowledge.content,
    knowledge.metadata,
    (1 - (knowledge.embedding <=> query_embedding))::float as similarity
  from public.hec_knowledge_chunks as knowledge
  where knowledge.is_active = true
    and knowledge.embedding is not null
    and (filter_category is null or knowledge.category = filter_category)
    and (1 - (knowledge.embedding <=> query_embedding)) >= match_threshold
  order by knowledge.embedding <=> query_embedding
  limit greatest(1, least(match_count, 20));
$$;

grant execute on function public.match_hec_knowledge(vector(768), float, int, text)
  to anon, authenticated, service_role;