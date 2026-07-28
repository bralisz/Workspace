export interface Site {
  id: string;
  name: string;
  url: string;
  icon_url: string | null;
  cover_url: string | null;
  description: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}
