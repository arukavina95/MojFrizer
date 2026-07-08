import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export function useAktivnePromocije() {
  const danas = new Date().toISOString().slice(0, 10);
  return useQuery({
    queryKey: ["promocije", "aktivne", danas],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("promotions")
        .select("*")
        .or(`vrijedi_do.is.null,vrijedi_do.gte.${danas}`)
        .order("vrijedi_od", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}
