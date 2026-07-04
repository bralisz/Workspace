import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Category, Project } from "@/features/admin/types";

export function usePublicProjects() {
  return useQuery({
    queryKey: ["public", "projects"],
    queryFn: async () => {
      const [projectsRes, categoriesRes] = await Promise.all([
        supabase.from("projects").select("*").order("display_order", { ascending: true }),
        supabase.from("categories").select("*").eq("is_active", true).order("display_order", { ascending: true }),
      ]);
      if (projectsRes.error) throw projectsRes.error;
      if (categoriesRes.error) throw categoriesRes.error;
      return {
        projects: (projectsRes.data ?? []) as unknown as Project[],
        categories: (categoriesRes.data ?? []) as Category[],
      };
    },
  });
}
