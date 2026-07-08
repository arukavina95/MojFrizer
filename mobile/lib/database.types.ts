export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      booking_items: {
        Row: {
          booking_id: string
          cijena: number
          id: string
          service_id: string
          trajanje_min: number
          varijacija: string | null
        }
        Insert: {
          booking_id: string
          cijena: number
          id?: string
          service_id: string
          trajanje_min: number
          varijacija?: string | null
        }
        Update: {
          booking_id?: string
          cijena?: number
          id?: string
          service_id?: string
          trajanje_min?: number
          varijacija?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "booking_items_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "booking_items_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          created_at: string
          datum: string
          id: string
          klijent_ime: string | null
          klijent_telefon: string | null
          napomena_klijenta: string | null
          podsjetnik_24h_poslan: boolean
          podsjetnik_2h_poslan: boolean
          staff_id: string
          status: Database["public"]["Enums"]["booking_status"]
          ukupna_cijena: number
          ukupno_trajanje_min: number
          updated_at: string
          user_id: string | null
          vrijeme_do: string
          vrijeme_od: string
        }
        Insert: {
          created_at?: string
          datum: string
          id?: string
          klijent_ime?: string | null
          klijent_telefon?: string | null
          napomena_klijenta?: string | null
          podsjetnik_24h_poslan?: boolean
          podsjetnik_2h_poslan?: boolean
          staff_id: string
          status?: Database["public"]["Enums"]["booking_status"]
          ukupna_cijena: number
          ukupno_trajanje_min: number
          updated_at?: string
          user_id?: string | null
          vrijeme_do: string
          vrijeme_od: string
        }
        Update: {
          created_at?: string
          datum?: string
          id?: string
          klijent_ime?: string | null
          klijent_telefon?: string | null
          napomena_klijenta?: string | null
          podsjetnik_24h_poslan?: boolean
          podsjetnik_2h_poslan?: boolean
          staff_id?: string
          status?: Database["public"]["Enums"]["booking_status"]
          ukupna_cijena?: number
          ukupno_trajanje_min?: number
          updated_at?: string
          user_id?: string | null
          vrijeme_do?: string
          vrijeme_od?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string
          id: string
          ime: string
          prezime: string
          push_token: string | null
          role: Database["public"]["Enums"]["user_role"]
          telefon: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id: string
          ime: string
          prezime: string
          push_token?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          telefon?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          ime?: string
          prezime?: string
          push_token?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          telefon?: string | null
        }
        Relationships: []
      }
      promotions: {
        Row: {
          created_at: string
          id: string
          naslov: string
          opis: string | null
          slika_url: string | null
          vrijedi_do: string | null
          vrijedi_od: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          naslov: string
          opis?: string | null
          slika_url?: string | null
          vrijedi_do?: string | null
          vrijedi_od?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          naslov?: string
          opis?: string | null
          slika_url?: string | null
          vrijedi_do?: string | null
          vrijedi_od?: string | null
        }
        Relationships: []
      }
      salon_settings: {
        Row: {
          adresa: string | null
          id: string
          max_dana_unaprijed: number
          minimalna_najava_sati: number
          naziv: string
          pravila_otkazivanja_sati: number
          radno_vrijeme_salona: Json
          telefon: string | null
        }
        Insert: {
          adresa?: string | null
          id?: string
          max_dana_unaprijed?: number
          minimalna_najava_sati?: number
          naziv: string
          pravila_otkazivanja_sati?: number
          radno_vrijeme_salona?: Json
          telefon?: string | null
        }
        Update: {
          adresa?: string | null
          id?: string
          max_dana_unaprijed?: number
          minimalna_najava_sati?: number
          naziv?: string
          pravila_otkazivanja_sati?: number
          radno_vrijeme_salona?: Json
          telefon?: string | null
        }
        Relationships: []
      }
      scores: {
        Row: {
          created_at: string
          id: string
          ime: string
          mjesec: string
          rezultat: number
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          ime: string
          mjesec: string
          rezultat: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          ime?: string
          mjesec?: string
          rezultat?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scores_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      service_variations: {
        Row: {
          cijena: number
          id: string
          naziv: string
          service_id: string
          trajanje_min: number
        }
        Insert: {
          cijena: number
          id?: string
          naziv: string
          service_id: string
          trajanje_min: number
        }
        Update: {
          cijena?: number
          id?: string
          naziv?: string
          service_id?: string
          trajanje_min?: number
        }
        Relationships: [
          {
            foreignKeyName: "service_variations_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          aktivna: boolean
          cijena: number
          created_at: string
          id: string
          kategorija: string
          naziv: string
          opis: string | null
          trajanje_min: number
          zahtijeva_konzultaciju: boolean
        }
        Insert: {
          aktivna?: boolean
          cijena: number
          created_at?: string
          id?: string
          kategorija: string
          naziv: string
          opis?: string | null
          trajanje_min: number
          zahtijeva_konzultaciju?: boolean
        }
        Update: {
          aktivna?: boolean
          cijena?: number
          created_at?: string
          id?: string
          kategorija?: string
          naziv?: string
          opis?: string | null
          trajanje_min?: number
          zahtijeva_konzultaciju?: boolean
        }
        Relationships: []
      }
      staff: {
        Row: {
          aktivan: boolean
          bio: string | null
          created_at: string
          foto_url: string | null
          id: string
          ime: string
          profile_id: string | null
        }
        Insert: {
          aktivan?: boolean
          bio?: string | null
          created_at?: string
          foto_url?: string | null
          id?: string
          ime: string
          profile_id?: string | null
        }
        Update: {
          aktivan?: boolean
          bio?: string | null
          created_at?: string
          foto_url?: string | null
          id?: string
          ime?: string
          profile_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_breaks: {
        Row: {
          dan: Database["public"]["Enums"]["dan_u_tjednu"]
          do_vrijeme: string
          id: string
          od: string
          staff_id: string
        }
        Insert: {
          dan: Database["public"]["Enums"]["dan_u_tjednu"]
          do_vrijeme: string
          id?: string
          od: string
          staff_id: string
        }
        Update: {
          dan?: Database["public"]["Enums"]["dan_u_tjednu"]
          do_vrijeme?: string
          id?: string
          od?: string
          staff_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_breaks_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_services: {
        Row: {
          service_id: string
          staff_id: string
        }
        Insert: {
          service_id: string
          staff_id: string
        }
        Update: {
          service_id?: string
          staff_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_services_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "staff_services_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_vacations: {
        Row: {
          do_datuma: string
          id: string
          od_datuma: string
          staff_id: string
        }
        Insert: {
          do_datuma: string
          id?: string
          od_datuma: string
          staff_id: string
        }
        Update: {
          do_datuma?: string
          id?: string
          od_datuma?: string
          staff_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_vacations_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_work_hours: {
        Row: {
          dan: Database["public"]["Enums"]["dan_u_tjednu"]
          do_vrijeme: string
          id: string
          od: string
          staff_id: string
        }
        Insert: {
          dan: Database["public"]["Enums"]["dan_u_tjednu"]
          do_vrijeme: string
          id?: string
          od: string
          staff_id: string
        }
        Update: {
          dan?: Database["public"]["Enums"]["dan_u_tjednu"]
          do_vrijeme?: string
          id?: string
          od?: string
          staff_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "staff_work_hours_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_create_booking: {
        Args: {
          p_datum: string
          p_klijent_ime?: string
          p_klijent_telefon?: string
          p_napomena?: string
          p_staff_id: string
          p_status?: Database["public"]["Enums"]["booking_status"]
          p_stavke: Json
          p_user_id?: string
          p_vrijeme_od: string
        }
        Returns: {
          created_at: string
          datum: string
          id: string
          klijent_ime: string | null
          klijent_telefon: string | null
          napomena_klijenta: string | null
          podsjetnik_24h_poslan: boolean
          podsjetnik_2h_poslan: boolean
          staff_id: string
          status: Database["public"]["Enums"]["booking_status"]
          ukupna_cijena: number
          ukupno_trajanje_min: number
          updated_at: string
          user_id: string | null
          vrijeme_do: string
          vrijeme_od: string
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      cancel_booking: {
        Args: { p_booking_id: string }
        Returns: {
          created_at: string
          datum: string
          id: string
          klijent_ime: string | null
          klijent_telefon: string | null
          napomena_klijenta: string | null
          podsjetnik_24h_poslan: boolean
          podsjetnik_2h_poslan: boolean
          staff_id: string
          status: Database["public"]["Enums"]["booking_status"]
          ukupna_cijena: number
          ukupno_trajanje_min: number
          updated_at: string
          user_id: string | null
          vrijeme_do: string
          vrijeme_od: string
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_booking: {
        Args: {
          p_datum: string
          p_napomena?: string
          p_staff_id: string
          p_stavke: Json
          p_vrijeme_od: string
        }
        Returns: {
          created_at: string
          datum: string
          id: string
          klijent_ime: string | null
          klijent_telefon: string | null
          napomena_klijenta: string | null
          podsjetnik_24h_poslan: boolean
          podsjetnik_2h_poslan: boolean
          staff_id: string
          status: Database["public"]["Enums"]["booking_status"]
          ukupna_cijena: number
          ukupno_trajanje_min: number
          updated_at: string
          user_id: string | null
          vrijeme_do: string
          vrijeme_od: string
        }
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      current_staff_id: { Args: never; Returns: string }
      is_admin: { Args: never; Returns: boolean }
      posalji_podsjetnike: { Args: never; Returns: undefined }
      posalji_push_notifikaciju: {
        Args: {
          p_data?: Json
          p_naslov: string
          p_push_token: string
          p_tijelo: string
        }
        Returns: undefined
      }
    }
    Enums: {
      booking_status:
        | "pending"
        | "confirmed"
        | "cancelled"
        | "completed"
        | "no_show"
      dan_u_tjednu: "pon" | "uto" | "sri" | "cet" | "pet" | "sub" | "ned"
      user_role: "client" | "staff" | "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      booking_status: [
        "pending",
        "confirmed",
        "cancelled",
        "completed",
        "no_show",
      ],
      dan_u_tjednu: ["pon", "uto", "sri", "cet", "pet", "sub", "ned"],
      user_role: ["client", "staff", "admin"],
    },
  },
} as const

