-- Haliyora English Course (HEC) — User Dashboard, Journey Lab & Poin Belajar
-- Jalankan skrip ini di Supabase SQL Editor setelah docs/supabase-profiles.sql.
-- Skrip bersifat idempoten (aman dijalankan ulang) dan mengaktifkan RLS penuh.

set search_path = public, extensions;

-- 1. Ringkasan Statistik & Poin Belajar Pengguna
create table if not exists public.user_learning_stats (
  user_id uuid primary key references auth.users (id) on delete cascade,
  total_points integer not null default 0 check (total_points >= 0),
  current_streak integer not null default 1 check (current_streak >= 0),
  membership_level text not null default 'FREE',
  last_activity_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now()
);

-- 2. Radar Skill Journey Lab (Speaking, Reading, Writing, Listening)
create table if not exists public.skill_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  skill_key text not null check (skill_key in ('speaking', 'reading', 'writing', 'listening')),
  score integer not null default 15 check (score between 0 and 100),
  level_stage integer not null default 1 check (level_stage between 1 and 5),
  completed_modules integer not null default 0 check (completed_modules >= 0),
  total_modules integer not null default 4 check (total_modules > 0),
  last_practiced_at timestamptz,
  updated_at timestamptz not null default pg_catalog.now(),
  unique (user_id, skill_key)
);

-- 3. Riwayat Progres Modul Belajar & Latihan
create table if not exists public.learning_module_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  module_slug text not null,
  module_title text not null,
  skill_key text not null check (skill_key in ('speaking', 'reading', 'writing', 'listening', 'vocabulary', 'pronunciation', 'grammar', 'practice', 'quiz')),
  category text not null default 'Kelas Persiapan',
  progress_percent integer not null default 0 check (progress_percent between 0 and 100),
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed')),
  points_earned integer not null default 0 check (points_earned >= 0),
  completed_at timestamptz,
  updated_at timestamptz not null default pg_catalog.now(),
  unique (user_id, module_slug)
);

-- 4. Riwayat Transaksi Poin Belajar / Skor Point
create table if not exists public.point_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  source_type text not null check (source_type in ('module', 'quiz', 'challenge', 'voucher', 'dictionary', 'welcome')),
  source_ref text not null,
  description text not null,
  points_delta integer not null check (points_delta <> 0),
  created_at timestamptz not null default pg_catalog.now()
);

create index if not exists idx_point_transactions_user_created
  on public.point_transactions (user_id, created_at desc);

create index if not exists idx_learning_module_progress_user_updated
  on public.learning_module_progress (user_id, updated_at desc);

-- 5. Klaim Kode Voucher Belajar
create table if not exists public.voucher_redemptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  voucher_code text not null,
  reward_points integer not null default 50 check (reward_points >= 0),
  redeemed_at timestamptz not null default pg_catalog.now(),
  unique (user_id, voucher_code)
);

-- 6. Sertifikat Kelulusan Modul / Skill HEC
create table if not exists public.user_certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  certificate_code text not null unique,
  title text not null,
  skill_key text not null,
  issued_at timestamptz not null default pg_catalog.now()
);

-- Row Level Security (RLS)
alter table public.user_learning_stats enable row level security;
alter table public.skill_progress enable row level security;
alter table public.learning_module_progress enable row level security;
alter table public.point_transactions enable row level security;
alter table public.voucher_redemptions enable row level security;
alter table public.user_certificates enable row level security;

drop policy if exists "Users can read own learning stats" on public.user_learning_stats;
create policy "Users can read own learning stats"
  on public.user_learning_stats for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can read own skill progress" on public.skill_progress;
create policy "Users can read own skill progress"
  on public.skill_progress for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can read own module progress" on public.learning_module_progress;
create policy "Users can read own module progress"
  on public.learning_module_progress for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can read own point transactions" on public.point_transactions;
