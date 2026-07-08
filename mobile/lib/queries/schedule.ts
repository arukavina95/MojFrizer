import { supabase } from "@/lib/supabase";
import { izracunajSlobodneSlotove } from "@/lib/availability";
import type { Database } from "@/lib/database.types";

type DanUTjednu = Database["public"]["Enums"]["dan_u_tjednu"];

const DANI: DanUTjednu[] = ["ned", "pon", "uto", "sri", "cet", "pet", "sub"];

export function danUTjednu(datumISO: string): DanUTjednu {
  const [godina, mjesec, dan] = datumISO.split("-").map(Number);
  const jsDan = new Date(godina, mjesec - 1, dan).getDay();
  return DANI[jsDan];
}

export async function dohvatiSlobodneSlotove(
  staffId: string,
  datumISO: string,
  trajanjeMin: number
): Promise<string[]> {
  const dan = danUTjednu(datumISO);

  const [radnoVrijemeRes, pauzeRes, odmoriRes, rezervacijeRes] = await Promise.all([
    supabase.from("staff_work_hours").select("od,do_vrijeme").eq("staff_id", staffId).eq("dan", dan).maybeSingle(),
    supabase.from("staff_breaks").select("od,do_vrijeme").eq("staff_id", staffId).eq("dan", dan),
    supabase
      .from("staff_vacations")
      .select("id")
      .eq("staff_id", staffId)
      .lte("od_datuma", datumISO)
      .gte("do_datuma", datumISO),
    supabase
      .from("bookings")
      .select("vrijeme_od,vrijeme_do")
      .eq("staff_id", staffId)
      .eq("datum", datumISO)
      .neq("status", "cancelled"),
  ]);

  if ((odmoriRes.data?.length ?? 0) > 0) return [];

  const radnoVrijeme = radnoVrijemeRes.data
    ? { od: radnoVrijemeRes.data.od.slice(0, 5), do: radnoVrijemeRes.data.do_vrijeme.slice(0, 5) }
    : null;
  const pauze = (pauzeRes.data ?? []).map((b) => ({ od: b.od.slice(0, 5), do: b.do_vrijeme.slice(0, 5) }));
  const rezervacije = (rezervacijeRes.data ?? []).map((b) => ({
    od: b.vrijeme_od.slice(0, 5),
    do: b.vrijeme_do.slice(0, 5),
  }));

  return izracunajSlobodneSlotove({ radnoVrijeme, pauze, rezervacije, trajanjeMin });
}
