import { useEffect, useState } from "react";
import { strings } from "../lib/strings";
import { DANI, DAN_LABELS } from "../lib/queries/staff";
import { useSalonSettings, useUpdateSalonSettings } from "../lib/queries/settings";

type RadnoVrijemeDan = { od: string; do: string } | null;
type RadnoVrijemeSalona = Partial<Record<string, RadnoVrijemeDan>>;

export function Postavke() {
  const { data: settings, isLoading } = useSalonSettings();
  const updateSettings = useUpdateSalonSettings();

  const [naziv, setNaziv] = useState("");
  const [adresa, setAdresa] = useState("");
  const [telefon, setTelefon] = useState("");
  const [minimalnaNajava, setMinimalnaNajava] = useState("2");
  const [maxDana, setMaxDana] = useState("30");
  const [pravilaOtkazivanja, setPravilaOtkazivanja] = useState("24");
  const [radnoVrijeme, setRadnoVrijeme] = useState<RadnoVrijemeSalona>({});
  const [spremljeno, setSpremljeno] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setNaziv(settings.naziv);
    setAdresa(settings.adresa ?? "");
    setTelefon(settings.telefon ?? "");
    setMinimalnaNajava(String(settings.minimalna_najava_sati));
    setMaxDana(String(settings.max_dana_unaprijed));
    setPravilaOtkazivanja(String(settings.pravila_otkazivanja_sati));
    setRadnoVrijeme((settings.radno_vrijeme_salona as RadnoVrijemeSalona) ?? {});
  }, [settings]);

  function postaviDan(dan: string, vrijednost: RadnoVrijemeDan) {
    setRadnoVrijeme((prev) => ({ ...prev, [dan]: vrijednost }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await updateSettings.mutateAsync({
      naziv,
      adresa: adresa || null,
      telefon: telefon || null,
      minimalna_najava_sati: Number(minimalnaNajava),
      max_dana_unaprijed: Number(maxDana),
      pravila_otkazivanja_sati: Number(pravilaOtkazivanja),
      radno_vrijeme_salona: radnoVrijeme,
    });
    setSpremljeno(true);
    setTimeout(() => setSpremljeno(false), 2000);
  }

  if (isLoading) return <p className="text-sm text-warm-600">Učitavanje...</p>;

  return (
    <form onSubmit={handleSubmit} className="flex max-w-xl flex-col gap-4">
      <h1 className="text-2xl font-extrabold text-warm-900 dark:text-white">{strings.nav.postavke}</h1>

      <div className="flex flex-col">
        <label className="text-xs text-warm-600 dark:text-warm-400">Naziv salona</label>
        <input className="rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900" value={naziv} onChange={(e) => setNaziv(e.target.value)} />
      </div>
      <div className="flex flex-col">
        <label className="text-xs text-warm-600 dark:text-warm-400">Adresa</label>
        <input className="rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900" value={adresa} onChange={(e) => setAdresa(e.target.value)} />
      </div>
      <div className="flex flex-col">
        <label className="text-xs text-warm-600 dark:text-warm-400">Telefon</label>
        <input className="rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900" value={telefon} onChange={(e) => setTelefon(e.target.value)} />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="flex flex-col">
          <label className="text-xs text-warm-600 dark:text-warm-400">Min. najava (h)</label>
          <input
            type="number"
            className="rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900"
            value={minimalnaNajava}
            onChange={(e) => setMinimalnaNajava(e.target.value)}
          />
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-warm-600 dark:text-warm-400">Max dana unaprijed</label>
          <input
            type="number"
            className="rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900"
            value={maxDana}
            onChange={(e) => setMaxDana(e.target.value)}
          />
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-warm-600 dark:text-warm-400">Otkazivanje (h prije)</label>
          <input
            type="number"
            className="rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900"
            value={pravilaOtkazivanja}
            onChange={(e) => setPravilaOtkazivanja(e.target.value)}
          />
        </div>
      </div>

      <div>
        <p className="mb-1 text-sm font-medium">Radno vrijeme salona</p>
        <div className="flex flex-col gap-1">
          {DANI.map((dan) => {
            const vrijednost = radnoVrijeme[dan] ?? null;
            const radi = vrijednost !== null;
            return (
              <div key={dan} className="flex items-center gap-2 text-sm">
                <label className="flex w-32 items-center gap-1">
                  <input
                    type="checkbox"
                    checked={radi}
                    onChange={(e) => postaviDan(dan, e.target.checked ? { od: "09:00", do: "20:00" } : null)}
                  />
                  {DAN_LABELS[dan]}
                </label>
                {radi && (
                  <>
                    <input
                      type="time"
                      className="rounded-lg border border-warm-200 px-1 py-0.5 dark:border-warm-800 dark:bg-warm-900"
                      value={vrijednost!.od}
                      onChange={(e) => postaviDan(dan, { ...vrijednost!, od: e.target.value })}
                    />
                    <span>—</span>
                    <input
                      type="time"
                      className="rounded-lg border border-warm-200 px-1 py-0.5 dark:border-warm-800 dark:bg-warm-900"
                      value={vrijednost!.do}
                      onChange={(e) => postaviDan(dan, { ...vrijednost!, do: e.target.value })}
                    />
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <button type="submit" disabled={updateSettings.isPending} className="w-fit rounded-xl bg-primary-500 px-4 py-1.5 text-sm font-bold text-white hover:bg-primary-600">
        {updateSettings.isPending ? "Spremanje..." : "Spremi postavke"}
      </button>
      {spremljeno && <p className="text-sm text-success">Spremljeno.</p>}
    </form>
  );
}