create policy "Users can read own point transactions"
  on public.point_transactions for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can read own voucher redemptions" on public.voucher_redemptions;
create policy "Users can read own voucher redemptions"
  on public.voucher_redemptions for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can read own certificates" on public.user_certificates;
create policy "Users can read own certificates"
  on public.user_certificates for select to authenticated
  using ((select auth.uid()) = user_id);

-- Batasi hak tulis langsung dari client; mutasi poin & radar dilakukan via RPC aman
revoke all on table public.user_learning_stats from anon, authenticated;
revoke all on table public.skill_progress from anon, authenticated;
revoke all on table public.learning_module_progress from anon, authenticated;
revoke all on table public.point_transactions from anon, authenticated;
revoke all on table public.voucher_redemptions from anon, authenticated;
revoke all on table public.user_certificates from anon, authenticated;

grant select on table public.user_learning_stats to authenticated;
grant select on table public.skill_progress to authenticated;
grant select on table public.learning_module_progress to authenticated;
grant select on table public.point_transactions to authenticated;
grant select on table public.voucher_redemptions to authenticated;
grant select on table public.user_certificates to authenticated;

-- Helper: Inisialisasi otomatis akun dashboard saat pengguna baru atau pertama kali masuk
create or replace function public.ensure_user_dashboard_initialized(p_user_id uuid default auth.uid())
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_skill text;
begin
  if p_user_id is null then
    return;
  end if;

  insert into public.user_learning_stats (user_id, total_points, current_streak, membership_level)
  values (p_user_id, 50, 1, 'FREE')
  on conflict (user_id) do nothing;

  if not exists (
    select 1
    from public.point_transactions
    where user_id = p_user_id and source_type = 'welcome' and source_ref = 'welcome-bonus'
  ) then
    insert into public.point_transactions (user_id, source_type, source_ref, description, points_delta)
    values (p_user_id, 'welcome', 'welcome-bonus', 'Bonus selamat datang Member HEC', 50);
  end if;

  foreach v_skill in array array['speaking', 'reading', 'writing', 'listening'] loop
    insert into public.skill_progress (user_id, skill_key, score, level_stage, completed_modules, total_modules)
    values (p_user_id, v_skill, 15, 1, 0, 4)
    on conflict (user_id, skill_key) do nothing;
  end loop;
end;
$$;

revoke all on function public.ensure_user_dashboard_initialized(uuid) from public, anon;
grant execute on function public.ensure_user_dashboard_initialized(uuid) to authenticated;

-- Trigger otomatis saat auth.users dibuat
create or replace function public.handle_new_dashboard_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.ensure_user_dashboard_initialized(new.id);
  return new;
end;
$$;

revoke all on function public.handle_new_dashboard_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_dashboard_created on auth.users;
create trigger on_auth_user_dashboard_created
  after insert on auth.users
  for each row
  execute function public.handle_new_dashboard_user();

-- Trigger otomatis: sinkronisasi total poin saat transaksi poin masuk
create or replace function public.sync_user_points_from_transaction()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.user_learning_stats (user_id, total_points, last_activity_at, updated_at)
  values (
    new.user_id,
    greatest(0, new.points_delta),
    pg_catalog.now(),
    pg_catalog.now()
  )
  on conflict (user_id) do update
    set total_points = greatest(
          0,
          (
            select coalesce(sum(pt.points_delta), 0)
            from public.point_transactions as pt
            where pt.user_id = new.user_id
          )
        ),
        last_activity_at = pg_catalog.now(),
        updated_at = pg_catalog.now();

  return new;
end;
$$;

revoke all on function public.sync_user_points_from_transaction() from public, anon, authenticated;

drop trigger if exists trg_sync_user_points on public.point_transactions;
create trigger trg_sync_user_points
  after insert on public.point_transactions
  for each row
  execute function public.sync_user_points_from_transaction();

