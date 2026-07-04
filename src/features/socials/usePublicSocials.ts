import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface PublicSocial {
  id: string;
  platform: string;
  username: string | null;
  bio: string | null;
  banner_url: string | null;
  icon_url: string | null;
  button_label: string | null;
  external_url: string;
  color: string;
  display_order: number;
}

export function usePublicSocials() {
  return useQuery({
    queryKey: ["public", "socials"],
    queryFn: async (): Promise<PublicSocial[]> => {
      const { data, error } = await supabase
        .from("social_profiles")
        .select("id,platform,username,bio,banner_url,icon_url,button_label,external_url,color,display_order")
        .eq("is_active", true)
        .order("display_order", { ascending: true });
      if (error) throw error;
      return (data ?? []) as PublicSocial[];
    },
    staleTime: 60_000,
  });
}
