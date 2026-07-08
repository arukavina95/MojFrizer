import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../supabase";
import type { Database } from "../database.types";

type BookingRow = Database["public"]["Tables"]["bookings"]["Row"];
type BookingItemRow = Database["public"]["Tables"]["booking_items"]["Row"];
export type BookingStatus = Database["public"]["Enums"]["booking_status"];

export type AdminBooking = BookingRow & {
  staff: { ime: string } | null;
  profiles: { ime: string; prezime: string; telefon: string | null } | null;
  booking_items: (BookingItemRow & { services: { naziv: string } | null })[];
};

const SELECT_S = "*, staff:staff_id(ime), profiles:user_id(ime, prezime, telefon), booking_items(*, services(naziv))";

export function imeKlijenta(b: AdminBooking): string {
  if (b.profiles) return `${b.profiles.ime} ${b.profiles.prezime}`;
  return b.klijent_ime ?? "Gost";
}

export function useBookingsForDate(datum: string) {
  return useQuery({
    queryKey: ["admin-bookings", "datum", datum],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("bookings")
        .select(SELECT_S)
        .eq("datum", datum)
        .order("vrijeme_od");
      if (error) throw error;
      return data as unknown as AdminBooking[];
    },
  });
}

export function useBookingsFiltered(filters: { status?: BookingStatus; datumOd?: string; datumDo?: string }) {
  return useQuery({
    queryKey: ["admin-bookings", "filtrirano", filters],
    queryFn: async () => {
      let query = supabase.from("bookings").select(SELECT_S).order("datum", { ascending: false }).order("vrijeme_od", {
        ascending: false,
      });
      if (filters.status) query = query.eq("status", filters.status);
      if (filters.datumOd) query = query.gte("datum", filters.datumOd);
      if (filters.datumDo) query = query.lte("datum", filters.datumDo);
      const { data, error } = await query;
      if (error) throw error;
      return data as unknown as AdminBooking[];
    },
  });
}

export function useUpdateBookingStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: BookingStatus }) => {
      if (status === "cancelled") {
        const { error } = await supabase.rpc("cancel_booking", { p_booking_id: id });
        if (error) throw error;
        return;
      }
      const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-bookings"] }),
  });
}

export function useCreateAdminBooking() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      staffId: string;
      datum: string;
      vrijemeOd: string;
      stavke: { service_id: string; varijacija: string | null }[];
      userId?: string;
      klijentIme?: string;
      klijentTelefon?: string;
      napomena?: string;
    }) => {
      const { error } = await supabase.rpc("admin_create_booking", {
        p_staff_id: params.staffId,
        p_datum: params.datum,
        p_vrijeme_od: params.vrijemeOd,
        p_stavke: params.stavke,
        p_user_id: params.userId,
        p_klijent_ime: params.klijentIme,
        p_klijent_telefon: params.klijentTelefon,
        p_napomena: params.napomena,
      });
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin-bookings"] }),
  });
}

export function useClientSearch(upit: string) {
  return useQuery({
    queryKey: ["client-search", upit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, ime, prezime, telefon, email")
        .or(`ime.ilike.%${upit}%,prezime.ilike.%${upit}%,email.ilike.%${upit}%`)
        .eq("role", "client")
        .limit(10);
      if (error) throw error;
      return data;
    },
    enabled: upit.length >= 2,
  });
}