-- Trigger otomatis: hitung ulang Radar Skill Journey Lab saat modul belajar diperbarui
create or replace function public.recalculate_skill_progress()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_target_skill text;
  v_avg_progress numeric;
  v_completed_count integer;
  v_score integer;
  v_stage integer;
begin
  -- Petakan skill dictionary/practice/quiz ke salah satu atau semua radar skill utama
  if new.skill_key in ('speaking', 'reading', 'writing', 'listening') then
    v_target_skill := new.skill_key;
  elsif new.skill_key = 'pronunciation' then
    v_target_skill := 'speaking';
  elsif new.skill_key = 'vocabulary' then
    v_target_skill := 'reading';
  elsif new.skill_key = 'grammar' then
    v_target_skill := 'writing';
  else
    v_target_skill := null;
  end if;

  if v_target_skill is not null then
    select
      coalesce(avg(lmp.progress_percent), 0),
      count(*) filter (where lmp.status = 'completed')
    into v_avg_progress, v_completed_count
    from public.learning_module_progress as lmp
    where lmp.user_id = new.user_id
      and (
        lmp.skill_key = v_target_skill
        or (v_target_skill = 'speaking' and lmp.skill_key = 'pronunciation')
        or (v_target_skill = 'reading' and lmp.skill_key = 'vocabulary')
        or (v_target_skill = 'writing' and lmp.skill_key = 'grammar')
      );

    v_score := least(100, greatest(15, round(15 + (v_avg_progress * 0.85))::integer));
    v_stage := case
      when v_score >= 85 then 5
      when v_score >= 68 then 4
      when v_score >= 50 then 3
      when v_score >= 30 then 2
      else 1
    end;

    insert into public.skill_progress (
      user_id,
      skill_key,
      score,
      level_stage,
      completed_modules,
      total_modules,
      last_practiced_at,
      updated_at
    )
    values (
      new.user_id,
      v_target_skill,
      v_score,
      v_stage,
      v_completed_count,
      4,
      pg_catalog.now(),
      pg_catalog.now()
    )
    on conflict (user_id, skill_key) do update
      set score = excluded.score,
          level_stage = excluded.level_stage,
          completed_modules = excluded.completed_modules,
          last_practiced_at = pg_catalog.now(),
          updated_at = pg_catalog.now();

    -- Terbitkan sertifikat otomatis jika minimal 2 modul pada skill selesai
    if v_completed_count >= 2 then
      insert into public.user_certificates (user_id, certificate_code, title, skill_key)
      values (
        new.user_id,
        'HEC-' || upper(v_target_skill) || '-' || upper(substr(replace(new.user_id::text, '-', ''), 1, 8)),
        'HEC ' || initcap(v_target_skill) || ' Proficiency Milestone',
        v_target_skill
      )
      on conflict (certificate_code) do nothing;
    end if;
  end if;

  return new;
end;
$$;

revoke all on function public.recalculate_skill_progress() from public, anon, authenticated;

drop trigger if exists trg_recalculate_skill_progress on public.learning_module_progress;
create trigger trg_recalculate_skill_progress
  after insert or update on public.learning_module_progress
  for each row
  execute function public.recalculate_skill_progress();

