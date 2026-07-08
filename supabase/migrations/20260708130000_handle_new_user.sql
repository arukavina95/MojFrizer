-- MojFrizer — automatsko kreiranje profila pri registraciji (Faza 2)

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, ime, prezime, email, telefon, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'ime', ''),
    coalesce(new.raw_user_meta_data ->> 'prezime', ''),
    new.email,
    new.raw_user_meta_data ->> 'telefon',
    'client'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
