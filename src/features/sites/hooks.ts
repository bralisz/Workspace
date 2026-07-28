import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getAdminPassword } from "@/features/admin/api";
import type { Site } from "./types";

async function adminCall<T = any>(action: string, payload?: any): Promise<T> {
  const password = getAdminPassword();
  if (!password) throw new Error("no-password");
  const res = await fetch("/api/public/admin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password, action, payload }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error ?? "Request failed");
  }
  return res.json();
}

// Public — read active sites
export function usePublicSites() {
  return useQuery({
    queryKey: ["public", "sites"],
    queryFn: async (): Promise<Site[]> => {
      const { data, error } = await supabase
        .from("sites")
        .select("*")
        .eq("is_active", true)
        .order("display_order", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Site[];
    },
  });
}

// Admin
export function useSitesAdmin() {
  return useQuery({
    queryKey: ["admin", "sites"],
    queryFn: () => adminCall<{ data: Site[] }>("sites.list").then((r) => r.data),
  });
}

export function useUpsertSite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (s: Partial<Site> & { name: string; url: string }) =>
      adminCall<{ data: Site }>("sites.upsert", s).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "sites"] });
      qc.invalidateQueries({ queryKey: ["public", "sites"] });
      toast.success("Site salvo.");
    },
    onError: (e: any) => toast.error(e?.message ?? "Erro ao salvar."),
  });
}

export function useDeleteSite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminCall("sites.delete", { id }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "sites"] });
      qc.invalidateQueries({ queryKey: ["public", "sites"] });
      toast.success("Site excluído.");
    },
  });
}

export function useReorderSites() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => adminCall("sites.reorder", { ids }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "sites"] });
      qc.invalidateQueries({ queryKey: ["public", "sites"] });
    },
  });
}
