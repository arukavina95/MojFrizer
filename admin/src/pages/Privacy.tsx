import { useSalonSettings } from "../lib/queries/settings";

export function Privacy() {
  const { data: settings } = useSalonSettings();
  const naziv = settings?.naziv ?? "MojFrizer";
  const adresa = settings?.adresa;
  const telefon = settings?.telefon;
  const danas = new Date().toLocaleDateString("hr-HR");

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 px-6 py-12 text-warm-900 dark:text-white">
      <h1 className="text-3xl font-extrabold">Pravila privatnosti</h1>
      <p className="text-sm text-warm-600 dark:text-warm-400">Zadnje ažurirano: {danas}</p>

      <p>
        Ova pravila privatnosti objašnjavaju koje podatke prikuplja aplikacija <strong>{naziv}</strong>{" "}
        (mobilna aplikacija i administratorski panel), u koju svrhu ih koristimo i koja su vaša prava.
      </p>

      <h2 className="mt-4 text-xl font-bold">1. Voditelj obrade podataka</h2>
      <p>
        {naziv}
        {adresa ? `, ${adresa}` : ""}
        {telefon ? ` — kontakt telefon: ${telefon}` : ""}.
      </p>

      <h2 className="mt-4 text-xl font-bold">2. Koje podatke prikupljamo</h2>
      <ul className="list-disc pl-6">
        <li>Podaci profila: ime, prezime, e-mail adresa, telefon (kod registracije).</li>
        <li>Podaci o rezervacijama: odabrane usluge, frizer, datum i vrijeme termina, napomene, povijest rezervacija.</li>
        <li>Push token uređaja, isključivo za slanje potvrda i podsjetnika o terminima.</li>
      </ul>

      <h2 className="mt-4 text-xl font-bold">3. Svrha i pravna osnova obrade</h2>
      <p>
        Podatke obrađujemo radi izvršavanja usluge rezervacije termina (izvršenje ugovora) te radi slanja
        push obavijesti o potvrdi i podsjetnicima na termine (privola dana prilikom omogućavanja
        notifikacija). Osnovne kontaktne podatke koristimo i za identifikaciju klijenta prilikom dolaska
        u salon.
      </p>

      <h2 className="mt-4 text-xl font-bold">4. Dijeljenje podataka</h2>
      <p>
        Podaci se pohranjuju kod našeg pružatelja infrastrukture (Supabase) unutar sigurne baze podataka
        zaštićene pravilima pristupa. Push obavijesti šaljemo putem Expo servisa za notifikacije. Ne
        prodajemo niti iznajmljujemo vaše podatke trećim stranama u marketinške svrhe.
      </p>

      <h2 className="mt-4 text-xl font-bold">5. Razdoblje čuvanja</h2>
      <p>
        Podatke čuvamo dok je vaš korisnički račun aktivan. Nakon zahtjeva za brisanjem računa, osobni se
        podaci brišu ili anonimiziraju, osim ako zakon zahtijeva dulje čuvanje (npr. financijska
        dokumentacija).
      </p>

      <h2 className="mt-4 text-xl font-bold">6. Vaša prava</h2>
      <p>
        U skladu s Općom uredbom o zaštiti podataka (GDPR) imate pravo na pristup, ispravak, brisanje i
        prijenosivost svojih podataka, kao i pravo na prigovor na obradu. Zahtjev možete poslati na
        kontakt podatke navedene u točki 1., ili u aplikaciji kroz odjeljak Profil urediti/izbrisati svoj
        račun.
      </p>

      <h2 className="mt-4 text-xl font-bold">7. Sigurnost</h2>
      <p>
        Pristup vašim podacima ograničen je pravilima na razini baze podataka (Row Level Security) — samo
        vi i ovlašteno osoblje salona imate uvid u vaše rezervacije.
      </p>

      <h2 className="mt-4 text-xl font-bold">8. Kontakt</h2>
      <p>Za sva pitanja vezana uz privatnost podataka obratite nam se na kontakt naveden u točki 1.</p>
    </div>
  );
}
