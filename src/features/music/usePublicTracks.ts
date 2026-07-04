import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface MusicTrack {
  id: string;
  title: string;
  artist: string | null;
  cover_url: string | null;
  track_url: string;
  external_link: string | null;
  display_order: number;
  is_active: boolean;
}

export function usePublicTracks() {
  return useQuery({
    queryKey: ["public", "music_tracks"],
    queryFn: async (): Promise<MusicTrack[]> => {
      const { data, error } = await supabase
        .from("music_tracks")
        .select("id,title,artist,cover_url,track_url,external_link,display_order,is_active")
        .eq("is_active", true)
        .order("display_order", { ascending: true });
      if (error) throw error;
      return (data ?? []) as MusicTrack[];
    },
    staleTime: 60_000,
  });
}
