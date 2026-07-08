import { useState } from "react";
import { strings } from "../lib/strings";
import { useCreateStaff, useDeleteStaff, useStaff, useUpdateStaff } from "../lib/queries/staff";
import { StaffDetail } from "../components/StaffDetail";

export function Frizeri() {
  const { data: staff, isLoading } = useStaff();
  const createStaff = useCreateStaff();
  const updateStaff = useUpdateStaff();
  const deleteStaff = useDeleteStaff();

  const [ime, setIme] = useState("");
  const [bio, setBio] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!ime) return;
    createStaff.mutate({ ime, bio: bio || null });
    setIme("");
    setBio("");
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-extrabold text-warm-900 dark:text-white">{strings.nav.frizeri}</h1>

      <form onSubmit={handleCreate} className="flex flex-wrap items-end gap-2 rounded-2xl border border-warm-200 bg-white p-4 dark:border-warm-800 dark:bg-warm-900">
        <div className="flex flex-col">
          <label className="text-xs text-warm-600 dark:text-warm-400">Ime i prezime</label>
          <input className="rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900" value={ime} onChange={(e) => setIme(e.target.value)} />
        </div>
        <div className="flex flex-col">
          <label className="text-xs text-warm-600 dark:text-warm-400">Bio</label>
          <input className="w-64 rounded-xl border border-warm-200 px-2 py-1 text-sm dark:border-warm-800 dark:bg-warm-900" value={bio} onChange={(e) => setBio(e.target.value)} />
        </div>
        <button type="submit" className="rounded-xl bg-primary-500 px-4 py-1.5 text-sm font-bold text-white hover:bg-primary-600">
          Dodaj frizera
        </button>
      </form>

      {isLoading && <p className="text-sm text-warm-600">Učitavanje...</p>}

      <ul className="flex flex-col gap-2">
        {staff?.map((s) => (
          <li key={s.id} className="rounded-2xl border border-warm-200 bg-white p-3 dark:border-warm-800 dark:bg-warm-900">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-semibold">{s.ime}</span>{" "}
                {s.bio && <span className="text-sm text-warm-600 dark:text-warm-400">— {s.bio}</span>}
                {!s.aktivan && <span className="text-sm text-warm-600 dark:text-warm-400"> — neaktivan</span>}
              </div>
              <div className="flex gap-2 text-sm">
                <button
                  onClick={() => updateStaff.mutate({ id: s.id, updates: { aktivan: !s.aktivan } })}
                  className="text-warm-600 hover:text-primary-600 hover:underline"
                >
                  {s.aktivan ? "Deaktiviraj" : "Aktiviraj"}
                </button>
                <button onClick={() => setExpandedId(expandedId === s.id ? null : s.id)} className="text-warm-600 hover:text-primary-600 hover:underline">
                  Detalji
                </button>
                <button
                  onClick={() => {
                    if (confirm(`Obrisati frizera "${s.ime}"?`)) deleteStaff.mutate(s.id);
                  }}
                  className="text-danger hover:underline"
                >
                  Obriši
                </button>
              </div>
            </div>
            {expandedId === s.id && <StaffDetail staffId={s.id} />}
          </li>
        ))}
      </ul>
    </div>
  );
}
