import { useState } from "react";
import { strings } from "../lib/strings";
import { useClientBookings, useClients, type Client } from "../lib/queries/clients";

const STATUS_LABELS: Record<string, string> = {
  pending: "Na čekanju",
  confirmed: "Potvrđeno",
  completed: "Odrađeno",
  cancelled: "Otkazano",
  no_show: "Nije se pojavio/la",
};

export function Klijenti() {
  const [pretraga, setPretraga] = useState("");
  const [odabraniKlijent, setOdabraniKlijent] = useState<Client | null>(null);

  const { data: klijenti, isLoading } = useClients(pretraga);
  const { data: rezervacije, isLoading: rezervacijeUcitavanje } = useClientBookings(odabraniKlijent?.id ?? null);

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-extrabold text-warm-900 dark:text-white">{strings.nav.klijenti}</h1>

      <input
        className="w-80 rounded-xl border border-warm-200 px-3 py-2 text-sm dark:border-warm-800 dark:bg-warm-900"
        placeholder="Pretraži po imenu, e-mailu ili telefonu"
        value={pretraga}
        onChange={(e) => setPretraga(e.target.value)}
      />

      <div className="flex gap-6">
        <div className="w-96 shrink-0">
          {isLoading && <p className="text-sm text-warm-600">Učitavanje...</p>}
          <ul className="flex flex-col gap-2">
            {klijenti?.map((k) => (
              <li key={k.id}>
                <button
                  onClick={() => setOdabraniKlijent(k)}
                  className={`w-full rounded-2xl border p-3 text-left ${
                    odabraniKlijent?.id === k.id
                      ? "border-primary-500 bg-primary-50 dark:bg-warm-800"
                      : "border-warm-200 bg-white hover:bg-primary-50 dark:border-warm-800 dark:bg-warm-900 dark:hover:bg-warm-800"
                  }`}
                >
                  <p className="font-semibold">
                    {k.ime} {k.prezime}
                  </p>
                  <p className="text-sm text-warm-600 dark:text-warm-400">{k.email}</p>
                  {k.telefon && <p className="text-sm text-warm-600 dark:text-warm-400">{k.telefon}</p>}
                </button>
              </li>
            ))}
            {klijenti?.length === 0 && <p className="text-sm text-warm-400">Nema rezultata.</p>}
          </ul>
        </div>

        <div className="flex-1">
          {!odabraniKlijent ? (
            <p className="text-sm text-warm-600 dark:text-warm-400">Odaberite klijenta za prikaz povijesti rezervacija.</p>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="rounded-2xl border border-warm-200 bg-white p-4 dark:border-warm-800 dark:bg-warm-900">
                <h2 className="text-lg font-bold">
                  {odabraniKlijent.ime} {odabraniKlijent.prezime}
                </h2>
                <p className="text-sm text-warm-600 dark:text-warm-400">{odabraniKlijent.email}</p>
                {odabraniKlijent.telefon && <p className="text-sm text-warm-600 dark:text-warm-400">{odabraniKlijent.telefon}</p>}
                <p className="mt-1 text-xs text-warm-400">
                  Registriran/a {new Date(odabraniKlijent.created_at).toLocaleDateString("hr-HR")}
                </p>
              </div>

              <div>
                <h3 className="mb-2 text-sm font-bold text-warm-600 dark:text-warm-400">Povijest rezervacija</h3>
                {rezervacijeUcitavanje && <p className="text-sm text-warm-600">Učitavanje...</p>}
                <ul className="flex flex-col gap-2">
                  {rezervacije?.map((r) => (
                    <li key={r.id} className="rounded-2xl border border-warm-200 p-3 text-sm dark:border-warm-800">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">
                          {r.datum} u {r.vrijeme_od.slice(0, 5)} — {r.staff?.ime}
                        </span>
                        <span className="text-warm-600 dark:text-warm-400">{STATUS_LABELS[r.status] ?? r.status}</span>
                      </div>
                      <p className="text-warm-600 dark:text-warm-400">
                        {r.booking_items.map((i) => i.services?.naziv).join(", ")} — {r.ukupna_cijena} €
                      </p>
                    </li>
                  ))}
                  {rezervacije?.length === 0 && <p className="text-sm text-warm-400">Još nema rezervacija.</p>}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
