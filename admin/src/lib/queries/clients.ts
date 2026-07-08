import { useQuery } from "@tanstack/react-query";
import { supabase } from "../supabase";
import type { Database } from "../database.types";

export type Client = Database["public"]["Tables"]["profiles"]["Row"];

type BookingRow = Database["public"]["Tables"]["bookings"]["Row"];
type BookingItemRow = Database["public"]["Tables"]["booking_items"]["Row"];

export type ClientBooking = BookingRow & {
  staff: { ime: string } | null;
  booking_items: (BookingItemRow & { services: { naziv: string } | null })[];
};

export function useClients(pretraga: string) {
  return useQuery({
    queryKey: ["clients", pretraga],
    queryFn: async () => {
      let query = supabase.from("profiles").select("*").eq("role", "client").order("ime");
      if (pretraga.length >= 2) {
        query = query.or(`ime.ilike.%${pretraga}%,prezime.ilike.%${pretraga}%,email.ilike.%${pretraga}%,telefon.ilike.%${pretraga}%`);
      }
      const { data, error } = await query;
      if (error) throw error;
      return data;
    },
  });
}

export function useClientBookings(userId: string | null) {
  return useQuery({
    queryKey: ["client-bookings", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select("*, staff:staff_id(ime), booking_items(*, services(naziv))")
        .eq("user_id", userId!)
        .order("datum", { ascending: false })
        .order("vrijeme_od", { ascending: false });
      if (error) throw error;
      return data as unknown as ClientBooking[];
    },
    enabled: !!userId,
  });
}