-- RPC aman untuk mencatat aktivitas belajar & poin otomatis
create or replace function public.record_learning_activity(
  p_module_slug text,
  p_module_title text,
  p_skill_key text,
  p_category text,
  p_progress_percent integer,
  p_points_reward integer default 20
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_clean_progress integer := least(100, greatest(0, p_progress_percent));
  v_status text;
  v_prev_points integer := 0;
  v_awarded_delta integer := 0;
  v_target_points integer := 0;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  perform public.ensure_user_dashboard_initialized(v_user_id);

  v_status := case
    when v_clean_progress >= 100 then 'completed'
    when v_clean_progress > 0 then 'in_progress'
    else 'not_started'
  end;

  select coalesce(points_earned, 0)
  into v_prev_points
  from public.learning_module_progress
  where user_id = v_user_id and module_slug = p_module_slug;

  v_target_points := case
    when v_status = 'completed' then greatest(v_prev_points, least(100, greatest(5, p_points_reward)))
    else v_prev_points
  end;

  v_awarded_delta := greatest(0, v_target_points - v_prev_points);

  insert into public.learning_module_progress (
    user_id,
    module_slug,
    module_title,
    skill_key,
    category,
    progress_percent,
    status,
    points_earned,
    completed_at,
    updated_at
  )
  values (
    v_user_id,
    p_module_slug,
    p_module_title,
    p_skill_key,
    p_category,
    v_clean_progress,
    v_status,
    v_target_points,
    case when v_status = 'completed' then pg_catalog.now() else null end,
    pg_catalog.now()
  )
  on conflict (user_id, module_slug) do update
    set module_title = excluded.module_title,
        progress_percent = greatest(public.learning_module_progress.progress_percent, excluded.progress_percent),
        status = case
          when greatest(public.learning_module_progress.progress_percent, excluded.progress_percent) >= 100 then 'completed'
          when greatest(public.learning_module_progress.progress_percent, excluded.progress_percent) > 0 then 'in_progress'
          else 'not_started'
        end,
        points_earned = greatest(public.learning_module_progress.points_earned, excluded.points_earned),
        completed_at = coalesce(public.learning_module_progress.completed_at, excluded.completed_at),
        updated_at = pg_catalog.now();

  if v_awarded_delta > 0 then
    insert into public.point_transactions (
      user_id,
      source_type,
      source_ref,
      description,
      points_delta
    )
    values (
      v_user_id,
      case
        when p_skill_key = 'quiz' then 'quiz'
        when p_skill_key in ('vocabulary', 'pronunciation', 'grammar') then 'dictionary'
        else 'module'
      end,
      p_module_slug,
      'Menyelesaikan ' || p_module_title,
      v_awarded_delta
    );
  end if;

  return jsonb_build_object(
    'ok', true,
    'awarded_points', v_awarded_delta,
    'progress_percent', v_clean_progress,
    'status', v_status
  );
end;
$$;

revoke all on function public.record_learning_activity(text, text, text, text, integer, integer) from public, anon;
grant execute on function public.record_learning_activity(text, text, text, text, integer, integer) to authenticated;

-- RPC aman untuk klaim kode voucher belajar
create or replace function public.redeem_learning_voucher(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_code text := upper(pg_catalog.btrim(coalesce(p_code, '')));
  v_points integer;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  perform public.ensure_user_dashboard_initialized(v_user_id);

  v_points := case v_code
    when 'HEC52' then 52
    when 'HECWELCOME' then 100
    when 'HECPARE2026' then 75
    else 0
  end;

  if v_points <= 0 then
    return jsonb_build_object('ok', false, 'message', 'Kode voucher tidak dikenali atau sudah berakhir.');
  end if;

  if exists (
    select 1 from public.voucher_redemptions
    where user_id = v_user_id and voucher_code = v_code
  ) then
    return jsonb_build_object('ok', false, 'message', 'Kode voucher ini sudah pernah diklaim pada akun Anda.');
  end if;

  insert into public.voucher_redemptions (user_id, voucher_code, reward_points)
  values (v_user_id, v_code, v_points);

  insert into public.point_transactions (user_id, source_type, source_ref, description, points_delta)
  values (v_user_id, 'voucher', v_code, 'Klaim voucher belajar ' || v_code, v_points);

  return jsonb_build_object(
    'ok', true,
    'points_added', v_points,
    'message', 'Voucher berhasil diklaim! +' || v_points || ' Poin Belajar ditambahkan.'
  );
end;
$$;

revoke all on function public.redeem_learning_voucher(text) from public, anon;
grant execute on function public.redeem_learning_voucher(text) to authenticated;
