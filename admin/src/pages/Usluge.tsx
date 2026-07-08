import { useState } from "react";
import { strings } from "../lib/strings";
import {
  useCreateService,
  useDeleteService,
  useServices,
  useUpdateService,
  type Service,
} from "../lib/queries/services";
import { ServiceVariations } from "../components/ServiceVariations";

const emptyForm = {
  naziv: "",
  kategorija: "",
  opis: "",
  trajanje_min: "",
  cijena: "",
  zahtijeva_konzultaciju: false,
};

export function Usluge() {
  const { data: services, isLoading } = useServices();
  const createService = useCreateService();
  const updateService = useUpdateService();
  const deleteService = useDeleteService();

  const [form, setForm] = useState(emptyForm);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.naziv || !form.kategorija || !form.trajanje_min || !form.cijena) return;
    createService.mutate({
      naziv: form.naziv,
      kategorija: form.kategorija,
      opis: form.opis || null,
      trajanje_min: Number(form.trajanje_min),
      cijena: Number(form.cijena),
      zahtijeva_konzultaciju: form.zahtijeva_konzultaciju,
    });
    setForm(emptyForm);
  }

  const grupirano = (services ?? []).reduce<Record<string, Service[]>>((acc, s) => {
    (acc[s.kategorija] ??= []).push(s);
    return acc;
  }, {});

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{strings.nav.usluge}</h1>

      <form onSubmit={handleCreate} className="flex flex-wrap items-end gap-2 rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
        <div className="flex flex-col">
          <label className="text-xs text-neutral-500">Naziv</label>
          <input
            className="rounded-md border border-neutral-300 px-2 py-1 text-sm"
            value={form.naziv}
            onChange={(e) => setForm({ ...form, naziv: e.target.value })}
          />
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-neutral-500">Kategorija</label>
          <input
            className="rounded-md border border-neutral-300 px-2 py-1 text-sm"
            value={form.kategorija}
            onChange={(e) => setForm({ ...form, kategorija: e.target.value })}
          />
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-neutral-500">Opis</label>
          <input
            className="rounded-md border border-neutral-300 px-2 py-1 text-sm"
            value={form.opis}
            onChange={(e) => setForm({ ...form, opis: e.target.value })}
          />
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-neutral-500">Trajanje (min)</label>
          <input
            className="w-24 rounded-md border border-neutral-300 px-2 py-1 text-sm"
            type="number"
            value={form.trajanje_min}
            onChange={(e) => setForm({ ...form, trajanje_min: e.target.value })}
          />
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-neutral-500">Cijena (€)</label>
          <input
            className="w-24 rounded-md border border-neutral-300 px-2 py-1 text-sm"
            type="number"
            value={form.cijena}
            onChange={(e) => setForm({ ...form, cijena: e.target.value })}
          />
        </div>
        <label className="flex items-center gap-1 text-sm">
          <input
            type="checkbox"
            checked={form.zahtijeva_konzultaciju}
            onChange={(e) => setForm({ ...form, zahtijeva_konzultaciju: e.target.checked })}
          />
          Zahtijeva konzultaciju
        </label>
        <button type="submit" className="rounded-md bg-neutral-900 px-4 py-1.5 text-sm text-white">
          Dodaj uslugu
        </button>
      </form>

      {isLoading && <p className="text-sm text-neutral-500">Učitavanje...</p>}

      {Object.entries(grupirano).map(([kategorija, stavke]) => (
        <div key={kategorija}>
          <h2 className="mb-2 text-lg font-semibold">{kategorija}</h2>
          <ul className="flex flex-col gap-2">
            {stavke.map((s) => (
              <li key={s.id} className="rounded-md border border-neutral-200 p-3 dark:border-neutral-800">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-medium">{s.naziv}</span>{" "}
                    <span className="text-sm text-neutral-500">
                      — {s.trajanje_min} min — {s.cijena} €{s.zahtijeva_konzultaciju ? " — konzultacija" : ""}
                      {!s.aktivna ? " — neaktivna" : ""}
                    </span>
                  </div>
                  <div className="flex gap-2 text-sm">
                    <button
                      onClick={() => updateService.mutate({ id: s.id, updates: { aktivna: !s.aktivna } })}
                      className="text-neutral-600 hover:underline"
                    >
                      {s.aktivna ? "Deaktiviraj" : "Aktiviraj"}
                    </button>
                    <button
                      onClick={() => setExpandedId(expandedId === s.id ? null : s.id)}
                      className="text-neutral-600 hover:underline"
                    >
                      Varijacije
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Obrisati uslugu "${s.naziv}"?`)) deleteService.mutate(s.id);
                      }}
                      className="text-red-600 hover:underline"
                    >
                      Obriši
                    </button>
                  </div>
                </div>
                {expandedId === s.id && <ServiceVariations serviceId={s.id} />}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
