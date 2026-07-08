-- MojFrizer — inicijalna shema (Faza 1)
-- Adaptacija Firestore modela (SPEC odjeljak 4) u relacijski Postgres model.

create extension if not exists "pgcrypto";
create extension if not exists "moddatetime" schema extensions;

create type user_role as enum ('client', 'staff', 'admin');
create type booking_status as enum ('pending', 'confirmed', 'cancelled', 'completed', 'no_show');
create type dan_u_tjednu as enum ('pon', 'uto', 'sri', 'cet', 'pet', 'sub', 'ned');

-- ============================================================
-- profiles (users/)
-- ============================================================
create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  ime text not null,
  prezime text not null,
  email text not null,
  telefon text,
  role user_role not null default 'client',
  push_token text,
  created_at timestamptz not null default now()
);

-- ============================================================
-- services (services/) + varijacije
-- ============================================================
create table services (
  id uuid primary key default gen_random_uuid(),
  naziv text not null,
  kategorija text not null,
  opis text,
  trajanje_min int not null check (trajanje_min > 0),
  cijena numeric(10, 2) not null check (cijena >= 0),
  aktivna boolean not null default true,
  zahtijeva_konzultaciju boolean not null default false,
  created_at timestamptz not null default now()
);

create table service_variations (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references services (id) on delete cascade,
  naziv text not null,
  trajanje_min int not null check (trajanje_min > 0),
  cijena numeric(10, 2) not null check (cijena >= 0)
);

create index idx_service_variations_service on service_variations (service_id);

-- ============================================================
-- staff (staff/) + radno vrijeme, pauze, godišnji odmori
-- ============================================================
create table staff (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles (id) on delete set null,
  ime text not null,
  foto_url text,
  bio text,
  aktivan boolean not null default true,
  created_at timestamptz not null default now()
);

create index idx_staff_profile on staff (profile_id);

create table staff_services (
  staff_id uuid not null references staff (id) on delete cascade,
  service_id uuid not null references services (id) on delete cascade,
  primary key (staff_id, service_id)
);

create table staff_work_hours (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references staff (id) on delete cascade,
  dan dan_u_tjednu not null,
  od time not null,
  do_vrijeme time not null,
  unique (staff_id, dan),
  check (do_vrijeme > od)
);

create table staff_breaks (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references staff (id) on delete cascade,
  dan dan_u_tjednu not null,
  od time not null,
  do_vrijeme time not null,
  check (do_vrijeme > od)
);

create table staff_vacations (
  id uuid primary key default gen_random_uuid(),
  staff_id uuid not null references staff (id) on delete cascade,
  od_datuma date not null,
  do_datuma date not null,
  check (do_datuma >= od_datuma)
);

create index idx_staff_work_hours_staff on staff_work_hours (staff_id);
create index idx_staff_breaks_staff on staff_breaks (staff_id);
create index idx_staff_vacations_staff on staff_vacations (staff_id);

-- ============================================================
-- bookings (bookings/) + stavke
-- ============================================================
create table bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  staff_id uuid not null references staff (id),
  datum date not null,
  vrijeme_od time not null,
  vrijeme_do time not null,
  ukupno_trajanje_min int not null check (ukupno_trajanje_min > 0),
  ukupna_cijena numeric(10, 2) not null check (ukupna_cijena >= 0),
  status booking_status not null default 'pending',
  napomena_klijenta text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (vrijeme_do > vrijeme_od)
);

create table booking_items (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings (id) on delete cascade,
  service_id uuid not null references services (id),
  varijacija text,
  trajanje_min int not null check (trajanje_min > 0),
  cijena numeric(10, 2) not null check (cijena >= 0)
);

create index idx_bookings_staff_datum on bookings (staff_id, datum);
create index idx_bookings_user on bookings (user_id);
create index idx_booking_items_booking on booking_items (booking_id);

create trigger set_bookings_updated_at
  before update on bookings
  for each row
  execute function extensions.moddatetime ('updated_at');

-- ============================================================
-- salon_settings (salonSettings/general) — singleton red
-- ============================================================
create table salon_settings (
  id text primary key default 'general' check (id = 'general'),
  naziv text not null,
  adresa text,
  telefon text,
  radno_vrijeme_salona jsonb not null default '{}'::jsonb,
  minimalna_najava_sati int not null default 2,
  max_dana_unaprijed int not null default 30,
  pravila_otkazivanja_sati int not null default 24
);

-- ============================================================
-- promotions (promotions/)
-- ============================================================
create table promotions (
  id uuid primary key default gen_random_uuid(),
  naslov text not null,
  opis text,
  vrijedi_od date,
  vrijedi_do date,
  slika_url text,
  created_at timestamptz not null default now()
);

-- ============================================================
-- scores (scores/) — Snake igra, Faza 8
-- ============================================================
create table scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles (id) on delete cascade,
  ime text not null,
  rezultat int not null check (rezultat >= 0),
  mjesec text not null,
  created_at timestamptz not null default now()
);

create index idx_scores_mjesec_rezultat on scores (mjesec, rezultat desc);
