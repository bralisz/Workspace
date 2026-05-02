export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      info_cards: {
        Row: {
          created_at: string
          description: string
          icon: string
          id: string
          position: number
          title: string
        }
        Insert: {
          created_at?: string
          description?: string
          icon?: string
          id?: string
          position?: number
          title?: string
        }
        Update: {
          created_at?: string
          description?: string
          icon?: string
          id?: string
          position?: number
          title?: string
        }
        Relationships: []
      }
      journey: {
        Row: {
          avatar_url: string | null
          created_at: string
          description: string
          id: string
          image_url: string | null
          link_label: string | null
          link_url: string | null
          period: string
          position: number
          title: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          link_label?: string | null
          link_url?: string | null
          period?: string
          position?: number
          title: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          link_label?: string | null
          link_url?: string | null
          period?: string
          position?: number
          title?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          banner_url: string
          created_at: string
          description: string
          id: string
          position: number
          title: string
        }
        Insert: {
          banner_url?: string
          created_at?: string
          description?: string
          id?: string
          position?: number
          title: string
        }
        Update: {
          banner_url?: string
          created_at?: string
          description?: string
          id?: string
          position?: number
          title?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          avatar_url: string | null
          bio: string
          hero_button_link: string
          hero_button_text: string
          hero_subtitle: string
          id: string
          journey_cta_action: string
          journey_cta_button: string
          journey_cta_link: string
          journey_cta_text: string
          journey_cta_title: string
          journey_intro: string
          name: string
          particles_enabled: boolean
          particles_intensity: number
          products_cta_link: string
          products_intro: string
          role: string
          sites_intro: string
          social_discord: string
          social_email: string
          social_github: string
          social_instagram: string
          social_linkedin: string
          social_tiktok: string
          social_twitter: string
          social_website: string
          social_whatsapp: string
          social_youtube: string
          tab_inicio_label: string
          tab_inicio_order: number
          tab_inicio_visible: boolean
          tab_produtos_label: string
          tab_produtos_order: number
          tab_produtos_visible: boolean
          tab_sites_label: string
          tab_sites_order: number
          tab_sites_visible: boolean
          tab_trajetoria_label: string
          tab_trajetoria_order: number
          tab_trajetoria_visible: boolean
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          bio?: string
          hero_button_link?: string
          hero_button_text?: string
          hero_subtitle?: string
          id?: string
          journey_cta_action?: string
          journey_cta_button?: string
          journey_cta_link?: string
          journey_cta_text?: string
          journey_cta_title?: string
          journey_intro?: string
          name?: string
          particles_enabled?: boolean
          particles_intensity?: number
          products_cta_link?: string
          products_intro?: string
          role?: string
          sites_intro?: string
          social_discord?: string
          social_email?: string
          social_github?: string
          social_instagram?: string
          social_linkedin?: string
          social_tiktok?: string
          social_twitter?: string
          social_website?: string
          social_whatsapp?: string
          social_youtube?: string
          tab_inicio_label?: string
          tab_inicio_order?: number
          tab_inicio_visible?: boolean
          tab_produtos_label?: string
          tab_produtos_order?: number
          tab_produtos_visible?: boolean
          tab_sites_label?: string
          tab_sites_order?: number
          tab_sites_visible?: boolean
          tab_trajetoria_label?: string
          tab_trajetoria_order?: number
          tab_trajetoria_visible?: boolean
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          bio?: string
          hero_button_link?: string
          hero_button_text?: string
          hero_subtitle?: string
          id?: string
          journey_cta_action?: string
          journey_cta_button?: string
          journey_cta_link?: string
          journey_cta_text?: string
          journey_cta_title?: string
          journey_intro?: string
          name?: string
          particles_enabled?: boolean
          particles_intensity?: number
          products_cta_link?: string
          products_intro?: string
          role?: string
          sites_intro?: string
          social_discord?: string
          social_email?: string
          social_github?: string
          social_instagram?: string
          social_linkedin?: string
          social_tiktok?: string
          social_twitter?: string
          social_website?: string
          social_whatsapp?: string
          social_youtube?: string
          tab_inicio_label?: string
          tab_inicio_order?: number
          tab_inicio_visible?: boolean
          tab_produtos_label?: string
          tab_produtos_order?: number
          tab_produtos_visible?: boolean
          tab_sites_label?: string
          tab_sites_order?: number
          tab_sites_visible?: boolean
          tab_trajetoria_label?: string
          tab_trajetoria_order?: number
          tab_trajetoria_visible?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      sites: {
        Row: {
          banner_url: string
          created_at: string
          description: string
          id: string
          position: number
          title: string
          url: string
        }
        Insert: {
          banner_url?: string
          created_at?: string
          description?: string
          id?: string
          position?: number
          title?: string
          url?: string
        }
        Update: {
          banner_url?: string
          created_at?: string
          description?: string
          id?: string
          position?: number
          title?: string
          url?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin"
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
  public: {
    Enums: {
      app_role: ["admin"],
    },
  },
} as const
