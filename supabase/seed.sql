-- MojFrizer — primjer podataka za lokalni razvoj (Faza 3)

insert into salon_settings (id, naziv, adresa, telefon, radno_vrijeme_salona, minimalna_najava_sati, max_dana_unaprijed, pravila_otkazivanja_sati)
values (
  'general',
  'MojFrizer Salon',
  'Ilica 1, Zagreb',
  '+385 1 234 5678',
  '{"pon": {"od": "09:00", "do": "20:00"}, "uto": {"od": "09:00", "do": "20:00"}, "sri": {"od": "09:00", "do": "20:00"}, "cet": {"od": "09:00", "do": "20:00"}, "pet": {"od": "09:00", "do": "20:00"}, "sub": {"od": "09:00", "do": "14:00"}, "ned": null}'::jsonb,
  2,
  30,
  24
);

-- ============================================================
-- Usluge
-- ============================================================
insert into services (id, naziv, kategorija, opis, trajanje_min, cijena, aktivna, zahtijeva_konzultaciju) values
  ('11111111-1111-1111-1111-111111111101', 'Šišanje mašinicom', 'Muško šišanje', 'Klasično muško šišanje mašinicom.', 20, 60, true, false),
  ('11111111-1111-1111-1111-111111111102', 'Šišanje škarama', 'Muško šišanje', 'Muško šišanje škarama uz stiliziranje.', 30, 90, true, false),
  ('11111111-1111-1111-1111-111111111103', 'Žensko šišanje', 'Žensko šišanje', 'Šišanje i oblikovanje frizure.', 45, 150, true, false),
  ('11111111-1111-1111-1111-111111111104', 'Feniranje', 'Žensko šišanje', 'Pranje i feniranje kose.', 30, 100, true, false),
  ('11111111-1111-1111-1111-111111111105', 'Bojanje kose', 'Bojanje', 'Bojanje u jednoj boji.', 90, 300, true, true),
  ('11111111-1111-1111-1111-111111111106', 'Pramenovi', 'Bojanje', 'Melir/pramenovi.', 120, 400, true, true),
  ('11111111-1111-1111-1111-111111111107', 'Oblikovanje brade', 'Brada', 'Trimanje i oblikovanje brade.', 15, 50, true, false),
  ('11111111-1111-1111-1111-111111111108', 'Brijanje britvicom', 'Brada', 'Klasično brijanje toplim ručnikom.', 25, 80, true, false);

insert into service_variations (service_id, naziv, trajanje_min, cijena) values
  ('11111111-1111-1111-1111-111111111105', 'Kratka kosa', 60, 250),
  ('11111111-1111-1111-1111-111111111105', 'Duga kosa', 120, 350);

-- ============================================================
-- Frizeri
-- ============================================================
insert into staff (id, ime, bio, aktivan) values
  ('22222222-2222-2222-2222-222222222201', 'Ivan Ivić', 'Frizer s 10 godina iskustva, specijalist za muške frizure i bradu.', true),
  ('22222222-2222-2222-2222-222222222202', 'Ana Anić', 'Kolorist i stilistica, specijalizirana za bojanje i pramenove.', true);

insert into staff_services (staff_id, service_id) values
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111101'),
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111102'),
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111107'),
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111108'),
  ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111103'),
  ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111104'),
  ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111105'),
  ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111106');

insert into staff_work_hours (staff_id, dan, od, do_vrijeme)
select s.id, d.dan, '09:00', '17:00'
from staff s
cross join (values ('pon'::dan_u_tjednu), ('uto'::dan_u_tjednu), ('sri'::dan_u_tjednu), ('cet'::dan_u_tjednu), ('pet'::dan_u_tjednu)) as d(dan);
