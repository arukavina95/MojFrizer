-- MojFrizer — Row Level Security (SPEC odjeljak 8)
-- Klijent čita/piše samo svoje rezervacije i profil.
-- Usluge, frizeri i promocije javno čitljivi.
-- Pisanje po uslugama/frizerima/postavkama samo za admina.

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from profiles where id = auth.uid() and role = 'admin'
  );
$$;

create or replace function public.current_staff_id()
returns uuid
language sql
security definer
stable
as $$
  select id from staff where profile_id = auth.uid();
$$;

alter table profiles enable row level security;
alter table services enable row level security;
alter table service_variations enable row level security;
alter table staff enable row level security;
alter table staff_services enable row level security;
alter table staff_work_hours enable row level security;
alter table staff_breaks enable row level security;
alter table staff_vacations enable row level security;
alter table bookings enable row level security;
alter table booking_items enable row level security;
alter table salon_settings enable row level security;
alter table promotions enable row level security;
alter table scores enable row level security;

-- ---------------- profiles ----------------
create policy "profiles_select_own_or_admin"
  on profiles for select
  using (id = auth.uid() or is_admin());

create policy "profiles_insert_own"
  on profiles for insert
  with check (id = auth.uid());

create policy "profiles_update_own_or_admin"
  on profiles for update
  using (id = auth.uid() or is_admin());

-- ---------------- services / varijacije (javno čitljivo) ----------------
create policy "services_public_read" on services for select using (true);
create policy "services_admin_write" on services for insert with check (is_admin());
create policy "services_admin_update" on services for update using (is_admin());
create policy "services_admin_delete" on services for delete using (is_admin());

create policy "service_variations_public_read" on service_variations for select using (true);
create policy "service_variations_admin_write" on service_variations for insert with check (is_admin());
create policy "service_variations_admin_update" on service_variations for update using (is_admin());
create policy "service_variations_admin_delete" on service_variations for delete using (is_admin());

-- ---------------- staff (javno čitljivo) ----------------
create policy "staff_public_read" on staff for select using (true);
create policy "staff_admin_write" on staff for insert with check (is_admin());
create policy "staff_admin_update" on staff for update using (is_admin() or profile_id = auth.uid());
create policy "staff_admin_delete" on staff for delete using (is_admin());

create policy "staff_services_public_read" on staff_services for select using (true);
create policy "staff_services_admin_write" on staff_services for insert with check (is_admin());
create policy "staff_services_admin_delete" on staff_services for delete using (is_admin());

create policy "staff_work_hours_public_read" on staff_work_hours for select using (true);
create policy "staff_work_hours_admin_write" on staff_work_hours for insert with check (is_admin());
create policy "staff_work_hours_admin_update" on staff_work_hours for update using (is_admin());
create policy "staff_work_hours_admin_delete" on staff_work_hours for delete using (is_admin());

create policy "staff_breaks_public_read" on staff_breaks for select using (true);
create policy "staff_breaks_admin_write" on staff_breaks for insert with check (is_admin());
create policy "staff_breaks_admin_update" on staff_breaks for update using (is_admin());
create policy "staff_breaks_admin_delete" on staff_breaks for delete using (is_admin());

create policy "staff_vacations_public_read" on staff_vacations for select using (true);
create policy "staff_vacations_admin_write" on staff_vacations for insert with check (is_admin());
create policy "staff_vacations_admin_update" on staff_vacations for update using (is_admin());
create policy "staff_vacations_admin_delete" on staff_vacations for delete using (is_admin());

-- ---------------- bookings ----------------
-- Klijent vidi/uređuje svoje; frizer vidi svoje termine; admin sve.
create policy "bookings_select_own_staff_or_admin"
  on bookings for select
  using (
    user_id = auth.uid()
    or staff_id = current_staff_id()
    or is_admin()
  );

create policy "bookings_insert_own_or_admin"
  on bookings for insert
  with check (user_id = auth.uid() or is_admin());

create policy "bookings_update_own_staff_or_admin"
  on bookings for update
  using (
    user_id = auth.uid()
    or staff_id = current_staff_id()
    or is_admin()
  );

create policy "bookings_delete_admin_only"
  on bookings for delete
  using (is_admin());

create policy "booking_items_select_via_booking"
  on booking_items for select
  using (
    exists (
      select 1 from bookings b
      where b.id = booking_items.booking_id
        and (b.user_id = auth.uid() or b.staff_id = current_staff_id() or is_admin())
    )
  );

create policy "booking_items_insert_via_booking"
  on booking_items for insert
  with check (
    exists (
      select 1 from bookings b
      where b.id = booking_items.booking_id
        and (b.user_id = auth.uid() or is_admin())
    )
  );

create policy "booking_items_update_admin_only"
  on booking_items for update
  using (is_admin());

create policy "booking_items_delete_admin_only"
  on booking_items for delete
  using (is_admin());

-- ---------------- salon_settings (javno čitljivo) ----------------
create policy "salon_settings_public_read" on salon_settings for select using (true);
create policy "salon_settings_admin_write" on salon_settings for insert with check (is_admin());
create policy "salon_settings_admin_update" on salon_settings for update using (is_admin());

-- ---------------- promotions (javno čitljivo) ----------------
create policy "promotions_public_read" on promotions for select using (true);
create policy "promotions_admin_write" on promotions for insert with check (is_admin());
create policy "promotions_admin_update" on promotions for update using (is_admin());
create policy "promotions_admin_delete" on promotions for delete using (is_admin());

-- ---------------- scores (javna ljestvica, korisnik piše samo svoj rezultat) ----------------
create policy "scores_public_read" on scores for select using (true);
create policy "scores_insert_own" on scores for insert with check (user_id = auth.uid());
