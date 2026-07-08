import { useState } from "react";
import { strings } from "../lib/strings";
import { useCreatePromotion, useDeletePromotion, usePromotions, useUpdatePromotion } from "../lib/queries/promotions";

const emptyForm = { naslov: "", opis: "", vrijedi_od: "", vrijedi_do: "", slika_url: "" };

export function Promocije() {
  const { data: promotions, isLoading } = usePromotions();
  const createPromotion = useCreatePromotion();
  const updatePromotion = useUpdatePromotion();
  const deletePromotion = useDeletePromotion();

  const [form, setForm] = useState(emptyForm);
  const [greska, setGreska] = useState<string | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setGreska(null);
    if (!form.naslov) {
      setGreska("Naslov je obavezan.");
      return;
    }
    try {
      await createPromotion.mutateAsync({
        naslov: form.naslov,
        opis: form.opis || null,
        vrijedi_od: form.vrijedi_od || null,
        vrijedi_do: form.vrijedi_do || null,
        slika_url: form.slika_url || null,
      });
      setForm(emptyForm);
    } catch (err) {
      setGreska(err instanceof Error ? err.message : "Greška prilikom spremanja.");
    }
  }

  const danas = new Date().toISOString().slice(0, 10);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{strings.nav.promocije}</h1>

      <form onSubmit={handleCreate} className="flex flex-wrap items-end gap-2 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
        <div className="flex flex-col">
          <label className="text-xs text-neutral-500">Naslov</label>
          <input
            className="rounded-md border border-neutral-300 px-2 py-1 text-sm"
            value={form.naslov}
            onChange={(e) => setForm({ ...form, naslov: e.target.value })}
          />
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-neutral-500">Opis</label>
          <input
            className="w-64 rounded-md border border-neutral-300 px-2 py-1 text-sm"
            value={form.opis}
            onChange={(e) => setForm({ ...form, opis: e.target.value })}
          />
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-neutral-500">Vrijedi od</label>
          <input
            type="date"
            className="rounded-md border border-neutral-300 px-2 py-1 text-sm"
            value={form.vrijedi_od}
            onChange={(e) => setForm({ ...form, vrijedi_od: e.target.value })}
          />
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-neutral-500">Vrijedi do</label>
          <input
            type="date"
            className="rounded-md border border-neutral-300 px-2 py-1 text-sm"
            value={form.vrijedi_do}
            onChange={(e) => setForm({ ...form, vrijedi_do: e.target.value })}
          />
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-neutral-500">URL slike</label>
          <input
            className="w-48 rounded-md border border-neutral-300 px-2 py-1 text-sm"
            value={form.slika_url}
            onChange={(e) => setForm({ ...form, slika_url: e.target.value })}
          />
        </div>
        <button type="submit" className="rounded-md bg-neutral-900 px-4 py-1.5 text-sm text-white">
          Dodaj promociju
        </button>
      </form>

      {greska && <p className="text-sm text-red-600">{greska}</p>}
      {isLoading && <p className="text-sm text-neutral-500">Učitavanje...</p>}

      <ul className="flex flex-col gap-2">
        {promotions?.map((p) => {
          const istekla = p.vrijedi_do !== null && p.vrijedi_do < danas;
          return (
            <li key={p.id} className="rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-medium">{p.naslov}</span>
                  {p.opis && <span className="text-sm text-neutral-500"> — {p.opis}</span>}
                  {(p.vrijedi_od || p.vrijedi_do) && (
                    <span className="text-sm text-neutral-500">
                      {" "}
                      ({p.vrijedi_od ?? "…"} – {p.vrijedi_do ?? "…"})
                    </span>
                  )}
                  {istekla && <span className="text-sm text-amber-600"> — istekla</span>}
                </div>
                <div className="flex gap-2 text-sm">
                  {!istekla && (
                    <button
                      onClick={() =>
                        updatePromotion.mutate({
                          id: p.id,
                          updates: { vrijedi_do: danas },
                        })
                      }
                      className="text-neutral-600 hover:underline"
                    >
                      Deaktiviraj
                    </button>
                  )}
                  <button
                    onClick={() => {
                      if (confirm(`Obrisati promociju "${p.naslov}"?`)) deletePromotion.mutate(p.id);
                    }}
                    className="text-red-600 hover:underline"
                  >
                    Obriši
                  </button>
                </div>
              </div>
            </li>
          );
        })}
        {promotions?.length === 0 && <p className="text-sm text-neutral-400">Još nema promocija.</p>}
      </ul>
    </div>
  );
}
