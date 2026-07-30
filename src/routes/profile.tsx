import { respImg, respIcon } from "@/lib/img";
import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Users } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
import { Skeleton } from "@/components/ui/skeleton";
import { useT } from "@/lib/i18n";
import { usePublicSocials, type PublicSocial } from "@/features/socials/usePublicSocials";
import { useWallpaper } from "@/features/site/useWallpaper";
import { pt } from "@/content";
import dockSparkle from "@/assets/dock-sparkle.png.asset.json";
import dockFolder from "@/assets/dock-folder.png.asset.json";
import dockDiscord from "@/assets/dock-discord.png.asset.json";

export const Route = createFileRoute("/profile")({
  head: () => {
    const m = pt.meta.profile;
    const url = "https://bralis.site/profile";
    return {
      meta: [
        { title: m.title },
        { name: "description", content: m.description },
        { property: "og:title", content: m.ogTitle ?? m.title },
        { property: "og:description", content: m.ogDescription ?? m.description },
        { property: "og:url", content: url },
        { property: "og:type", content: "profile" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "ProfilePage",
            name: m.title,
            description: m.description,
            url,
            mainEntity: {
              "@type": "Person",
              name: "Miguel Rodrigues",
              alternateName: "@Bralis",
              url: "https://bralis.site",
            },
          }),
        },
      ],
    };
  },
  component: ProfilePage,
});

function ProfilePage() {
  const t = useT();
  const { data, isLoading } = usePublicSocials();
  const { url: wallpaper } = useWallpaper();
  const items = data ?? [];

  const discord = items.find((s) => s.platform.toLowerCase().includes("discord"));

  return (
    <PageShell>
      <div className="relative min-h-screen overflow-hidden">
        {/* Wallpaper */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url("${wallpaper}")` }}
          aria-hidden
        />
        <div className="absolute inset-0 bg-black/25" aria-hidden />

        {/* Desktop */}
        <div className="relative z-10 min-h-screen px-6 md:px-12 pt-24 pb-40">
          <h1 className="text-2xl md:text-3xl font-medium tracking-tight text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] mb-10">
            {t("profile.title")}
          </h1>

          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 xl:grid-cols-9 gap-x-4 gap-y-8 max-w-5xl">
            {isLoading &&
              Array.from({ length: 6 }).map((_, i) => <DesktopIconSkeleton key={`sk-${i}`} />)}

            {!isLoading && items.length === 0 && (
              <div className="col-span-full text-white/80 text-sm font-mono drop-shadow">
                {t("profile.empty.prefix")} <span>{t("profile.empty.path")}</span>.
              </div>
            )}

            {items.map((s, i) => (
              <DesktopIcon key={s.id} social={s} index={i} />
            ))}
          </div>
        </div>

        {/* Dock */}
        <Dock discordUrl={discord?.external_url} />
      </div>
    </PageShell>
  );
}

function DesktopIcon({ social, index }: { social: PublicSocial; index: number }) {
  const color = social.color || "#6EA8FF";
  const label = social.username?.trim() || social.platform;

  return (
    <motion.a
      href={social.external_url}
      target="_blank"
      rel="noreferrer"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 + index * 0.04, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.96 }}
      className="group flex flex-col items-center gap-2 text-center"
    >
      <div
        className="w-14 h-14 md:w-16 md:h-16 rounded-[14px] overflow-hidden bg-black/40 backdrop-blur-md ring-1 ring-white/25 shadow-[0_10px_24px_-8px_rgba(0,0,0,0.8)] transition-shadow group-hover:shadow-[0_14px_30px_-8px_rgba(0,0,0,0.9)]"
        style={{ boxShadow: `0 10px 24px -10px rgba(0,0,0,0.85), inset 0 0 0 1px ${color}33` }}
      >
        {social.icon_url ? (
          <img
            {...respIcon(social.icon_url, 128)}
            alt=""
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center" style={{ background: `${color}33` }}>
            <Users className="w-6 h-6" style={{ color }} />
          </div>
        )}
      </div>
      <span className="max-w-[86px] truncate text-[11px] leading-tight text-white px-1.5 py-0.5 rounded bg-black/35 backdrop-blur-sm">
        {label}
      </span>
    </motion.a>
  );
}

function DesktopIconSkeleton() {
  return (
    <div className="flex flex-col items-center gap-2">
      <Skeleton className="w-14 h-14 md:w-16 md:h-16 rounded-[14px] bg-white/10" />
      <Skeleton className="h-3 w-14 bg-white/10" />
    </div>
  );
}

function Dock({ discordUrl }: { discordUrl?: string }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 flex justify-center px-4">
      <div className="pointer-events-auto flex items-end gap-2 rounded-2xl border border-white/20 bg-white/10 px-3 py-2 backdrop-blur-2xl shadow-[0_18px_40px_-12px_rgba(0,0,0,0.8)]">
        <DockItem to="/" label="Home" src={dockSparkle.url} />
        <DockItem to="/projects" label="Projects" src={dockFolder.url} />
        <DockItem to="/sites" label="Sites" src={dockFolder.url} />
        <DockItem href={discordUrl ?? "https://discord.com"} label="Discord" src={dockDiscord.url} />
      </div>
    </div>
  );
}

function DockItem({
  to,
  href,
  label,
  src,
}: {
  to?: string;
  href?: string;
  label: string;
  src: string;
}) {
  const inner = (
    <motion.span
      whileHover={{ y: -8, scale: 1.12 }}
      whileTap={{ scale: 0.94 }}
      transition={{ type: "spring", stiffness: 380, damping: 22 }}
      className="block w-11 h-11 md:w-12 md:h-12"
    >
      <img src={src} alt={label} loading="lazy" decoding="async" className="w-full h-full object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.55)]" />
    </motion.span>
  );

  if (to) {
    return (
      <Link to={to} aria-label={label} title={label} className="block">
        {inner}
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noreferrer" aria-label={label} title={label} className="block">
      {inner}
    </a>
  );
}
