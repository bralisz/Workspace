import { useQuery } from "@tanstack/react-query";
import type { CursorConfig } from "@/features/admin/types";

async function fetchCursor(): Promise<CursorConfig | null> {
  try {
    const res = await fetch("/api/public/settings?key=cursor");
    if (!res.ok) return null;
    const json = await res.json();
    return (json?.data as CursorConfig) ?? null;
  } catch {
    return null;
  }
}

function buildCss(cfg: CursorConfig | null): string {
  if (!cfg || !cfg.enabled) {
    // Restore browser defaults, overriding stylesheet rules.
    return `
      * { cursor: auto !important; }
      a, button, [role="button"], [data-cursor="hover"] { cursor: pointer !important; }
      [data-cursor="loading"], [aria-busy="true"] { cursor: wait !important; }
    `;
  }
  const def = cfg.default_url;
  const link = cfg.link_url || def;
  const btn = cfg.button_url || link || def;
  const load = cfg.loading_url;
  const url = (u: string | null | undefined, fallback: string) =>
    u ? `url("${u}") 0 0, ${fallback}` : fallback;
  return `
    * { cursor: ${url(def, "auto")} !important; }
    a, [data-cursor="hover"] { cursor: ${url(link, "pointer")} !important; }
    button, [role="button"] { cursor: ${url(btn, "pointer")} !important; }
    [data-cursor="loading"], [aria-busy="true"] { cursor: ${url(load, "wait")} !important; }
  `;
}

export function CursorConfigStyle() {
  const { data } = useQuery({
    queryKey: ["public", "cursor"] as const,
    queryFn: fetchCursor,
    staleTime: 60_000,
  });
  return <style dangerouslySetInnerHTML={{ __html: buildCss(data ?? null) }} />;
}
