import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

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
