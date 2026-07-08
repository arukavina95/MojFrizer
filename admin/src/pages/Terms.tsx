import { useSalonSettings } from "../lib/queries/settings";

export function Terms() {
  const { data: settings } = useSalonSettings();
  const naziv = settings?.naziv ?? "MojFrizer";
  const najava = settings?.minimalna_najava_sati ?? 2;
  const maxDana = settings?.max_dana_unaprijed ?? 30;
  const otkazivanje = settings?.pravila_otkazivanja_sati ?? 24;
  const danas = new Date().toLocaleDateString("hr-HR");

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4 px-6 py-12 text-warm-900 dark:text-white">
      <h1 className="text-3xl font-extrabold">Uvjeti korištenja</h1>
      <p className="text-sm text-warm-600 dark:text-warm-400">Zadnje ažurirano: {danas}</p>

      <p>
        Korištenjem aplikacije <strong>{naziv}</strong> prihvaćate ove uvjete korištenja. Ako se s njima
        ne slažete, molimo vas da ne koristite aplikaciju.
      </p>

      <h2 className="mt-4 text-xl font-bold">1. Opis usluge</h2>
      <p>
        Aplikacija omogućuje pregled usluga i frizera salona {naziv}, te rezervaciju, izmjenu i
        otkazivanje termina. Registrirani klijenti dobivaju push obavijesti o statusu rezervacije.
      </p>

      <h2 className="mt-4 text-xl font-bold">2. Registracija i točnost podataka</h2>
      <p>
        Za rezervaciju termina potrebna je registracija s valjanom e-mail adresom i telefonskim brojem.
        Odgovorni ste za točnost unesenih podataka i čuvanje povjerljivosti svoje lozinke.
      </p>

      <h2 className="mt-4 text-xl font-bold">3. Pravila rezervacije</h2>
      <ul className="list-disc pl-6">
        <li>Termin je moguće rezervirati najranije {najava} sat(a) unaprijed, a najkasnije {maxDana} dana unaprijed.</li>
        <li>
          Neke usluge zahtijevaju prethodnu konzultaciju sa salonom — takve rezervacije ostaju na
          čekanju dok ih salon ne potvrdi.
        </li>
        <li>Salon zadržava pravo ručne izmjene ili potvrde rezervacije putem telefona.</li>
      </ul>

      <h2 className="mt-4 text-xl font-bold">4. Otkazivanje termina</h2>
      <p>
        Termin možete besplatno otkazati ili izmijeniti putem aplikacije najkasnije {otkazivanje}{" "}
        sat(a) prije zakazanog vremena. Nakon tog roka otkazivanje je moguće isključivo telefonskim
        pozivom salonu. Učestalo neopravdano izostajanje s termina (no-show) salon može evidentirati i
        po potrebi ograničiti mogućnost budućih online rezervacija.
      </p>

      <h2 className="mt-4 text-xl font-bold">5. Cijene</h2>
      <p>
        Prikazane cijene informativne su i mogu se promijeniti; obvezujuća je cijena važeća u trenutku
        pružanja usluge u salonu.
      </p>

      <h2 className="mt-4 text-xl font-bold">6. Ograničenje odgovornosti</h2>
      <p>
        Nastojimo osigurati točnost i dostupnost aplikacije, no ne jamčimo neprekidan rad servisa (npr.
        zbog održavanja ili tehničkih problema izvan naše kontrole).
      </p>

      <h2 className="mt-4 text-xl font-bold">7. Izmjene uvjeta</h2>
      <p>
        Ove uvjete možemo povremeno ažurirati. O značajnijim izmjenama obavijestit ćemo vas unutar
        aplikacije.
      </p>

      <h2 className="mt-4 text-xl font-bold">8. Mjerodavno pravo</h2>
      <p>Na ove uvjete primjenjuje se pravo Republike Hrvatske.</p>
    </div>
  );
}
