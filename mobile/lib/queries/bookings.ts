import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Database } from "@/lib/database.types";

type BookingRow = Database["public"]["Tables"]["bookings"]["Row"];
type BookingItemRow = Database["public"]["Tables"]["booking_items"]["Row"];

export type MojTermin = BookingRow & {
  staff: { ime: string } | null;
  booking_items: (BookingItemRow & { services: { naziv: string } | null })[];
};

export function useMojiTermini(userId: string | undefined) {
  return useQuery({
    queryKey: ["moji-termini", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("*, staff:staff_id(ime), booking_items(*, services(naziv))")
        .order("datum", { ascending: false })
        .order("vrijeme_od", { ascending: false });
      if (error) throw error;
      return data as unknown as MojTermin[];
    },
    enabled: !!userId,
  });
}

export function useSljedeciTermin(userId: string | undefined) {
  return useQuery({
    queryKey: ["sljedeci-termin", userId],
    queryFn: async () => {
      const danas = new Date().toISOString().slice(0, 10);
      const { data, error } = await supabase
        .from("bookings")
        .select("*, staff:staff_id(ime), booking_items(*, services(naziv))")
        .eq("user_id", userId!)
        .in("status", ["pending", "confirmed"])
        .gte("datum", danas)
        .order("datum", { ascending: true })
        .order("vrijeme_od", { ascending: true })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data as unknown as MojTermin | null;
    },
    enabled: !!userId,
  });
}

export function useOtkaziTermin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bookingId: string) => {
      const { error } = await supabase.rpc("cancel_booking", { p_booking_id: bookingId });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["moji-termini"] }),
  });
}
