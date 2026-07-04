import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { adminApi } from "./api";
import type { Category, ContactMessage, CursorConfig, MusicTrack, Project, SocialProfile } from "./types";


// ---- Categories ----
export function useCategoriesAdmin() {
  return useQuery({ queryKey: ["admin", "categories"], queryFn: adminApi.listCategories });
}
export function useUpsertCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (c: Partial<Category> & { name: string }) => adminApi.upsertCategory(c),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "categories"] });
      qc.invalidateQueries({ queryKey: ["public", "projects"] });
      toast.success("Categoria salva.");
    },
    onError: (e: any) => toast.error(e?.message ?? "Erro ao salvar."),
  });
}
export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteCategory(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "categories"] });
      qc.invalidateQueries({ queryKey: ["public", "projects"] });
      toast.success("Categoria excluída.");
    },
    onError: (e: any) => toast.error(e?.message ?? "Erro."),
  });
}
export function useReorderCategories() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => adminApi.reorderCategories(ids),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "categories"] }),
  });
}

// ---- Projects ----
export function useProjectsAdmin() {
  return useQuery({ queryKey: ["admin", "projects"], queryFn: adminApi.listProjects });
}
export function useUpsertProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: Partial<Project> & { name: string }) => adminApi.upsertProject(p),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "projects"] });
      qc.invalidateQueries({ queryKey: ["public", "projects"] });
      toast.success("Projeto salvo.");
    },
    onError: (e: any) => toast.error(e?.message ?? "Erro ao salvar."),
  });
}
export function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteProject(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "projects"] });
      qc.invalidateQueries({ queryKey: ["public", "projects"] });
      toast.success("Projeto excluído.");
    },
    onError: (e: any) => toast.error(e?.message ?? "Erro."),
  });
}
export function useDuplicateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.duplicateProject(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "projects"] });
      qc.invalidateQueries({ queryKey: ["public", "projects"] });
      toast.success("Projeto duplicado.");
    },
  });
}
export function useReorderProjects() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => adminApi.reorderProjects(ids),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "projects"] });
      qc.invalidateQueries({ queryKey: ["public", "projects"] });
    },
  });
}

// ---- Uploads ----
export function useUploads() {
  return useQuery({ queryKey: ["admin", "uploads"], queryFn: adminApi.listUploads });
}
export function useUploadFile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (f: File) => adminApi.uploadFile(f),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "uploads"] });
      toast.success("Upload concluído.");
    },
    onError: (e: any) => toast.error(e?.message ?? "Falha no upload."),
  });
}
export function useDeleteUpload() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (path: string) => adminApi.deleteUpload(path),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "uploads"] });
      toast.success("Arquivo excluído.");
    },
  });
}

// ---- Music ----
export function useMusicAdmin() {
  return useQuery({ queryKey: ["admin", "music"] as const, queryFn: adminApi.listMusic });
}
export function useUpsertMusic() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (m: Partial<MusicTrack> & { title: string; track_url: string }) => adminApi.upsertMusic(m),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "music"] });
      qc.invalidateQueries({ queryKey: ["public", "music_tracks"] });
      toast.success("Música salva.");
    },
    onError: (e: any) => toast.error(e?.message ?? "Erro ao salvar."),
  });
}
export function useDeleteMusic() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteMusic(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "music"] });
      qc.invalidateQueries({ queryKey: ["public", "music_tracks"] });
      toast.success("Música excluída.");
    },
  });
}
export function useReorderMusic() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => adminApi.reorderMusic(ids),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "music"] });
      qc.invalidateQueries({ queryKey: ["public", "music_tracks"] });
    },
  });
}

// ---- Social profiles ----
export function useSocialAdmin() {
  return useQuery({ queryKey: ["admin", "socials"] as const, queryFn: adminApi.listSocials });
}
export function useUpsertSocial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (s: Partial<SocialProfile> & { platform: string; external_url: string }) =>
      adminApi.upsertSocial(s),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "socials"] });
      qc.invalidateQueries({ queryKey: ["public", "socials"] });
      toast.success("Rede social salva.");
    },
    onError: (e: any) => toast.error(e?.message ?? "Erro ao salvar."),
  });
}
export function useDeleteSocial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteSocial(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "socials"] });
      qc.invalidateQueries({ queryKey: ["public", "socials"] });
      toast.success("Rede social excluída.");
    },
  });
}
export function useDuplicateSocial() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.duplicateSocial(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "socials"] });
      qc.invalidateQueries({ queryKey: ["public", "socials"] });
      toast.success("Rede duplicada.");
    },
  });
}
export function useReorderSocials() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => adminApi.reorderSocials(ids),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "socials"] });
      qc.invalidateQueries({ queryKey: ["public", "socials"] });
    },
  });
}

// ---- Contact messages ----
export function useMessagesAdmin() {
  return useQuery({
    queryKey: ["admin", "messages"] as const,
    queryFn: adminApi.listMessages,
    refetchInterval: 30_000,
  });
}
export function useUnreadMessagesCount() {
  return useQuery({
    queryKey: ["admin", "messages", "unread"] as const,
    queryFn: adminApi.unreadMessagesCount,
    refetchInterval: 30_000,
  });
}
export function useUpdateMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ContactMessage["status"] }) =>
      adminApi.updateMessage(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "messages"] });
    },
    onError: (e: any) => toast.error(e?.message ?? "Erro ao atualizar."),
  });
}
export function useDeleteMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteMessage(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "messages"] });
      toast.success("Mensagem excluída.");
    },
    onError: (e: any) => toast.error(e?.message ?? "Erro."),
  });
}

// ---- Cursor config ----
export function useCursorConfig() {
  return useQuery({
    queryKey: ["admin", "cursor"] as const,
    queryFn: adminApi.getCursorConfig,
  });
}
export function useSaveCursorConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (cfg: CursorConfig) => adminApi.setCursorConfig(cfg),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "cursor"] });
      qc.invalidateQueries({ queryKey: ["public", "cursor"] });
      toast.success("Cursor atualizado.");
    },
    onError: (e: any) => toast.error(e?.message ?? "Erro ao salvar."),
  });
}
