-- MojFrizer — sprječavanje dvostrukih rezervacija na razini baze (Faza 4)
-- EXCLUDE constraint jamči da isti frizer ne može imati dvije preklapajuće
-- rezervacije, čak i kod paralelnih zahtjeva (race condition zaštita).

create extension if not exists "btree_gist";

alter table bookings
  add constraint bookings_no_overlap
  exclude using gist (
    staff_id with =,
    tsrange(datum + vrijeme_od, datum + vrijeme_do) with &&
  )
  where (status <> 'cancelled');
