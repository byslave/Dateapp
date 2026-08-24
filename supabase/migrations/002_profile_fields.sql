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
