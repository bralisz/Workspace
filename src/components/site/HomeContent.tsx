import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { useT } from "@/lib/i18n";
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

type Extra = "banner_02" | "offscreen_03" | "banner_04" | "cluster_05";

interface Block {
  sectionKey: string;
  titleKey: string;
  paragraphKeys: string[];
  heart?: boolean;
  extra?: Extra;
}

const blocks: Block[] = [
  { sectionKey: "home.s01.section", titleKey: "home.s01.title", paragraphKeys: ["home.s01.p1", "home.s01.p2", "home.s01.p3"] },
  { sectionKey: "home.s02.section", titleKey: "home.s02.title", paragraphKeys: ["home.s02.p1", "home.s02.p2", "home.s02.p3"], extra: "banner_02" },
  { sectionKey: "home.s03.section", titleKey: "home.s03.title", paragraphKeys: ["home.s03.p1", "home.s03.p2", "home.s03.p3"], extra: "offscreen_03" },
  { sectionKey: "home.s04.section", titleKey: "home.s04.title", paragraphKeys: ["home.s04.p1", "home.s04.p2", "home.s04.p3", "home.s04.p4"], extra: "banner_04" },
  { sectionKey: "home.s05.section", titleKey: "home.s05.title", paragraphKeys: ["home.s05.p1", "home.s05.p2", "home.s05.p3"], heart: true, extra: "cluster_05" },
  { sectionKey: "home.s06.section", titleKey: "home.s06.title", paragraphKeys: ["home.s06.p1", "home.s06.p2", "home.s06.p3"] },
  { sectionKey: "home.s07.section", titleKey: "home.s07.title", paragraphKeys: ["home.s07.p1", "home.s07.p2", "home.s07.p3"] },
];

export function AboutBlocks() {
  const t = useT();
  return (
    <div className="px-6 md:px-16 pb-40">
      {blocks.map((b, i) => (
        <section
          key={b.titleKey}
          className={`relative max-w-4xl py-24 md:py-32 ${i % 2 ? "md:ml-auto md:mr-0 md:pl-16" : ""}`}
        >
          {b.extra === "offscreen_03" && <OffscreenImage />}
          {b.extra === "cluster_05" && <ClusterImages />}

          <div className="relative">
            <div className="mono-caption mb-6">{t(b.sectionKey)}</div>
            <RevealTitle
              as="h2"
              className="text-[clamp(2.5rem,7vw,6rem)] font-medium tracking-tight leading-[0.9]"
            >
              {t(b.titleKey)}
            </RevealTitle>
            <div className="mt-8 max-w-xl space-y-4 text-white/70 text-[15px] leading-relaxed">
              {b.paragraphKeys.map((k) => (
                <p key={k}>{t(k)}</p>
              ))}
              {b.heart && (
                <div className="pt-2 text-[color:var(--luna)] text-lg" aria-hidden>❤</div>
              )}
            </div>

            {b.extra === "banner_02" && (
              <div className="mt-10"><BannerImage slot="section_02" /></div>
            )}
            {b.extra === "banner_04" && (
              <div className="mt-10"><BannerImage slot="section_04" /></div>
            )}
          </div>
        </section>
      ))}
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

