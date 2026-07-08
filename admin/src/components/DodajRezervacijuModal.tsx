import { useState } from "react";
import { useServices } from "../lib/queries/services";
import { useStaff } from "../lib/queries/staff";
import { useClientSearch, useCreateAdminBooking } from "../lib/queries/bookings";

type Stavka = { service_id: string; naziv: string; varijacija: string | null };

export function DodajRezervacijuModal({ datum, onClose }: { datum: string; onClose: () => void }) {
  const { data: services } = useServices();
  const { data: staff } = useStaff();
  const createBooking = useCreateAdminBooking();

  const [staffId, setStaffId] = useState("");
  const [vrijeme, setVrijeme] = useState("09:00");
  const [stavke, setStavke] = useState<Stavka[]>([]);
  const [tipKlijenta, setTipKlijenta] = useState<"gost" | "registrirani">("gost");
  const [klijentIme, setKlijentIme] = useState("");
  const [klijentTelefon, setKlijentTelefon] = useState("");
  const [pretraga, setPretraga] = useState("");
  const [odabraniKlijentId, setOdabraniKlijentId] = useState<string | null>(null);
  const [odabraniKlijentIme, setOdabraniKlijentIme] = useState("");
  const [napomena, setNapomena] = useState("");
  const [greska, setGreska] = useState<string | null>(null);

  const { data: rezultatiPretrage } = useClientSearch(pretraga);

  function toggleUsluga(serviceId: string, naziv: string) {
    setStavke((prev) => {
      const postoji = prev.find((s) => s.service_id === serviceId && s.varijacija === null);
      if (postoji) return prev.filter((s) => !(s.service_id === serviceId && s.varijacija === null));
      return [...prev, { service_id: serviceId, naziv, varijacija: null }];
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setGreska(null);

    if (!staffId || stavke.length === 0) {
      setGreska("Odaberite frizera i barem jednu uslugu.");
      return;
    }
    if (tipKlijenta === "gost" && !klijentIme) {
      setGreska("Unesite ime gosta.");
      return;
    }
    if (tipKlijenta === "registrirani" && !odabraniKlijentId) {
      setGreska("Odaberite registriranog klijenta.");
      return;
    }

    try {
      await createBooking.mutateAsync({
        staffId,
        datum,
        vrijemeOd: vrijeme,
        stavke: stavke.map((s) => ({ service_id: s.service_id, varijacija: s.varijacija })),
        userId: tipKlijenta === "registrirani" ? odabraniKlijentId! : undefined,
        klijentIme: tipKlijenta === "gost" ? klijentIme : undefined,
        klijentTelefon: tipKlijenta === "gost" ? klijentTelefon : undefined,
        napomena: napomena || undefined,
      });
      onClose();
    } catch (err) {
      setGreska(err instanceof Error ? err.message : "Greška prilikom kreiranja rezervacije.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[85vh] w-[32rem] flex-col gap-3 overflow-y-auto rounded-2xl bg-white p-6 dark:bg-warm-900"
      >
        <h2 className="text-lg font-bold text-warm-900 dark:text-white">Ručno dodavanje rezervacije — {datum}</h2>

        <div className="flex flex-col">
          <label className="text-xs text-warm-600 dark:text-warm-400">Frizer</label>
          <select
            className="rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900"
            value={staffId}
            onChange={(e) => setStaffId(e.target.value)}
          >
            <option value="">Odaberite frizera</option>
            {staff?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.ime}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col">
          <label className="text-xs text-warm-600 dark:text-warm-400">Vrijeme</label>
          <input
            type="time"
            className="rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900"
            value={vrijeme}
            onChange={(e) => setVrijeme(e.target.value)}
          />
        </div>

        <div>
          <label className="text-xs text-warm-600 dark:text-warm-400">Usluge</label>
          <div className="mt-1 flex max-h-40 flex-col gap-1 overflow-y-auto">
            {services?.map((s) => (
              <label key={s.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={stavke.some((st) => st.service_id === s.id)}
                  onChange={() => toggleUsluga(s.id, s.naziv)}
                />
                {s.naziv} — {s.cijena} €
              </label>
            ))}
          </div>
        </div>

        <div className="flex gap-4 text-sm">
          <label className="flex items-center gap-1">
            <input type="radio" checked={tipKlijenta === "gost"} onChange={() => setTipKlijenta("gost")} />
            Gost (telefon)
          </label>
          <label className="flex items-center gap-1">
            <input
              type="radio"
              checked={tipKlijenta === "registrirani"}
              onChange={() => setTipKlijenta("registrirani")}
            />
            Registrirani klijent
          </label>
        </div>

        {tipKlijenta === "gost" ? (
          <div className="flex gap-2">
            <input
              className="flex-1 rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900"
              placeholder="Ime i prezime"
              value={klijentIme}
              onChange={(e) => setKlijentIme(e.target.value)}
            />
            <input
              className="w-32 rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900"
              placeholder="Telefon"
              value={klijentTelefon}
              onChange={(e) => setKlijentTelefon(e.target.value)}
            />
          </div>
        ) : (
          <div>
            <input
              className="w-full rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900"
              placeholder="Pretraži klijenta po imenu ili emailu"
              value={odabraniKlijentIme || pretraga}
              onChange={(e) => {
                setPretraga(e.target.value);
                setOdabraniKlijentId(null);
                setOdabraniKlijentIme("");
              }}
            />
            {rezultatiPretrage && rezultatiPretrage.length > 0 && !odabraniKlijentId && (
              <ul className="mt-1 flex flex-col gap-1 rounded-xl border border-warm-200 p-1 dark:border-warm-800">
                {rezultatiPretrage.map((k) => (
                  <li key={k.id}>
                    <button
                      type="button"
                      className="w-full rounded-lg px-2 py-1 text-left text-sm hover:bg-primary-50 dark:hover:bg-warm-800"
                      onClick={() => {
                        setOdabraniKlijentId(k.id);
                        setOdabraniKlijentIme(`${k.ime} ${k.prezime} (${k.email})`);
                      }}
                    >
                      {k.ime} {k.prezime} — {k.email}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <textarea
          className="rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900"
          placeholder="Napomena"
          value={napomena}
          onChange={(e) => setNapomena(e.target.value)}
        />

        {greska && <p className="text-sm text-danger">{greska}</p>}

        <div className="mt-2 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-xl px-4 py-1.5 text-sm text-warm-600 dark:text-warm-400">
            Odustani
          </button>
          <button
            type="submit"
            disabled={createBooking.isPending}
            className="rounded-xl bg-primary-500 px-4 py-1.5 text-sm font-bold text-white hover:bg-primary-600 disabled:opacity-50"
          >
            {createBooking.isPending ? "..." : "Dodaj rezervaciju"}
          </button>
        </div>
      </form>
    </div>
  );
}
