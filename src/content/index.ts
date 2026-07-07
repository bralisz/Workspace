import type { SiteContent } from "./types";
import { pt } from "./pt";
import { en } from "./en";

export type Locale = "pt" | "en";

/** Registry of locales; add new languages here. */
const registry: Record<Locale, SiteContent> = { pt, en };

/** Deep-merge that fills undefined/empty leaves from `fallback`. */
function deepMerge<T>(base: T, override: unknown): T {
  if (override == null) return base;
  if (Array.isArray(base)) {
    // Arrays: prefer override if it is a non-empty array of the same shape.
    if (Array.isArray(override) && override.length > 0) return override as T;
    return base;
  }
  if (typeof base === "object") {
    if (typeof override !== "object" || Array.isArray(override)) return base;
    const out: any = { ...(base as any) };
    for (const key of Object.keys(base as any)) {
      out[key] = deepMerge((base as any)[key], (override as any)[key]);
    }
    return out;
  }
  // Primitives: empty strings fall back.
  if (typeof base === "string" && typeof override === "string") {
    return (override.trim() === "" ? base : override) as T;
  }
  return (override as T) ?? base;
}

/**
 * Admin overrides stored in `i18n_overrides`. Shape:
 * `{ pt?: DeepPartial<SiteContent>, en?: DeepPartial<SiteContent> }`.
 * Legacy shape (flat `{ "home.s01.title": "..." }`) is ignored — the
 * new admin editor writes the nested format only.
 */
export interface ContentOverrides {
  pt?: unknown;
  en?: unknown;
}

/** Get the resolved content for a locale, with fallback + overrides applied. */
export function resolveContent(
  locale: Locale,
  overrides?: ContentOverrides,
): SiteContent {
  const base = registry.pt;
  const localized = registry[locale] ?? base;
  // Locale on top of PT baseline (fallback), then admin overrides on top.
  const merged = deepMerge<SiteContent>(base, localized as unknown);
  const withPtOverrides =
    locale === "pt"
      ? deepMerge<SiteContent>(merged, overrides?.pt)
      : merged;
  return deepMerge<SiteContent>(withPtOverrides, overrides?.[locale]);
}

/** Raw locale content (no overrides) — used by the admin editor. */
export function rawContent(locale: Locale): SiteContent {
  return registry[locale] ?? registry.pt;
}

export type { SiteContent } from "./types";
export { pt, en };
