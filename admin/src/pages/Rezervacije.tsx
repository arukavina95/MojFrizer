import { useState } from "react";
import { strings } from "../lib/strings";
import { imeKlijenta, useBookingsFiltered, useUpdateBookingStatus, type BookingStatus } from "../lib/queries/bookings";

const STATUS_OPTIONS: { value: BookingStatus | ""; label: string }[] = [
  { value: "", label: "Svi statusi" },
  { value: "pending", label: "Na čekanju" },
  { value: "confirmed", label: "Potvrđeno" },
  { value: "completed", label: "Odrađeno" },
  { value: "cancelled", label: "Otkazano" },
  { value: "no_show", label: "Nije se pojavio/la" },
];

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-warning/20 text-warning",
  confirmed: "bg-success/20 text-success",
  completed: "bg-warm-200 text-warm-600 dark:bg-warm-800 dark:text-warm-400",
  cancelled: "bg-warm-200 text-warm-600 dark:bg-warm-800 dark:text-warm-400",
  no_show: "bg-danger/20 text-danger",
};

export function Rezervacije() {
  const [status, setStatus] = useState<BookingStatus | "">("");
  const [datumOd, setDatumOd] = useState("");
  const [datumDo, setDatumDo] = useState("");

  const { data: termini, isLoading } = useBookingsFiltered({
    status: status || undefined,
    datumOd: datumOd || undefined,
    datumDo: datumDo || undefined,
  });
  const updateStatus = useUpdateBookingStatus();

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-extrabold text-warm-900 dark:text-white">{strings.nav.rezervacije}</h1>

      <div className="flex flex-wrap gap-2">
        <select
          className="rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900"
          value={status}
          onChange={(e) => setStatus(e.target.value as BookingStatus | "")}
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <input
          type="date"
          className="rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900"
          value={datumOd}
          onChange={(e) => setDatumOd(e.target.value)}
        />
        <input
          type="date"
          className="rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900"
          value={datumDo}
          onChange={(e) => setDatumDo(e.target.value)}
        />
      </div>

      {isLoading && <p className="text-sm text-warm-600">Učitavanje...</p>}

      <div className="overflow-x-auto rounded-2xl border border-warm-200 bg-white p-4 dark:border-warm-800 dark:bg-warm-900">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-warm-200 dark:border-warm-800">
              <th className="py-2 pr-4">Datum</th>
              <th className="py-2 pr-4">Vrijeme</th>
              <th className="py-2 pr-4">Frizer</th>
              <th className="py-2 pr-4">Klijent</th>
              <th className="py-2 pr-4">Usluge</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 pr-4">Akcije</th>
            </tr>
          </thead>
          <tbody>
            {(termini ?? []).map((t) => (
              <tr key={t.id} className="border-b border-warm-100 dark:border-warm-800">
                <td className="py-2 pr-4">{t.datum}</td>
                <td className="py-2 pr-4">{t.vrijeme_od.slice(0, 5)}</td>
                <td className="py-2 pr-4">{t.staff?.ime}</td>
                <td className="py-2 pr-4">{imeKlijenta(t)}</td>
                <td className="py-2 pr-4">{t.booking_items.map((i) => i.services?.naziv).join(", ")}</td>
                <td className="py-2 pr-4">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${STATUS_BADGE[t.status] ?? ""}`}>
                    {STATUS_OPTIONS.find((o) => o.value === t.status)?.label ?? t.status}
                  </span>
                </td>
                <td className="py-2 pr-4">
                  <div className="flex gap-2">
                    {t.status === "pending" && (
                      <button
                        onClick={() => updateStatus.mutate({ id: t.id, status: "confirmed" })}
                        className="text-warm-600 hover:text-primary-600 hover:underline"
                      >
                        Potvrdi
                      </button>
                    )}
                    {(t.status === "pending" || t.status === "confirmed") && (
                      <>
                        <button
                          onClick={() => updateStatus.mutate({ id: t.id, status: "completed" })}
                          className="text-warm-600 hover:text-primary-600 hover:underline"
                        >
                          Odrađeno
                        </button>
                        <button
                          onClick={() => updateStatus.mutate({ id: t.id, status: "no_show" })}
                          className="text-warm-600 hover:text-primary-600 hover:underline"
                        >
                          Nije došao
                        </button>
                        <button
                          onClick={() => updateStatus.mutate({ id: t.id, status: "cancelled" })}
                          className="text-danger hover:underline"
                        >
                          Otkaži
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {termini?.length === 0 && <p className="mt-4 text-sm text-warm-400">Nema rezervacija za odabrane filtere.</p>}
      </div>
    </div>
  );
}
