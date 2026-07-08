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
  pending: "bg-warning/20 border-warning",
  confirmed: "bg-success/20 border-success",
  cancelled: "bg-warm-200 border-warm-400 text-warm-600 line-through dark:bg-warm-800 dark:border-warm-700",
  completed: "bg-primary-100 border-primary-300",
  no_show: "bg-danger/20 border-danger",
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
        <h1 className="text-2xl font-extrabold text-warm-900 dark:text-white">{strings.nav.kalendar}</h1>
        <button onClick={() => setPrikaziModal(true)} className="rounded-xl bg-primary-500 px-4 py-1.5 text-sm font-bold text-white hover:bg-primary-600">
          + Dodaj rezervaciju
        </button>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={() => pomakniDatum(-1)} className="rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800">
          ←
        </button>
        <input
          type="date"
          className="rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900"
          value={datum}
          onChange={(e) => setDatum(e.target.value)}
        />
        <button onClick={() => pomakniDatum(1)} className="rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800">
          →
        </button>
        <button
          onClick={() => setDatum(new Date().toISOString().slice(0, 10))}
          className="rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800"
        >
          Danas
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto">
        <div className="relative w-12 shrink-0" style={{ height: GRID_VISINA_PX }}>
          {Array.from({ length: (GRID_END_MIN - GRID_START_MIN) / 60 + 1 }).map((_, i) => (
            <div
              key={i}
              className="absolute text-xs text-warm-400"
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
              <p className="mb-1 text-center text-sm font-semibold">{s.ime}</p>
              <div
                className="relative rounded-2xl border border-warm-200 dark:border-warm-800"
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
                      className={`absolute left-0.5 right-0.5 overflow-hidden rounded-lg border px-1 py-0.5 text-left text-xs ${
                        STATUS_BOJA[t.status] ?? ""
                      }`}
                      style={{ top, height }}
                    >
                      <div className="font-semibold">{t.vrijeme_od.slice(0, 5)}</div>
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
            className="flex w-96 flex-col gap-2 rounded-2xl bg-white p-6 dark:bg-warm-900"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold">
              {odabraniTermin.vrijeme_od.slice(0, 5)}–{odabraniTermin.vrijeme_do.slice(0, 5)} — {odabraniTermin.staff?.ime}
            </h2>
            <p className="text-sm">{imeKlijenta(odabraniTermin)}</p>
            {odabraniTermin.klijent_telefon && <p className="text-sm text-warm-600 dark:text-warm-400">{odabraniTermin.klijent_telefon}</p>}
            <ul className="text-sm">
              {odabraniTermin.booking_items.map((it) => (
                <li key={it.id}>
                  {it.services?.naziv}
                  {it.varijacija ? ` — ${it.varijacija}` : ""} ({it.trajanje_min} min, {it.cijena} €)
                </li>
              ))}
            </ul>
            {odabraniTermin.napomena_klijenta && (
              <p className="text-sm italic text-warm-600 dark:text-warm-400">„{odabraniTermin.napomena_klijenta}"</p>
            )}
            <p className="text-sm">
              Status: <span className="font-semibold">{odabraniTermin.status}</span>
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

            <button onClick={() => setOdabraniTermin(null)} className="mt-2 text-sm text-warm-600 dark:text-warm-400">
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
      className={`rounded-lg px-3 py-1 text-sm font-semibold ${
        variant === "opasno" ? "bg-danger text-white" : "bg-primary-500 text-white hover:bg-primary-600"
      }`}
    >
      {label}
    </button>
  );
}
