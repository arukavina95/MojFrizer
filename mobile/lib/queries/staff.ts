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
