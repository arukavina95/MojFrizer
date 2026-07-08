import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../supabase";
import type { Database } from "../database.types";

export type Service = Database["public"]["Tables"]["services"]["Row"];
export type ServiceInsert = Database["public"]["Tables"]["services"]["Insert"];
export type ServiceUpdate = Database["public"]["Tables"]["services"]["Update"];
export type ServiceVariation = Database["public"]["Tables"]["service_variations"]["Row"];
export type ServiceVariationInsert = Database["public"]["Tables"]["service_variations"]["Insert"];

export function useServices() {
  return useQuery({
    queryKey: ["services"],
    queryFn: async () => {
      const { data, error } = await supabase.from("services").select("*").order("kategorija").order("naziv");
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (service: ServiceInsert) => {
      const { data, error } = await supabase.from("services").insert(service).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["services"] }),
  });
}

export function useUpdateService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: ServiceUpdate }) => {
      const { data, error } = await supabase.from("services").update(updates).eq("id", id).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["services"] }),
  });
}

export function useDeleteService() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("services").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["services"] }),
  });
}

export function useServiceVariations(serviceId: string) {
  return useQuery({
    queryKey: ["service_variations", serviceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("service_variations")
        .select("*")
        .eq("service_id", serviceId)
        .order("naziv");
      if (error) throw error;
      return data;
    },
  });
}

export function useCreateVariation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (variation: ServiceVariationInsert) => {
      const { data, error } = await supabase.from("service_variations").insert(variation).select().single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => queryClient.invalidateQueries({ queryKey: ["service_variations", data.service_id] }),
  });
}

export function useDeleteVariation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, serviceId }: { id: string; serviceId: string }) => {
      const { error } = await supabase.from("service_variations").delete().eq("id", id);
      if (error) throw error;
      return serviceId;
    },
    onSuccess: (serviceId) => queryClient.invalidateQueries({ queryKey: ["service_variations", serviceId] }),
  });
}
