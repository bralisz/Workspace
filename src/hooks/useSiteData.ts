import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useSiteSettings = () =>
  useQuery({
    queryKey: ["site_settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_settings").select("*").limit(1).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

export const useProducts = () =>
  useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").order("position");
      if (error) throw error;
      return data ?? [];
    },
  });

export const useJourney = () =>
  useQuery({
    queryKey: ["journey"],
    queryFn: async () => {
      const { data, error } = await supabase.from("journey").select("*").order("position");
      if (error) throw error;
      return data ?? [];
    },
  });
