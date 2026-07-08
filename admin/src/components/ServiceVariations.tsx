import { useState } from "react";
import { useCreateVariation, useDeleteVariation, useServiceVariations } from "../lib/queries/services";

export function ServiceVariations({ serviceId }: { serviceId: string }) {
  const { data: variations } = useServiceVariations(serviceId);
  const createVariation = useCreateVariation();
  const deleteVariation = useDeleteVariation();

  const [naziv, setNaziv] = useState("");
  const [trajanjeMin, setTrajanjeMin] = useState("");
  const [cijena, setCijena] = useState("");

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!naziv || !trajanjeMin || !cijena) return;
    createVariation.mutate({
      service_id: serviceId,
      naziv,
      trajanje_min: Number(trajanjeMin),
      cijena: Number(cijena),
    });
    setNaziv("");
    setTrajanjeMin("");
    setCijena("");
  }

  return (
    <div className="mt-2 border-t border-warm-200 pt-2 pl-4 dark:border-warm-800">
      <p className="mb-1 text-xs font-bold text-warm-600 dark:text-warm-400">Varijacije</p>
      <ul className="mb-2 flex flex-col gap-1">
        {variations?.map((v) => (
          <li key={v.id} className="flex items-center justify-between text-sm">
            <span>
              {v.naziv} — {v.trajanje_min} min — {v.cijena} €
            </span>
            <button
              onClick={() => deleteVariation.mutate({ id: v.id, serviceId })}
              className="text-xs text-danger hover:underline"
            >
              Obriši
            </button>
          </li>
        ))}
        {variations?.length === 0 && <li className="text-sm text-warm-400">Nema varijacija.</li>}
      </ul>
      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          className="w-32 rounded-md border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900"
          placeholder="Naziv"
          value={naziv}
          onChange={(e) => setNaziv(e.target.value)}
        />
        <input
          className="w-20 rounded-md border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900"
          placeholder="Min"
          type="number"
          value={trajanjeMin}
          onChange={(e) => setTrajanjeMin(e.target.value)}
        />
        <input
          className="w-20 rounded-md border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900"
          placeholder="Cijena"
          type="number"
          value={cijena}
          onChange={(e) => setCijena(e.target.value)}
        />
        <button type="submit" className="rounded-xl bg-primary-500 px-3 py-1 text-sm font-bold text-white hover:bg-primary-600">
          Dodaj
        </button>
      </form>
    </div>
  );
}
