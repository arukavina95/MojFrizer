-- MojFrizer — push notifikacije (Faza 6)
-- Bez Firebasea: pg_net šalje izravno na Expo Push API, pg_cron
-- zamjenjuje scheduled Cloud Function za 24h/2h podsjetnike.

create extension if not exists "pg_net";
create extension if not exists "pg_cron";

alter table bookings add column podsjetnik_24h_poslan boolean not null default false;
alter table bookings add column podsjetnik_2h_poslan boolean not null default false;

create or replace function public.posalji_push_notifikaciju(
  p_push_token text,
  p_naslov text,
  p_tijelo text,
  p_data jsonb default '{}'::jsonb
)
returns void
language plpgsql
as $$
begin
  if p_push_token is null then
    return;
  end if;

  perform net.http_post(
    url := 'https://exp.host/--/api/v2/push/send',
    headers := jsonb_build_object('Content-Type', 'application/json', 'Accept', 'application/json'),
    body := jsonb_build_object('to', p_push_token, 'title', p_naslov, 'body', p_tijelo, 'data', p_data)
  );
end;
$$;

-- Push odmah po potvrdi rezervacije (kod kreiranja ili kad admin potvrdi pending).
create or replace function public.trigger_potvrda_rezervacije()
returns trigger
language plpgsql
as $$
declare
  v_push_token text;
  v_staff_ime text;
begin
  if new.status = 'confirmed' and new.user_id is not null
     and (tg_op = 'INSERT' or old.status is distinct from 'confirmed') then
    select push_token into v_push_token from profiles where id = new.user_id;
    select ime into v_staff_ime from staff where id = new.staff_id;
    perform posalji_push_notifikaciju(
      v_push_token,
      'Rezervacija potvrđena',
      format('Vaš termin kod %s je zakazan za %s u %s.', v_staff_ime, new.datum, to_char(new.vrijeme_od, 'HH24:MI')),
      jsonb_build_object('bookingId', new.id, 'tip', 'potvrda')
    );
  end if;
  return new;
end;
$$;

create trigger on_booking_confirmed
  after insert or update of status on bookings
  for each row execute function trigger_potvrda_rezervacije();

-- Scheduled provjera za 24h i 2h podsjetnike (poziva se preko pg_cron).
create or replace function public.posalji_podsjetnike()
returns void
language plpgsql
as $$
declare
  r record;
  v_push_token text;
  v_staff_ime text;
  v_sada timestamp := (now() at time zone 'Europe/Zagreb');
begin
  for r in
    select * from bookings
    where status = 'confirmed'
      and not podsjetnik_24h_poslan
      and user_id is not null
      and (datum + vrijeme_od) between v_sada + interval '23 hours' and v_sada + interval '25 hours'
  loop
    select push_token into v_push_token from profiles where id = r.user_id;
    select ime into v_staff_ime from staff where id = r.staff_id;
    perform posalji_push_notifikaciju(
      v_push_token,
      'Podsjetnik za sutra',
      format('Termin kod %s sutra u %s.', v_staff_ime, to_char(r.vrijeme_od, 'HH24:MI')),
      jsonb_build_object('bookingId', r.id, 'tip', 'podsjetnik_24h')
    );
    update bookings set podsjetnik_24h_poslan = true where id = r.id;
  end loop;

  for r in
    select * from bookings
    where status = 'confirmed'
      and not podsjetnik_2h_poslan
      and user_id is not null
      and (datum + vrijeme_od) between v_sada + interval '1 hour 45 minutes' and v_sada + interval '2 hours 15 minutes'
  loop
    select push_token into v_push_token from profiles where id = r.user_id;
    select ime into v_staff_ime from staff where id = r.staff_id;
    perform posalji_push_notifikaciju(
      v_push_token,
      'Podsjetnik',
      format('Termin kod %s danas u %s.', v_staff_ime, to_char(r.vrijeme_od, 'HH24:MI')),
      jsonb_build_object('bookingId', r.id, 'tip', 'podsjetnik_2h')
    );
    update bookings set podsjetnik_2h_poslan = true where id = r.id;
  end loop;
end;
$$;

select cron.schedule('posalji-podsjetnike', '*/15 * * * *', $$select public.posalji_podsjetnike()$$);
