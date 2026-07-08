import { useState } from "react";
import { useServices } from "../lib/queries/services";
import {
  DANI,
  DAN_LABELS,
  useAddBreak,
  useAddVacation,
  useDeleteBreak,
  useDeleteVacation,
  useDeleteWorkHour,
  useSetWorkHour,
  useStaffBreaks,
  useStaffServiceIds,
  useStaffVacations,
  useToggleStaffService,
  useWorkHours,
  type DanUTjednu,
} from "../lib/queries/staff";

export function StaffDetail({ staffId }: { staffId: string }) {
  return (
    <div className="mt-2 flex flex-col gap-4 border-t border-warm-200 pt-3 pl-4 dark:border-warm-800">
      <ServiceAssignment staffId={staffId} />
      <WorkHoursEditor staffId={staffId} />
      <BreaksEditor staffId={staffId} />
      <VacationsEditor staffId={staffId} />
    </div>
  );
}

function ServiceAssignment({ staffId }: { staffId: string }) {
  const { data: services } = useServices();
  const { data: assignedIds } = useStaffServiceIds(staffId);
  const toggle = useToggleStaffService(staffId);

  return (
    <div>
      <p className="mb-1 text-xs font-bold text-warm-600 dark:text-warm-400">Usluge koje radi</p>
      <div className="flex flex-wrap gap-3">
        {services?.map((s) => {
          const assigned = assignedIds?.includes(s.id) ?? false;
          return (
            <label key={s.id} className="flex items-center gap-1 text-sm">
              <input
                type="checkbox"
                checked={assigned}
                onChange={() => toggle.mutate({ serviceId: s.id, assigned })}
              />
              {s.naziv}
            </label>
          );
        })}
      </div>
    </div>
  );
}

function WorkHoursEditor({ staffId }: { staffId: string }) {
  const { data: hours } = useWorkHours(staffId);
  const setHour = useSetWorkHour(staffId);
  const deleteHour = useDeleteWorkHour(staffId);

  const byDan = Object.fromEntries((hours ?? []).map((h) => [h.dan, h]));

  return (
    <div>
      <p className="mb-1 text-xs font-bold text-warm-600 dark:text-warm-400">Radno vrijeme</p>
      <div className="flex flex-col gap-1">
        {DANI.map((dan) => {
          const entry = byDan[dan];
          return (
            <DanRow
              key={dan}
              dan={dan}
              od={entry?.od}
              doVrijeme={entry?.do_vrijeme}
              onSave={(od, doVrijeme) => setHour.mutate({ dan, od, doVrijeme })}
              onRemove={entry ? () => deleteHour.mutate(dan) : undefined}
            />
          );
        })}
      </div>
    </div>
  );
}

function DanRow({
  dan,
  od,
  doVrijeme,
  onSave,
  onRemove,
}: {
  dan: DanUTjednu;
  od?: string;
  doVrijeme?: string;
  onSave: (od: string, doVrijeme: string) => void;
  onRemove?: () => void;
}) {
  const [odVal, setOdVal] = useState(od?.slice(0, 5) ?? "09:00");
  const [doVal, setDoVal] = useState(doVrijeme?.slice(0, 5) ?? "17:00");

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-24">{DAN_LABELS[dan]}</span>
      <input type="time" className="rounded-lg border border-warm-200 px-1 py-0.5 text-sm dark:border-warm-800 dark:bg-warm-900" value={odVal} onChange={(e) => setOdVal(e.target.value)} />
      <span>—</span>
      <input type="time" className="rounded-lg border border-warm-200 px-1 py-0.5 text-sm dark:border-warm-800 dark:bg-warm-900" value={doVal} onChange={(e) => setDoVal(e.target.value)} />
      <button onClick={() => onSave(odVal, doVal)} className="text-warm-600 hover:text-primary-600 hover:underline">
        Spremi
      </button>
      {onRemove && (
        <button onClick={onRemove} className="text-danger hover:underline">
          Ne radi
        </button>
      )}
    </div>
  );
}

function BreaksEditor({ staffId }: { staffId: string }) {
  const { data: breaks } = useStaffBreaks(staffId);
  const addBreak = useAddBreak(staffId);
  const deleteBreak = useDeleteBreak(staffId);

  const [dan, setDan] = useState<DanUTjednu>("pon");
  const [od, setOd] = useState("12:00");
  const [doVrijeme, setDoVrijeme] = useState("13:00");

  return (
    <div>
      <p className="mb-1 text-xs font-bold text-warm-600 dark:text-warm-400">Pauze</p>
      <ul className="mb-2 flex flex-col gap-1 text-sm">
        {breaks?.map((b) => (
          <li key={b.id} className="flex items-center justify-between">
            <span>
              {DAN_LABELS[b.dan]}: {b.od.slice(0, 5)}–{b.do_vrijeme.slice(0, 5)}
            </span>
            <button onClick={() => deleteBreak.mutate(b.id)} className="text-xs text-danger hover:underline">
              Obriši
            </button>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-2 text-sm">
        <select className="rounded-lg border border-warm-200 px-1 py-0.5 dark:border-warm-800 dark:bg-warm-900" value={dan} onChange={(e) => setDan(e.target.value as DanUTjednu)}>
          {DANI.map((d) => (
            <option key={d} value={d}>
              {DAN_LABELS[d]}
            </option>
          ))}
        </select>
        <input type="time" className="rounded-lg border border-warm-200 px-1 py-0.5 dark:border-warm-800 dark:bg-warm-900" value={od} onChange={(e) => setOd(e.target.value)} />
        <input type="time" className="rounded-lg border border-warm-200 px-1 py-0.5 dark:border-warm-800 dark:bg-warm-900" value={doVrijeme} onChange={(e) => setDoVrijeme(e.target.value)} />
        <button onClick={() => addBreak.mutate({ dan, od, doVrijeme })} className="rounded-lg bg-primary-500 px-3 py-1 text-white hover:bg-primary-600">
          Dodaj
        </button>
      </div>
    </div>
  );
}

function VacationsEditor({ staffId }: { staffId: string }) {
  const { data: vacations } = useStaffVacations(staffId);
  const addVacation = useAddVacation(staffId);
  const deleteVacation = useDeleteVacation(staffId);

  const [odDatuma, setOdDatuma] = useState("");
  const [doDatuma, setDoDatuma] = useState("");

  return (
    <div>
      <p className="mb-1 text-xs font-bold text-warm-600 dark:text-warm-400">Godišnji odmori</p>
      <ul className="mb-2 flex flex-col gap-1 text-sm">
        {vacations?.map((v) => (
          <li key={v.id} className="flex items-center justify-between">
            <span>
              {v.od_datuma} – {v.do_datuma}
            </span>
            <button onClick={() => deleteVacation.mutate(v.id)} className="text-xs text-danger hover:underline">
              Obriši
            </button>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-2 text-sm">
        <input type="date" className="rounded-lg border border-warm-200 px-1 py-0.5 dark:border-warm-800 dark:bg-warm-900" value={odDatuma} onChange={(e) => setOdDatuma(e.target.value)} />
        <input type="date" className="rounded-lg border border-warm-200 px-1 py-0.5 dark:border-warm-800 dark:bg-warm-900" value={doDatuma} onChange={(e) => setDoDatuma(e.target.value)} />
        <button
          onClick={() => {
            if (odDatuma && doDatuma) addVacation.mutate({ odDatuma, doDatuma });
          }}
          className="rounded-lg bg-primary-500 px-3 py-1 text-white hover:bg-primary-600"
        >
          Dodaj
        </button>
      </div>
    </div>
  );
}
