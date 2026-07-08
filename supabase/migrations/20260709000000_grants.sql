-- MojFrizer — osnovne GRANT dozvole za anon/authenticated role.
-- RLS politike (vidi 20260708120001_rls_policies.sql) ograničavaju retke;
-- ove dozvole omogućuju pristup na razini tablice bez kojeg RLS ne dolazi do izražaja.

grant usage on schema public to anon, authenticated;

grant select on
  services, service_variations, staff, staff_services, staff_work_hours,
  staff_breaks, staff_vacations, salon_settings, promotions, scores
to anon, authenticated;

grant select, insert, update, delete on
  profiles, services, service_variations, staff, staff_services,
  staff_work_hours, staff_breaks, staff_vacations, bookings, booking_items,
  salon_settings, promotions, scores
to authenticated;

alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
