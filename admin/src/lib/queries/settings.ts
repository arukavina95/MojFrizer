import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../supabase";
import type { Database } from "../database.types";

export type SalonSettings = Database["public"]["Tables"]["salon_settings"]["Row"];
export type SalonSettingsUpdate = Database["public"]["Tables"]["salon_settings"]["Update"];

export function useSalonSettings() {
  return useQuery({
    queryKey: ["salon-settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("salon_settings").select("*").eq("id", "general").single();
      if (error) throw error;
      return data;
    },
  });
}

export function useUpdateSalonSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (updates: SalonSettingsUpdate) => {
      const { error } = await supabase.from("salon_settings").update(updates).eq("id", "general");
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["salon-settings"] }),
  });
}
