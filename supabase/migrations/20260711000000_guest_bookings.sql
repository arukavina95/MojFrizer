-- MojFrizer — gost-rezervacije za telefonske pozive (Faza 5)
-- Admin može ručno kreirati rezervaciju za osobu bez računa u aplikaciji.

alter table bookings alter column user_id drop not null;
alter table bookings add column klijent_ime text;
alter table bookings add column klijent_telefon text;

alter table bookings add constraint bookings_klijent_check
  check (user_id is not null or klijent_ime is not null);

create or replace function public.admin_create_booking(
  p_staff_id uuid,
  p_datum date,
  p_vrijeme_od time,
  p_stavke jsonb,
  p_user_id uuid default null,
  p_klijent_ime text default null,
  p_klijent_telefon text default null,
  p_napomena text default null,
  p_status booking_status default 'confirmed'
)
returns bookings
language plpgsql
as $$
declare
  v_total_min int := 0;
  v_total_cijena numeric(10, 2) := 0;
  v_vrijeme_do time;
  v_item jsonb;
  v_service services%rowtype;
  v_variation service_variations%rowtype;
  v_trajanje int;
  v_cijena numeric(10, 2);
  v_booking bookings%rowtype;
  v_resolved jsonb := '[]'::jsonb;
begin
  if not is_admin() then
    raise exception 'Samo admin može ručno dodati rezervaciju.';
  end if;

  if p_user_id is null and p_klijent_ime is null then
    raise exception 'Potrebno je odabrati klijenta ili unijeti ime gosta.';
  end if;

  if jsonb_array_length(p_stavke) = 0 then
    raise exception 'Rezervacija mora sadržavati barem jednu uslugu.';
  end if;

  for v_item in select * from jsonb_array_elements(p_stavke)
  loop
    select * into v_service from services where id = (v_item ->> 'service_id')::uuid;
    if not found then
      raise exception 'Usluga nije pronađena.';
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
  end loop;

  v_vrijeme_do := p_vrijeme_od + (v_total_min || ' minutes')::interval;

  begin
    insert into bookings (
      user_id, staff_id, datum, vrijeme_od, vrijeme_do,
      ukupno_trajanje_min, ukupna_cijena, status, napomena_klijenta,
      klijent_ime, klijent_telefon
    )
    values (
      p_user_id, p_staff_id, p_datum, p_vrijeme_od, v_vrijeme_do,
      v_total_min, v_total_cijena, p_status, p_napomena,
      p_klijent_ime, p_klijent_telefon
    )
    returning * into v_booking;
  exception
    when exclusion_violation then
      raise exception 'Odabrani termin je upravo zauzet za tog frizera.';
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

grant execute on function public.admin_create_booking(
  uuid, date, time, jsonb, uuid, text, text, text, booking_status
) to authenticated;
