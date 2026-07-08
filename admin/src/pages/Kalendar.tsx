import { useState } from "react";
import { strings } from "../lib/strings";
import { useStaff } from "../lib/queries/staff";
import { imeKlijenta, useBookingsForDate, useUpdateBookingStatus, type AdminBooking } from "../lib/queries/bookings";
import { DodajRezervacijuModal } from "../components/DodajRezervacijuModal";

const GRID_START_MIN = 8 * 60;
const GRID_END_MIN = 20 * 60;
const GRID_TOTAL_MIN = GRID_END_MIN - GRID_START_MIN;
const GRID_VISINA_PX = 840;

const STATUS_BOJA: Record<string, string> = {
  pending: "bg-amber-200 border-amber-400 dark:bg-amber-900 dark:border-amber-700",
  confirmed: "bg-emerald-200 border-emerald-400 dark:bg-emerald-900 dark:border-emerald-700",
  cancelled: "bg-neutral-200 border-neutral-400 text-neutral-500 line-through dark:bg-neutral-800",
  completed: "bg-sky-200 border-sky-400 dark:bg-sky-900 dark:border-sky-700",
  no_show: "bg-red-200 border-red-400 dark:bg-red-900 dark:border-red-700",
};

function vrijemeUMinute(v: string): number {
  const [h, m] = v.split(":").map(Number);
  return h * 60 + m;
}

export function Kalendar() {
  const [datum, setDatum] = useState(new Date().toISOString().slice(0, 10));
  const [prikaziModal, setPrikaziModal] = useState(false);
  const [odabraniTermin, setOdabraniTermin] = useState<AdminBooking | null>(null);

  const { data: staff } = useStaff();
  const { data: termini } = useBookingsForDate(datum);
  const updateStatus = useUpdateBookingStatus();

  function pomakniDatum(dani: number) {
    const d = new Date(datum + "T00:00:00");
    d.setDate(d.getDate() + dani);
    setDatum(d.toISOString().slice(0, 10));
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{strings.nav.kalendar}</h1>
        <button onClick={() => setPrikaziModal(true)} className="rounded-md bg-neutral-900 px-4 py-1.5 text-sm text-white">
          + Dodaj rezervaciju
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={() => pomakniDatum(-1)} className="rounded-md border border-neutral-300 px-2 py-1 text-sm">
          ←
        </button>
        <input
          type="date"
          className="rounded-md border border-neutral-300 px-2 py-1 text-sm"
          value={datum}
          onChange={(e) => setDatum(e.target.value)}
        />
        <button onClick={() => pomakniDatum(1)} className="rounded-md border border-neutral-300 px-2 py-1 text-sm">
          →
        </button>
        <button
          onClick={() => setDatum(new Date().toISOString().slice(0, 10))}
          className="rounded-md border border-neutral-300 px-2 py-1 text-sm"
        >
          Danas
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto">
        <div className="relative w-12 shrink-0" style={{ height: GRID_VISINA_PX }}>
          {Array.from({ length: (GRID_END_MIN - GRID_START_MIN) / 60 + 1 }).map((_, i) => (
            <div
              key={i}
              className="absolute text-xs text-neutral-400"
              style={{ top: (i * 60 * GRID_VISINA_PX) / GRID_TOTAL_MIN }}
            >
              {String(8 + i).padStart(2, "0")}:00
            </div>
          ))}
        </div>

        {staff?.map((s) => {
          const terminiFrizera = (termini ?? []).filter((t) => t.staff_id === s.id);
          return (
            <div key={s.id} className="w-48 shrink-0">
              <p className="mb-1 text-center text-sm font-medium">{s.ime}</p>
              <div
                className="relative rounded-md border border-neutral-200 dark:border-neutral-800"
                style={{ height: GRID_VISINA_PX }}
              >
                {terminiFrizera.map((t) => {
                  const od = vrijemeUMinute(t.vrijeme_od.slice(0, 5));
                  const doo = vrijemeUMinute(t.vrijeme_do.slice(0, 5));
                  const top = ((od - GRID_START_MIN) / GRID_TOTAL_MIN) * GRID_VISINA_PX;
                  const height = Math.max(((doo - od) / GRID_TOTAL_MIN) * GRID_VISINA_PX, 20);
                  return (
                    <button
                      key={t.id}
                      onClick={() => setOdabraniTermin(t)}
                      className={`absolute left-0.5 right-0.5 overflow-hidden rounded border px-1 py-0.5 text-left text-xs ${
                        STATUS_BOJA[t.status] ?? ""
                      }`}
                      style={{ top, height }}
                    >
                      <div className="font-medium">{t.vrijeme_od.slice(0, 5)}</div>
                      <div>{imeKlijenta(t)}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {prikaziModal && <DodajRezervacijuModal datum={datum} onClose={() => setPrikaziModal(false)} />}

      {odabraniTermin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setOdabraniTermin(null)}>
          <div
            className="flex w-96 flex-col gap-2 rounded-md bg-white p-6 dark:bg-neutral-900"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold">
              {odabraniTermin.vrijeme_od.slice(0, 5)}–{odabraniTermin.vrijeme_do.slice(0, 5)} — {odabraniTermin.staff?.ime}
            </h2>
            <p className="text-sm">{imeKlijenta(odabraniTermin)}</p>
            {odabraniTermin.klijent_telefon && <p className="text-sm text-neutral-500">{odabraniTermin.klijent_telefon}</p>}
            <ul className="text-sm">
              {odabraniTermin.booking_items.map((it) => (
                <li key={it.id}>
                  {it.services?.naziv}
                  {it.varijacija ? ` — ${it.varijacija}` : ""} ({it.trajanje_min} min, {it.cijena} €)
                </li>
              ))}
            </ul>
            {odabraniTermin.napomena_klijenta && (
              <p className="text-sm italic text-neutral-500">„{odabraniTermin.napomena_klijenta}"</p>
            )}
            <p className="text-sm">
              Status: <span className="font-medium">{odabraniTermin.status}</span>
            </p>

            <div className="mt-2 flex flex-wrap gap-2">
              {odabraniTermin.status === "pending" && (
                <ActionButton
                  label="Potvrdi"
                  onClick={() => updateStatus.mutate({ id: odabraniTermin.id, status: "confirmed" })}
                />
              )}
              {(odabraniTermin.status === "confirmed" || odabraniTermin.status === "pending") && (
                <>
                  <ActionButton
                    label="Označi odrađeno"
                    onClick={() => updateStatus.mutate({ id: odabraniTermin.id, status: "completed" })}
                  />
                  <ActionButton
                    label="Nije se pojavio/la"
                    onClick={() => updateStatus.mutate({ id: odabraniTermin.id, status: "no_show" })}
                  />
                  <ActionButton
                    label="Otkaži"
                    variant="opasno"
                    onClick={() => updateStatus.mutate({ id: odabraniTermin.id, status: "cancelled" })}
                  />
                </>
              )}
            </div>

            <button onClick={() => setOdabraniTermin(null)} className="mt-2 text-sm text-neutral-500">
              Zatvori
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ActionButton({
  label,
  onClick,
  variant,
}: {
  label: string;
  onClick: () => void;
  variant?: "opasno";
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-md px-3 py-1 text-sm ${
        variant === "opasno" ? "bg-red-600 text-white" : "bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900"
      }`}
    >
      {label}
    </button>
  );
}
