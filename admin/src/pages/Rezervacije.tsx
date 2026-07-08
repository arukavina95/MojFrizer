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
      <h1 className="text-2xl font-semibold">{strings.nav.rezervacije}</h1>

      <div className="flex flex-wrap gap-2">
        <select
          className="rounded-md border border-neutral-300 px-2 py-1 text-sm"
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
          className="rounded-md border border-neutral-300 px-2 py-1 text-sm"
          value={datumOd}
          onChange={(e) => setDatumOd(e.target.value)}
        />
        <input
          type="date"
          className="rounded-md border border-neutral-300 px-2 py-1 text-sm"
          value={datumDo}
          onChange={(e) => setDatumDo(e.target.value)}
        />
      </div>

      {isLoading && <p className="text-sm text-neutral-500">Učitavanje...</p>}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-200 dark:border-neutral-800">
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
              <tr key={t.id} className="border-b border-neutral-100 dark:border-neutral-900">
                <td className="py-2 pr-4">{t.datum}</td>
                <td className="py-2 pr-4">{t.vrijeme_od.slice(0, 5)}</td>
                <td className="py-2 pr-4">{t.staff?.ime}</td>
                <td className="py-2 pr-4">{imeKlijenta(t)}</td>
                <td className="py-2 pr-4">{t.booking_items.map((i) => i.services?.naziv).join(", ")}</td>
                <td className="py-2 pr-4">{t.status}</td>
                <td className="py-2 pr-4">
                  <div className="flex gap-2">
                    {t.status === "pending" && (
                      <button
                        onClick={() => updateStatus.mutate({ id: t.id, status: "confirmed" })}
                        className="text-neutral-600 hover:underline"
                      >
                        Potvrdi
                      </button>
                    )}
                    {(t.status === "pending" || t.status === "confirmed") && (
                      <>
                        <button
                          onClick={() => updateStatus.mutate({ id: t.id, status: "completed" })}
                          className="text-neutral-600 hover:underline"
                        >
                          Odrađeno
                        </button>
                        <button
                          onClick={() => updateStatus.mutate({ id: t.id, status: "no_show" })}
                          className="text-neutral-600 hover:underline"
                        >
                          Nije došao
                        </button>
                        <button
                          onClick={() => updateStatus.mutate({ id: t.id, status: "cancelled" })}
                          className="text-red-600 hover:underline"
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
        {termini?.length === 0 && <p className="mt-4 text-sm text-neutral-400">Nema rezervacija za odabrane filtere.</p>}
      </div>
    </div>
  );
}
