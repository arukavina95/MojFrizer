import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";

export type Staff = Database["public"]["Tables"]["staff"]["Row"];

export function useStaff() {
  return useQuery({
    queryKey: ["staff", "aktivni"],
    queryFn: async () => {
      const { data, error } = await supabase.from("staff").select("*").eq("aktivan", true).order("ime");
      if (error) throw error;
      return data;
    },
  });
}

export function useStaffById(id: string | null) {
  return useQuery({
    queryKey: ["staff", "by-id", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("staff").select("*").eq("id", id!).single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

export function useStaffZaUsluge(serviceIds: string[]) {
  return useQuery({
    queryKey: ["staff", "za-usluge", ...serviceIds.slice().sort()],
    queryFn: async () => {
      const { data: veze, error } = await supabase
        .from("staff_services")
        .select("staff_id, service_id")
        .in("service_id", serviceIds);
      if (error) throw error;

      const poFrizeru = new Map<string, Set<string>>();
      for (const v of veze) {
        if (!poFrizeru.has(v.staff_id)) poFrizeru.set(v.staff_id, new Set());
        poFrizeru.get(v.staff_id)!.add(v.service_id);
      }
      const odgovarajuIds = [...poFrizeru.entries()]
        .filter(([, uslugeFrizera]) => serviceIds.every((id) => uslugeFrizera.has(id)))
        .map(([staffId]) => staffId);

      if (odgovarajuIds.length === 0) return [];

      const { data: staff, error: staffError } = await supabase
        .from("staff")
        .select("*")
        .in("id", odgovarajuIds)
        .eq("aktivan", true)
        .order("ime");
      if (staffError) throw staffError;
      return staff;
    },
    enabled: serviceIds.length > 0,
  });
}
