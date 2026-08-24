-- Date? Dating App — Supabase Schema
-- Run this in Supabase SQL Editor

-- Extensions
create extension if not exists "uuid-ossp";

-- Enums
create type gender_type as enum ('male', 'female', 'non_binary', 'other');
create type interested_in_type as enum ('male', 'female', 'everyone');
create type swipe_direction as enum ('like', 'pass', 'super_like');
create type match_status as enum ('active', 'completed', 'expired', 'cancelled');
create type date_response as enum ('pending', 'yes', 'no');

-- Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  bio text,
  birth_date date not null,
  gender gender_type not null,
  interested_in interested_in_type not null default 'everyone',
  photos jsonb not null default '[]'::jsonb,
  interests text[] not null default '{}',
  latitude double precision,
  longitude double precision,
  last_location_update timestamptz,
  super_likes_remaining int not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Swipes
create table public.swipes (
  id uuid primary key default uuid_generate_v4(),
  swiper_id uuid not null references public.profiles(id) on delete cascade,
  swiped_id uuid not null references public.profiles(id) on delete cascade,
  direction swipe_direction not null,
  created_at timestamptz not null default now(),
  unique (swiper_id, swiped_id)
);

-- Matches
create table public.matches (
  id uuid primary key default uuid_generate_v4(),
  user1_id uuid not null references public.profiles(id) on delete cascade,
  user2_id uuid not null references public.profiles(id) on delete cascade,
  matched_at timestamptz not null default now(),
  expires_at timestamptz not null,
  date_confirmed_at timestamptz,
  date_prompt_available_at timestamptz not null,
  user1_date_response date_response not null default 'pending',
  user2_date_response date_response not null default 'pending',
  status match_status not null default 'active',
  proximity_verified_at timestamptz,
  check (user1_id < user2_id),
  unique (user1_id, user2_id)
);

-- Messages
create table public.messages (
  id uuid primary key default uuid_generate_v4(),
  match_id uuid not null references public.matches(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now()
);

-- Notifications
create table public.notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text not null,
  data jsonb not null default '{}'::jsonb,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- Indexes
create index idx_swipes_swiper on public.swipes(swiper_id);
create index idx_swipes_swiped on public.swipes(swiped_id);
create index idx_matches_users on public.matches(user1_id, user2_id);
create index idx_matches_status on public.matches(status);
create index idx_messages_match on public.messages(match_id, created_at desc);
create index idx_notifications_user on public.notifications(user_id, read);

-- Updated_at trigger
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, birth_date, gender)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', 'Kullanıcı'),
    coalesce((new.raw_user_meta_data->>'birth_date')::date, '2000-01-01'::date),
    coalesce((new.raw_user_meta_data->>'gender')::gender_type, 'other')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Match creation on mutual like
create or replace function public.check_mutual_like()
returns trigger as $$
declare
  mutual swipe_direction;
  u1 uuid;
  u2 uuid;
  matched timestamptz;
begin
  if new.direction not in ('like', 'super_like') then
    return new;
  end if;

  select direction into mutual
  from public.swipes
  where swiper_id = new.swiped_id
    and swiped_id = new.swiper_id
    and direction in ('like', 'super_like');

  if mutual is not null then
    u1 := least(new.swiper_id, new.swiped_id);
    u2 := greatest(new.swiper_id, new.swiped_id);
    matched := now();

    insert into public.matches (
      user1_id, user2_id, matched_at, expires_at, date_prompt_available_at
    ) values (
      u1, u2, matched,
      matched + interval '7 days',
      matched + interval '3 days'
    )
    on conflict (user1_id, user2_id) do nothing;

    insert into public.notifications (user_id, type, title, body, data)
    values
      (new.swiper_id, 'match', 'Yeni eşleşme!', 'Birbirinizi beğendiniz — 1 hafta içinde buluşun!', jsonb_build_object('partner_id', new.swiped_id)),
      (new.swiped_id, 'match', 'Yeni eşleşme!', 'Birbirinizi beğendiniz — 1 hafta içinde buluşun!', jsonb_build_object('partner_id', new.swiper_id));
  end if;

  return new;
end;
$$ language plpgsql security definer;

create trigger on_swipe_check_match
  after insert on public.swipes
  for each row execute function public.check_mutual_like();

-- Expire matches (run via pg_cron or edge function daily)
create or replace function public.expire_stale_matches()
returns void as $$
begin
  update public.matches
  set status = 'expired'
  where status = 'active'
    and expires_at < now()
    and date_confirmed_at is null
    and proximity_verified_at is null;
end;
$$ language plpgsql security definer;

