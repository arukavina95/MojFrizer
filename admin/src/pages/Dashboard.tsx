import { useMemo } from "react";
import { strings } from "../lib/strings";
import { useStaff } from "../lib/queries/staff";
import { imeKlijenta, useBookingsForDate } from "../lib/queries/bookings";

const danas = new Date().toISOString().slice(0, 10);

export function Dashboard() {
  const { data: termini, isLoading } = useBookingsForDate(danas);
  const { data: staff } = useStaff();

  const stats = useMemo(() => {
    const svi = termini ?? [];
    return {
      ukupno: svi.length,
      pending: svi.filter((t) => t.status === "pending").length,
      otkazano: svi.filter((t) => t.status === "cancelled").length,
    };
  }, [termini]);

  const poFrizeru = useMemo(() => {
    const mapa = new Map<string, number>();
    for (const t of termini ?? []) {
      if (t.status === "cancelled") continue;
      mapa.set(t.staff_id, (mapa.get(t.staff_id) ?? 0) + 1);
    }
    return mapa;
  }, [termini]);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-extrabold text-warm-900 dark:text-white">{strings.nav.dashboard}</h1>

      <div className="grid grid-cols-3 gap-4">
        <StatTile naslov="Termini danas" vrijednost={stats.ukupno} />
        <StatTile naslov="Na čekanju" vrijednost={stats.pending} />
        <StatTile naslov="Otkazano danas" vrijednost={stats.otkazano} />
      </div>

      <div>
        <h2 className="mb-2 text-lg font-bold">Zauzetost po frizeru</h2>
        <ul className="flex flex-col gap-1">
          {staff?.map((s) => (
            <li key={s.id} className="flex justify-between text-sm">
              <span>{s.ime}</span>
              <span>{poFrizeru.get(s.id) ?? 0} termina</span>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h2 className="mb-2 text-lg font-bold">Današnji termini</h2>
        {isLoading && <p className="text-sm text-warm-600">Učitavanje...</p>}
        <ul className="flex flex-col gap-2">
          {(termini ?? []).map((t) => (
            <li key={t.id} className="rounded-xl border border-warm-200 p-3 text-sm dark:border-warm-800">
              <span className="font-semibold">{t.vrijeme_od.slice(0, 5)}</span> — {t.staff?.ime} — {imeKlijenta(t)} —{" "}
              <span className="text-warm-600 dark:text-warm-400">{t.status}</span>
            </li>
          ))}
          {termini?.length === 0 && <p className="text-sm text-warm-400">Nema termina za danas.</p>}
        </ul>
      </div>
    </div>
  );
}

function StatTile({ naslov, vrijednost }: { naslov: string; vrijednost: number }) {
  return (
    <div className="rounded-2xl border border-warm-200 bg-white p-4 dark:border-warm-800 dark:bg-warm-900">
      <p className="text-sm text-warm-600 dark:text-warm-400">{naslov}</p>
      <p className="text-2xl font-extrabold text-primary-600">{vrijednost}</p>
    </div>
  );
}
