-- MojFrizer — transakcijsko kreiranje i otkazivanje rezervacije (Faza 4)
-- Sva kritična logika ide kroz ove funkcije; cijena/trajanje se uvijek
-- ponovno izračunavaju server-side (ne vjeruje se klijentu).

create or replace function public.create_booking(
  p_staff_id uuid,
  p_datum date,
  p_vrijeme_od time,
  p_stavke jsonb,
  p_napomena text default null
)
returns bookings
language plpgsql
as $$
declare
  v_user_id uuid := auth.uid();
  v_total_min int := 0;
  v_total_cijena numeric(10, 2) := 0;
  v_vrijeme_do time;
  v_item jsonb;
  v_service services%rowtype;
  v_variation service_variations%rowtype;
  v_trajanje int;
  v_cijena numeric(10, 2);
  v_zahtijeva_konzultaciju boolean := false;
  v_status booking_status := 'confirmed';
  v_booking bookings%rowtype;
  v_settings salon_settings%rowtype;
  v_resolved jsonb := '[]'::jsonb;
  v_now timestamp := (now() at time zone 'Europe/Zagreb');
begin
  if v_user_id is null then
    raise exception 'Niste prijavljeni.';
  end if;

  select * into v_settings from salon_settings where id = 'general';

  if p_datum < v_now::date then
    raise exception 'Datum je u prošlosti.';
  end if;

  if v_settings.max_dana_unaprijed is not null
     and p_datum > v_now::date + (v_settings.max_dana_unaprijed || ' days')::interval then
    raise exception 'Datum je predaleko u budućnosti (max % dana).', v_settings.max_dana_unaprijed;
  end if;

  if (p_datum + p_vrijeme_od) < v_now + (coalesce(v_settings.minimalna_najava_sati, 2) || ' hours')::interval then
    raise exception 'Potrebna je najava od najmanje % sat(a) prije termina.', coalesce(v_settings.minimalna_najava_sati, 2);
  end if;

  if jsonb_array_length(p_stavke) = 0 then
    raise exception 'Rezervacija mora sadržavati barem jednu uslugu.';
  end if;

  for v_item in select * from jsonb_array_elements(p_stavke)
  loop
    select * into v_service from services where id = (v_item ->> 'service_id')::uuid and aktivna = true;
    if not found then
      raise exception 'Usluga nije pronađena ili više nije aktivna.';
    end if;

    if (v_item ->> 'varijacija') is not null then
      select * into v_variation from service_variations
        where service_id = v_service.id and naziv = (v_item ->> 'varijacija');
      if not found then
        raise exception 'Varijacija nije pronađena.';
      end if;
      v_trajanje := v_variation.trajanje_min;
      v_cijena := v_variation.cijena;
    else
      v_trajanje := v_service.trajanje_min;
      v_cijena := v_service.cijena;
    end if;

    v_resolved := v_resolved || jsonb_build_object(
      'service_id', v_service.id,
      'varijacija', v_item ->> 'varijacija',
      'trajanje_min', v_trajanje,
      'cijena', v_cijena
    );

    v_total_min := v_total_min + v_trajanje;
    v_total_cijena := v_total_cijena + v_cijena;
    if v_service.zahtijeva_konzultaciju then
      v_zahtijeva_konzultaciju := true;
    end if;
  end loop;

  v_vrijeme_do := p_vrijeme_od + (v_total_min || ' minutes')::interval;

  if v_zahtijeva_konzultaciju then
    v_status := 'pending';
  end if;

  begin
    insert into bookings (
      user_id, staff_id, datum, vrijeme_od, vrijeme_do,
      ukupno_trajanje_min, ukupna_cijena, status, napomena_klijenta
    )
    values (
      v_user_id, p_staff_id, p_datum, p_vrijeme_od, v_vrijeme_do,
      v_total_min, v_total_cijena, v_status, p_napomena
    )
    returning * into v_booking;
  exception
    when exclusion_violation then
      raise exception 'Odabrani termin je upravo zauzet. Molimo odaberite drugi termin.';
  end;

  for v_item in select * from jsonb_array_elements(v_resolved)
  loop
    insert into booking_items (booking_id, service_id, varijacija, trajanje_min, cijena)
    values (
      v_booking.id,
      (v_item ->> 'service_id')::uuid,
      v_item ->> 'varijacija',
      (v_item ->> 'trajanje_min')::int,
      (v_item ->> 'cijena')::numeric
    );
  end loop;

  return v_booking;
end;
$$;

grant execute on function public.create_booking(uuid, date, time, jsonb, text) to authenticated;

create or replace function public.cancel_booking(p_booking_id uuid)
returns bookings
language plpgsql
as $$
declare
  v_booking bookings%rowtype;
  v_settings salon_settings%rowtype;
  v_caller_is_admin boolean := is_admin();
begin
  select * into v_booking from bookings where id = p_booking_id;
  if not found then
    raise exception 'Rezervacija nije pronađena.';
  end if;

  if not v_caller_is_admin and v_booking.user_id <> auth.uid() then
    raise exception 'Nemate pravo otkazati ovu rezervaciju.';
  end if;

  if not v_caller_is_admin then
    select * into v_settings from salon_settings where id = 'general';
    if (v_booking.datum + v_booking.vrijeme_od) < (now() at time zone 'Europe/Zagreb')
       + (coalesce(v_settings.pravila_otkazivanja_sati, 24) || ' hours')::interval then
      raise exception 'Otkazivanje je moguće samo do % sat(a) prije termina. Molimo nazovite salon.',
        coalesce(v_settings.pravila_otkazivanja_sati, 24);
    end if;
  end if;

  update bookings set status = 'cancelled' where id = p_booking_id returning * into v_booking;
  return v_booking;
end;
$$;

grant execute on function public.cancel_booking(uuid) to authenticated;
