/**
 * Responsive image helpers.
 *
 * For Supabase Storage public URLs we rewrite to the image-transform
 * endpoint (`/render/image/public/...`) with `width` + `quality` so we can
 * ship a proper srcSet and cut mobile payload dramatically. For any other
 * URL we return only `src` so the <img> tag falls back to plain behaviour.
 */

export type ResponsiveImg = {
  src: string;
  srcSet?: string;
  sizes?: string;
};

const SUPA_OBJECT = "/storage/v1/object/public/";
const SUPA_RENDER = "/storage/v1/render/image/public/";

const DEFAULT_WIDTHS = [320, 480, 640, 960, 1280, 1600];

function toRender(url: string, width: number, quality = 72): string {
  try {
    const u = new URL(url);
    if (!u.pathname.startsWith(SUPA_OBJECT)) return url;
    u.pathname = u.pathname.replace(SUPA_OBJECT, SUPA_RENDER);
    u.searchParams.set("width", String(width));
    u.searchParams.set("quality", String(quality));
    u.searchParams.set("resize", "contain");
    return u.toString();
  } catch {
    return url;
  }
}

function isSupabasePublic(url: string): boolean {
  return typeof url === "string" && url.includes(SUPA_OBJECT);
}

/**
 * Build a responsive image descriptor.
 *
 * @param url    Source URL (Supabase public URL preferred for srcSet).
 * @param sizes  CSS `sizes` attribute (e.g. "(max-width: 768px) 100vw, 640px").
 * @param widths Widths (px) to emit in srcSet. Sensible defaults if omitted.
 */
export function respImg(
  url: string | null | undefined,
  sizes?: string,
  widths: number[] = DEFAULT_WIDTHS,
): ResponsiveImg {
  if (!url) return { src: "" };
  if (!isSupabasePublic(url)) return { src: url };
  const src = toRender(url, widths[Math.floor(widths.length / 2)] ?? 640);
  const srcSet = widths.map((w) => `${toRender(url, w)} ${w}w`).join(", ");
  return { src, srcSet, sizes: sizes ?? "100vw" };
}

/** Small square icons/avatars (≤128px). */
export function respIcon(url: string | null | undefined, cssPx = 64): ResponsiveImg {
  return respImg(url, `${cssPx}px`, [cssPx, cssPx * 2, cssPx * 3]);
}
