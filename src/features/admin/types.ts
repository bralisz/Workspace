export type ProjectStatus = "current" | "finished";

export interface Category {
  id: string;
  name: string;
  name_pt?: string | null;
  name_en?: string | null;
  slug: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface RelatedLink {
  label: string;
  url: string;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  /** Localized name — falls back to `name` when empty. */
  name_pt?: string | null;
  name_en?: string | null;
  /** Localized description — falls back to `description` when empty. */
  description_pt?: string | null;
  description_en?: string | null;
  banner_url: string | null;
  icon_url: string | null;
  start_date: string | null;
  end_date: string | null;
  status: ProjectStatus;
  category_id: string | null;
  display_order: number;
  external_url: string | null;
  company: string | null;
  role: string | null;
  technologies: string[];
  tools: string[];
  related_links: RelatedLink[];
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface UploadItem {
  name: string;
  path: string;
  url: string;
  size: number | null;
  created_at: string | null;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string | null;
  cover_url: string | null;
  track_url: string;
  external_link: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SocialProfile {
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
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  company: string | null;
  phone: string | null;
  topic: string | null;
  subject: string;
  message: string;
  locale: string | null;
  user_agent: string | null;
  status: "unread" | "read" | "replied";
  created_at: string;
  updated_at: string;
}

export interface CursorConfig {
  enabled: boolean;
  default_url: string | null;
  link_url: string | null;
  button_url: string | null;
  loading_url: string | null;
}

export type AdminAction =
  | { type: "verify" }
  | { type: "categories.list" }
  | { type: "categories.upsert"; payload: Partial<Category> & { name: string } }
  | { type: "categories.delete"; payload: { id: string } }
  | { type: "categories.reorder"; payload: { ids: string[] } }
  | { type: "projects.list" }
  | { type: "projects.upsert"; payload: Partial<Project> & { name: string } }
  | { type: "projects.delete"; payload: { id: string } }
  | { type: "projects.duplicate"; payload: { id: string } }
  | { type: "projects.reorder"; payload: { ids: string[] } }
  | { type: "uploads.list" }
  | { type: "uploads.create"; payload: { name: string; contentType: string; base64: string } }
  | { type: "uploads.delete"; payload: { path: string } }
  | { type: "music.list" }
  | { type: "music.upsert"; payload: Partial<MusicTrack> & { title: string; track_url: string } }
  | { type: "music.delete"; payload: { id: string } }
  | { type: "music.reorder"; payload: { ids: string[] } }
  | { type: "social.list" }
  | { type: "social.upsert"; payload: Partial<SocialProfile> & { platform: string; external_url: string } }
  | { type: "social.delete"; payload: { id: string } }
  | { type: "social.duplicate"; payload: { id: string } }
  | { type: "social.reorder"; payload: { ids: string[] } }
  | { type: "messages.list" }
  | { type: "messages.update"; payload: { id: string; status: "unread" | "read" | "replied" } }
  | { type: "messages.delete"; payload: { id: string } }
  | { type: "messages.unreadCount" }
  | { type: "settings.get"; payload: { key: string } }
  | { type: "settings.set"; payload: { key: string; value: unknown } };

