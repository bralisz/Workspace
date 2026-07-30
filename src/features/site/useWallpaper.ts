import { useQuery } from "@tanstack/react-query";
import wallpaperDefault from "@/assets/wallpaper-default.jpg.asset.json";

export const DEFAULT_WALLPAPER = wallpaperDefault.url;

async function fetchWallpaper(): Promise<string | null> {
  try {
    const res = await fetch("/api/public/settings?key=profile_wallpaper");
    if (!res.ok) return null;
    const json = await res.json();
    const value = json?.data;
    if (typeof value === "string") return value || null;
    if (value && typeof value === "object" && typeof value.url === "string") return value.url || null;
    return null;
  } catch {
    return null;
  }
}

export function useWallpaper() {
  const q = useQuery({
    queryKey: ["public", "profile_wallpaper"],
    queryFn: fetchWallpaper,
    staleTime: 60_000,
  });
  return { ...q, url: q.data || DEFAULT_WALLPAPER };
}