-- Proximity verification RPC
create or replace function public.verify_proximity_date(
  p_match_id uuid,
  p_user_lat double precision,
  p_user_lon double precision
)
returns boolean as $$
declare
  m public.matches%rowtype;
  partner_id uuid;
  partner_lat double precision;
  partner_lon double precision;
begin
  select * into m from public.matches where id = p_match_id;
  if m.id is null or m.status != 'active' then return false; end if;

  partner_id := case
    when m.user1_id = auth.uid() then m.user2_id
    else m.user1_id
  end;

  select latitude, longitude into partner_lat, partner_lon
  from public.profiles where id = partner_id;

  if partner_lat is null or partner_lon is null then return false; end if;

  -- Haversine distance in meters (approximate)
  if (
    6371000 * acos(
      least(1.0, greatest(-1.0,
        cos(radians(p_user_lat)) * cos(radians(partner_lat)) *
        cos(radians(partner_lon) - radians(p_user_lon)) +
        sin(radians(p_user_lat)) * sin(radians(partner_lat))
      ))
    )
  ) <= 50 then
    update public.matches
    set proximity_verified_at = now(),
        date_confirmed_at = now(),
        status = 'completed'
    where id = p_match_id;
    return true;
  end if;

  return false;
end;
$$ language plpgsql security definer;

-- Date prompt response RPC
create or replace function public.respond_to_date_prompt(
  p_match_id uuid,
  p_response date_response
)
returns match_status as $$
declare
  m public.matches%rowtype;
  new_status match_status;
begin
  select * into m from public.matches where id = p_match_id for update;
  if m.id is null then raise exception 'Match not found'; end if;

  if m.user1_id = auth.uid() then
    update public.matches set user1_date_response = p_response where id = p_match_id;
    m.user1_date_response := p_response;
  elsif m.user2_id = auth.uid() then
    update public.matches set user2_date_response = p_response where id = p_match_id;
    m.user2_date_response := p_response;
  else
    raise exception 'Not a participant';
  end if;

  if m.user1_date_response = 'no' and m.user2_date_response = 'no' then
    new_status := 'cancelled';
  elsif m.user1_date_response = 'yes' and m.user2_date_response = 'yes' then
    update public.matches set date_confirmed_at = now() where id = p_match_id;
    new_status := 'completed';
  elsif now() > m.expires_at then
    new_status := 'expired';
  else
    new_status := 'active';
  end if;

  update public.matches set status = new_status where id = p_match_id;
  return new_status;
end;
$$ language plpgsql security definer;

-- Row Level Security
alter table public.profiles enable row level security;
alter table public.swipes enable row level security;
alter table public.matches enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;

-- Profiles policies
create policy "Profiles are viewable by authenticated users"
  on public.profiles for select to authenticated using (true);

create policy "Users can update own profile"
  on public.profiles for update to authenticated
  using (auth.uid() = id);

-- Swipes policies
create policy "Users can insert own swipes"
  on public.swipes for insert to authenticated
  with check (auth.uid() = swiper_id);

create policy "Users can view own swipes"
  on public.swipes for select to authenticated
  using (auth.uid() = swiper_id);

-- Matches policies
create policy "Users can view own matches"
  on public.matches for select to authenticated
  using (auth.uid() = user1_id or auth.uid() = user2_id);

-- Messages policies
create policy "Users can view messages in their matches"
  on public.messages for select to authenticated
  using (
    exists (
      select 1 from public.matches m
      where m.id = match_id
        and (m.user1_id = auth.uid() or m.user2_id = auth.uid())
    )
  );

create policy "Users can send messages in their matches"
  on public.messages for insert to authenticated
  with check (
    auth.uid() = sender_id and
    exists (
      select 1 from public.matches m
      where m.id = match_id
        and m.status in ('active', 'completed')
        and (m.user1_id = auth.uid() or m.user2_id = auth.uid())
    )
  );

-- Notifications policies
create policy "Users can view own notifications"
  on public.notifications for select to authenticated
  using (auth.uid() = user_id);

create policy "Users can update own notifications"
  on public.notifications for update to authenticated
  using (auth.uid() = user_id);

-- Realtime
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.matches;
alter publication supabase_realtime add table public.notifications;
-- Date? — Ek profil alanları (002)
-- Supabase SQL Editor'de 001'den SONRA çalıştır

create type smoking_type as enum ('never', 'sometimes', 'regularly');
create type drinking_type as enum ('never', 'socially', 'regularly');

alter type swipe_direction add value if not exists 'date_request';

alter table public.profiles
  add column if not exists city text default 'İstanbul',
  add column if not exists height_cm int,
  add column if not exists weight_kg int,
  add column if not exists smoking smoking_type,
  add column if not exists drinking drinking_type,
  add column if not exists prompts jsonb not null default '[]'::jsonb,
  add column if not exists location_permission boolean not null default false;
