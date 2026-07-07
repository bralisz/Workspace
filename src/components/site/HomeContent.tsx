import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useT, useContent } from "@/lib/i18n";
import { RevealTitle } from "@/components/site/RevealTitle";
import {
  HeroImageWindow,
  BannerImage,
  OffscreenImage,
  ClusterImages,
} from "@/components/site/SectionImages";

export interface HeroTitleStyle {
  text?: string;
  size?: number; // vw units
  family?: string;
  weight?: number;
  letterSpacing?: number; // em
}
async function fetchHeroTitle(): Promise<HeroTitleStyle | null> {
  try {
    const res = await fetch("/api/public/settings?key=hero_title_style");
    if (!res.ok) return null;
    const json = await res.json();
    return (json?.data as HeroTitleStyle) ?? null;
  } catch { return null; }
}

// Visual extras rendered around specific blocks (0-indexed).
// Purely presentational — content stays in `content.home.blocks`.
const extras: Record<number, "banner_02" | "offscreen_03" | "banner_04" | "cluster_05"> = {
  1: "banner_02",
  2: "offscreen_03",
  3: "banner_04",
  4: "cluster_05",
};
const heartIndexes = new Set<number>([4]);

export function AboutBlocks() {
  const { home } = useContent();
  return (
    <div className="px-6 md:px-16 pb-40">
      {home.blocks.map((b, i) => {
        const extra = extras[i];
        return (
          <section
            key={`${b.title}-${i}`}
            className={`relative max-w-4xl py-24 md:py-32 ${i % 2 ? "md:ml-auto md:mr-0 md:pl-16" : ""}`}
          >
            {extra === "offscreen_03" && <OffscreenImage />}
            {extra === "cluster_05" && <ClusterImages />}

            <div className="relative">
              <div className="mono-caption mb-6">{b.section}</div>
              <RevealTitle
                as="h2"
                className="text-[clamp(2.5rem,7vw,6rem)] font-medium tracking-tight leading-[0.9]"
              >
                {b.title}
              </RevealTitle>
              <div className="mt-8 max-w-xl space-y-4 text-white/70 text-[15px] leading-relaxed">
                {b.paragraphs.map((p, j) => (
                  <p key={j}>{p}</p>
                ))}
                {b.note && (
                  <p className="text-white/50 text-sm italic">{b.note}</p>
                )}
                {heartIndexes.has(i) && (
                  <div className="pt-2 text-[color:var(--luna)] text-lg" aria-hidden>❤</div>
                )}
              </div>

              {extra === "banner_02" && (
                <div className="mt-10"><BannerImage slot="section_02" /></div>
              )}
              {extra === "banner_04" && (
                <div className="mt-10"><BannerImage slot="section_04" /></div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}


export function HomeHero() {
  const t = useT();
  const { data: hero } = useQuery({
    queryKey: ["public", "hero_title_style"] as const,
    queryFn: fetchHeroTitle,
    staleTime: 60_000,
  });
  const title = (hero?.text?.trim() || "Miguel Rodrigues");
  const size = hero?.size ?? 11;
  const family = hero?.family || "'Inter Display','Inter','SF Pro Display',system-ui,sans-serif";
  const weight = hero?.weight ?? 500;
  const letter = hero?.letterSpacing ?? -0.055;
  return (
    <section className="relative min-h-screen flex flex-col justify-between pt-16 pb-16 px-6 md:px-16">
      <div className="mono-caption flex justify-end">
        <span className="hidden md:inline">{t("hero.scroll")}</span>
      </div>

      <div className="relative grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(280px,420px)] gap-8 md:gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, y: 30, filter: "blur(12px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          className="relative min-w-0"
        >
          <RevealTitle
            as="h1"
            className="chroma text-white/95 select-none"
            style={{
              fontSize: `clamp(2.5rem, ${size}vw, 12rem)`,
              letterSpacing: `${letter}em`,
              lineHeight: 0.9,
              fontWeight: weight,
              fontFamily: family,
            }}
          >
            {title}
          </RevealTitle>
          <div className="mt-8 max-w-md text-white/60 text-sm leading-relaxed">
            <p>{t("hero.tagline")}</p>
            <p className="mt-1 mono-caption text-[10px]">{t("hero.subline")}</p>
          </div>
        </motion.div>

        <div className="hidden md:block">
          <HeroImageWindow />
        </div>
      </div>

      <div className="mono-caption flex items-end justify-between">
        <div>
          <div className="text-white/40">{t("hero.location")}</div>
          <div className="text-white/75 mt-1">{t("hero.locationValue")}</div>
        </div>
      </div>
    </section>
  );
}

