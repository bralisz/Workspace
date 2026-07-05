import type { Category, ContactMessage, CursorConfig, MusicTrack, Project, SocialProfile, UploadItem } from "./types";

// Centralized storage keys for the admin auth token.
const STORAGE_KEY = "miguel_admin_token";
const REMEMBER_KEY = "miguel_admin_remember";

export function getAdminPassword(): string | null {
  if (typeof window === "undefined") return null;
  return (
    window.localStorage.getItem(STORAGE_KEY) ??
    window.sessionStorage.getItem(STORAGE_KEY)
  );
}
export function setAdminPassword(pw: string, remember = false) {
  if (typeof window === "undefined") return;
  if (remember) {
    window.localStorage.setItem(STORAGE_KEY, pw);
    window.localStorage.setItem(REMEMBER_KEY, "1");
    window.sessionStorage.removeItem(STORAGE_KEY);
  } else {
    window.sessionStorage.setItem(STORAGE_KEY, pw);
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(REMEMBER_KEY);
  }
}
export function clearAdminPassword() {
  if (typeof window === "undefined") return;
  window.sessionStorage.removeItem(STORAGE_KEY);
  window.localStorage.removeItem(STORAGE_KEY);
  window.localStorage.removeItem(REMEMBER_KEY);
}

async function call<T = any>(action: string, payload?: any, passwordOverride?: string): Promise<T> {
  const password = passwordOverride ?? getAdminPassword();
  if (!password) throw new Error("no-password");
  const res = await fetch("/api/public/admin", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password, action, payload }),
  });
  if (res.status === 401) {
    clearAdminPassword();
    throw new Error("unauthorized");
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error ?? "Request failed");
  }
  return res.json();
}

export const adminApi = {
  verify: (pw: string) => call<{ ok: true }>("verify", undefined, pw),

  listCategories: () => call<{ data: Category[] }>("categories.list").then((r) => r.data),
  upsertCategory: (c: Partial<Category> & { name: string }) =>
    call<{ data: Category }>("categories.upsert", c).then((r) => r.data),
  deleteCategory: (id: string) => call("categories.delete", { id }),
  reorderCategories: (ids: string[]) => call("categories.reorder", { ids }),

  listProjects: () => call<{ data: Project[] }>("projects.list").then((r) => r.data),
  upsertProject: (p: Partial<Project> & { name: string }) =>
    call<{ data: Project }>("projects.upsert", p).then((r) => r.data),
  deleteProject: (id: string) => call("projects.delete", { id }),
  duplicateProject: (id: string) => call("projects.duplicate", { id }),
  reorderProjects: (ids: string[]) => call("projects.reorder", { ids }),

  listUploads: () => call<{ data: UploadItem[] }>("uploads.list").then((r) => r.data),
  deleteUpload: (path: string) => call("uploads.delete", { path }),
  uploadFile: async (file: File): Promise<UploadItem> => {
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);
    let binary = "";
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    const base64 = typeof window !== "undefined" ? window.btoa(binary) : Buffer.from(binary, "binary").toString("base64");
    const r = await call<{ data: UploadItem }>("uploads.create", {
      name: file.name, contentType: file.type || "application/octet-stream", base64,
    });
    return r.data;
  },

  // ------- Music -------
  listMusic: () => call<{ data: MusicTrack[] }>("music.list").then((r) => r.data),
  upsertMusic: (m: Partial<MusicTrack> & { title: string; track_url: string }) =>
    call<{ data: MusicTrack }>("music.upsert", m).then((r) => r.data),
  deleteMusic: (id: string) => call("music.delete", { id }),
  reorderMusic: (ids: string[]) => call("music.reorder", { ids }),

  // ------- Social profiles -------
  listSocials: () => call<{ data: SocialProfile[] }>("social.list").then((r) => r.data),
  upsertSocial: (s: Partial<SocialProfile> & { platform: string; external_url: string }) =>
    call<{ data: SocialProfile }>("social.upsert", s).then((r) => r.data),
  deleteSocial: (id: string) => call("social.delete", { id }),
  duplicateSocial: (id: string) => call("social.duplicate", { id }),
  reorderSocials: (ids: string[]) => call("social.reorder", { ids }),

  // ------- Contact messages -------
  listMessages: () => call<{ data: ContactMessage[] }>("messages.list").then((r) => r.data),
  updateMessage: (id: string, status: ContactMessage["status"]) =>
    call<{ data: ContactMessage }>("messages.update", { id, status }).then((r) => r.data),
  deleteMessage: (id: string) => call("messages.delete", { id }),
  unreadMessagesCount: () => call<{ count: number }>("messages.unreadCount").then((r) => r.count),

  // ------- App settings -------
  getSetting: <T = unknown>(key: string) =>
    call<{ data: T | null }>("settings.get", { key }).then((r) => r.data),
  setSetting: (key: string, value: unknown) => call("settings.set", { key, value }),

  getCursorConfig: () =>
    call<{ data: CursorConfig | null }>("settings.get", { key: "cursor" }).then((r) => r.data),
  setCursorConfig: (value: CursorConfig) => call("settings.set", { key: "cursor", value }),
};

