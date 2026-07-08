import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";

export type Service = Database["public"]["Tables"]["services"]["Row"];
export type ServiceVariation = Database["public"]["Tables"]["service_variations"]["Row"];

export function useServices() {
  return useQuery({
    queryKey: ["services", "aktivne"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("services")
        .select("*")
        .eq("aktivna", true)
        .order("kategorija")
        .order("naziv");
      if (error) throw error;
      return data;
    },
  });
}

export function useService(id: string | undefined) {
  return useQuery({
    queryKey: ["service", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("services").select("*").eq("id", id!).single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

export function useServiceVariations(serviceId: string | undefined) {
  return useQuery({
    queryKey: ["service_variations", serviceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_variations")
        .select("*")
        .eq("service_id", serviceId!)
        .order("naziv");
      if (error) throw error;
      return data;
    },
    enabled: !!serviceId,
  });
}
