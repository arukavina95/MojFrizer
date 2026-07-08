import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../supabase";
import type { Database } from "../database.types";

export type Staff = Database["public"]["Tables"]["staff"]["Row"];
export type StaffInsert = Database["public"]["Tables"]["staff"]["Insert"];
export type StaffUpdate = Database["public"]["Tables"]["staff"]["Update"];
export type DanUTjednu = Database["public"]["Enums"]["dan_u_tjednu"];
export type WorkHour = Database["public"]["Tables"]["staff_work_hours"]["Row"];
export type StaffBreak = Database["public"]["Tables"]["staff_breaks"]["Row"];
export type StaffVacation = Database["public"]["Tables"]["staff_vacations"]["Row"];

export const DANI: DanUTjednu[] = ["pon", "uto", "sri", "cet", "pet", "sub", "ned"];
export const DAN_LABELS: Record<DanUTjednu, string> = {
  pon: "Ponedjeljak",
  uto: "Utorak",
  sri: "Srijeda",
  cet: "Četvrtak",
  pet: "Petak",
  sub: "Subota",
  ned: "Nedjelja",
};

export function useStaff() {
  return useQuery({
    queryKey: ["staff"],
    queryFn: async () => {
      const { data, error } = await supabase.from("staff").select("*").order("ime");
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (staff: StaffInsert) => {
      const { data, error } = await supabase.from("staff").insert(staff).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["staff"] }),
  });
}

export function useUpdateStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: StaffUpdate }) => {
      const { data, error } = await supabase.from("staff").update(updates).eq("id", id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["staff"] }),
  });
}

export function useDeleteStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("staff").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["staff"] }),
  });
}

export function useStaffServiceIds(staffId: string) {
  return useQuery({
    queryKey: ["staff_services", staffId],
    queryFn: async () => {
      const { data, error } = await supabase.from("staff_services").select("service_id").eq("staff_id", staffId);
      if (error) throw error;
      return data.map((r) => r.service_id);
    },
  });
}

export function useToggleStaffService(staffId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ serviceId, assigned }: { serviceId: string; assigned: boolean }) => {
      if (assigned) {
        const { error } = await supabase.from("staff_services").delete().eq("staff_id", staffId).eq("service_id", serviceId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("staff_services").insert({ staff_id: staffId, service_id: serviceId });
        if (error) throw error;
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["staff_services", staffId] }),
  });
}

export function useWorkHours(staffId: string) {
  return useQuery({
    queryKey: ["staff_work_hours", staffId],
    queryFn: async () => {
      const { data, error } = await supabase.from("staff_work_hours").select("*").eq("staff_id", staffId);
      if (error) throw error;
      return data;
    },
  });
}

export function useSetWorkHour(staffId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ dan, od, doVrijeme }: { dan: DanUTjednu; od: string; doVrijeme: string }) => {
      const { error } = await supabase
        .from("staff_work_hours")
        .upsert({ staff_id: staffId, dan, od, do_vrijeme: doVrijeme }, { onConflict: "staff_id,dan" });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["staff_work_hours", staffId] }),
  });
}

export function useDeleteWorkHour(staffId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (dan: DanUTjednu) => {
      const { error } = await supabase.from("staff_work_hours").delete().eq("staff_id", staffId).eq("dan", dan);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["staff_work_hours", staffId] }),
  });
}

export function useStaffBreaks(staffId: string) {
  return useQuery({
    queryKey: ["staff_breaks", staffId],
    queryFn: async () => {
      const { data, error } = await supabase.from("staff_breaks").select("*").eq("staff_id", staffId);
      if (error) throw error;
      return data;
    },
  });
}

export function useAddBreak(staffId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ dan, od, doVrijeme }: { dan: DanUTjednu; od: string; doVrijeme: string }) => {
      const { error } = await supabase.from("staff_breaks").insert({ staff_id: staffId, dan, od, do_vrijeme: doVrijeme });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["staff_breaks", staffId] }),
  });
}

export function useDeleteBreak(staffId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("staff_breaks").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["staff_breaks", staffId] }),
  });
}

export function useStaffVacations(staffId: string) {
  return useQuery({
    queryKey: ["staff_vacations", staffId],
    queryFn: async () => {
      const { data, error } = await supabase.from("staff_vacations").select("*").eq("staff_id", staffId).order("od_datuma");
      if (error) throw error;
      return data;
    },
  });
}

export function useAddVacation(staffId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ odDatuma, doDatuma }: { odDatuma: string; doDatuma: string }) => {
      const { error } = await supabase
        .from("staff_vacations")
        .insert({ staff_id: staffId, od_datuma: odDatuma, do_datuma: doDatuma });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["staff_vacations", staffId] }),
  });
}

export function useDeleteVacation(staffId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("staff_vacations").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["staff_vacations", staffId] }),
  });
}
