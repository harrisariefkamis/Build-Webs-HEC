create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  city text,
  agree_terms boolean not null default false,
  terms_accepted_at timestamptz,
  created_at timestamptz not null default pg_catalog.now(),
  constraint profiles_full_name_check
    check (
      full_name is null
      or (
        full_name = pg_catalog.btrim(full_name)
        and pg_catalog.char_length(full_name) between 1 and 120
      )
    ),
  constraint profiles_phone_check
    check (phone is null or phone ~ '^\+?[0-9]{8,15}$'),
  constraint profiles_city_check
    check (
      city is null
      or (
        city = pg_catalog.btrim(city)
        and pg_catalog.char_length(city) between 1 and 100
      )
    ),
  constraint profiles_terms_check
    check (agree_terms = (terms_accepted_at is not null))
);

alter table public.profiles enable row level security;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (full_name, phone, city) on table public.profiles to authenticated;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  metadata jsonb;
  provider text;
  full_name text;
  phone text;
  city text;
  accepted_terms boolean;
begin
  metadata := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  provider := new.raw_app_meta_data ->> 'provider';
  full_name := nullif(
    pg_catalog.btrim(coalesce(metadata ->> 'full_name', metadata ->> 'name')),
    ''
  );
  phone := nullif(pg_catalog.btrim(metadata ->> 'phone'), '');
  city := nullif(pg_catalog.btrim(metadata ->> 'city'), '');
  accepted_terms := coalesce(metadata ->> 'agree_terms' = 'true', false);

  if provider = 'email' and (
    full_name is null
    or pg_catalog.char_length(full_name) > 120
    or phone is null
    or phone !~ '^\+?[0-9]{8,15}$'
    or city is null
    or pg_catalog.char_length(city) > 100
    or not accepted_terms
  ) then
    raise exception 'Required profile data is missing or invalid';
  end if;

  insert into public.profiles (
    id,
    full_name,
    phone,
    city,
    agree_terms,
    terms_accepted_at
  )
  values (
    new.id,
    full_name,
    phone,
    city,
    accepted_terms,
    case when accepted_terms then pg_catalog.statement_timestamp() else null end
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_auth_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_auth_user();

create table if not exists public.login_notification_limits (
  user_id uuid primary key references auth.users (id) on delete cascade,
  sent_at timestamptz not null
);

alter table public.login_notification_limits enable row level security;
revoke all on table public.login_notification_limits from public, anon, authenticated;

create or replace function public.claim_login_notification_slot()
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
  claimed boolean := false;
begin
  if current_user_id is null then
    return false;
  end if;

  insert into public.login_notification_limits (user_id, sent_at)
  values (current_user_id, pg_catalog.clock_timestamp())
  on conflict (user_id) do update
    set sent_at = pg_catalog.clock_timestamp()
    where public.login_notification_limits.sent_at
      <= pg_catalog.clock_timestamp() - interval '1 minute'
  returning true into claimed;

  return coalesce(claimed, false);
end;
$$;

revoke all on function public.claim_login_notification_slot()
  from public, anon;
grant execute on function public.claim_login_notification_slot()
  to authenticated;
