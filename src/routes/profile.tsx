import { respImg, respIcon } from "@/lib/img";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ExternalLink, Users } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
import { Skeleton } from "@/components/ui/skeleton";
import { useT } from "@/lib/i18n";
import { usePublicSocials, type PublicSocial } from "@/features/socials/usePublicSocials";
import { pt } from "@/content";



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
  const items = data ?? [];

  return (
    <PageShell>
      <div className="px-6 md:px-16 py-24 min-h-screen">
        <div className="max-w-6xl">
          <h1 className="text-2xl md:text-3xl font-medium tracking-tight text-white mb-8">
            {t("profile.title")}
          </h1>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {isLoading &&
              Array.from({ length: 3 }).map((_, i) => <SocialWindowSkeleton key={`sk-${i}`} />)}
            {!isLoading && items.length === 0 && (
              <div className="col-span-full text-white/70 text-sm font-mono">
                {t("profile.empty.prefix")} <span className="text-white/70">{t("profile.empty.path")}</span>.
              </div>
            )}
            {items.map((p, i) => (
              <SocialWindow key={p.id} social={p} index={i} visitLabel={t("profile.visit")} />
            ))}
          </div>
        </div>
      </div>
    </PageShell>
  );
}

function hexToRgb(hex: string): string {
  const h = hex.replace("#", "");
  const n = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const r = parseInt(n.slice(0, 2), 16) || 0;
  const g = parseInt(n.slice(2, 4), 16) || 0;
  const b = parseInt(n.slice(4, 6), 16) || 0;
  return `${r}, ${g}, ${b}`;
}

function SocialWindow({ social, index, visitLabel }: { social: PublicSocial; index: number; visitLabel: string }) {
  const color = social.color || "#6EA8FF";
  const rgb = hexToRgb(color);
  const label = social.button_label?.trim() || visitLabel;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 + index * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ y: -4, scale: 1.01 }}
      className="group relative rounded-md overflow-hidden glass-panel"
      style={{
        // subtle accent glow using the network color
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.08), 0 20px 60px rgba(0,0,0,0.55), 0 0 0 1px rgba(${rgb}, 0.12)`,
      }}
    >
      {/* Titlebar in the network color for identity, keeping luna feel */}
      <div
        className="h-6 flex items-center justify-between px-2 select-none"
        style={{
          background: `linear-gradient(180deg, ${color} 0%, rgba(${rgb},0.6) 45%, rgba(${rgb},0.45) 55%, ${color} 100%)`,
          borderBottom: "1px solid rgba(0,0,0,0.4)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.3)",
          color: "#fff",
          textShadow: "0 1px 0 rgba(0,0,0,0.4)",
        }}
      >
        <div className="flex items-center gap-1.5 text-[10px] font-medium truncate">
          <div className="w-2.5 h-2.5 rounded-sm bg-white/30 border border-white/50 shrink-0" />
          <h2 className="truncate m-0 text-[10px] font-medium" style={{ letterSpacing: 0 }}>
            {social.platform.toLowerCase()}.window
          </h2>
        </div>
        <div className="flex gap-1 shrink-0">
          <span className="win-btn">_</span>
          <span className="win-btn">□</span>
          <span className="win-btn win-btn-close">×</span>
        </div>
      </div>

      {/* Banner */}
      <div
        className="h-24 relative overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${color}, rgba(${rgb},0.4))` }}
      >
        {social.banner_url && (
          <motion.img
            {...respImg(social.banner_url, "(max-width: 768px) 100vw, 420px")}
            alt=""
            loading="lazy"
            decoding="async"
            initial={{ scale: 1.05, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
        <div
          className="absolute top-2 left-2 mono-caption text-[9px] text-white/85 px-1.5 py-0.5 rounded"
          style={{ background: "rgba(0,0,0,0.45)", border: `1px solid rgba(${rgb},0.4)` }}
        >
          {social.platform}
        </div>
      </div>

      {/* Icon + user */}
      <div className="px-4 flex gap-3 -mt-8 relative">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15 + index * 0.05, type: "spring", stiffness: 260, damping: 22 }}
          className="w-14 h-14 rounded-md shrink-0 overflow-hidden bg-neutral-900"
          style={{
            border: "2px solid #0a0a0a",
            boxShadow: `0 6px 14px rgba(0,0,0,0.55), 0 0 0 1px ${color}`,
          }}
        >
          {social.icon_url
            ? <img {...respIcon(social.icon_url, 56)} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
            : <div className="w-full h-full flex items-center justify-center" style={{ background: `${color}33` }}>
                <Users className="w-5 h-5" style={{ color }} />
              </div>}
        </motion.div>
        <div className="pt-8 min-w-0">
          {social.username && <div className="font-medium text-sm truncate">{social.username}</div>}
        </div>
      </div>

      {social.bio && (
        <p className="px-4 pt-3 text-xs text-white/60 leading-relaxed">{social.bio}</p>
      )}

      <div className="p-4">
        <a
          href={social.external_url}
          target="_blank"
          rel="noreferrer"
          className="btn-premium w-full flex items-center justify-center gap-1.5 py-2.5 rounded text-[10px] tracking-wider uppercase font-medium"
          style={{
            background: `linear-gradient(180deg, rgba(${rgb},0.28), rgba(${rgb},0.10))`,
            color: "#fff",
            border: `1px solid rgba(${rgb},0.55)`,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.14), 0 0 14px rgba(255,255,255,0.06), 0 8px 18px -8px rgba(${rgb},0.55)`,
          }}
        >
          <span className="inline-flex items-center gap-1.5">
            {label} <ExternalLink size={10} />
          </span>
        </a>
      </div>
    </motion.div>
  );
}

function SocialWindowSkeleton() {
  return (
    <div className="relative rounded-md overflow-hidden glass-panel">
      <div className="h-6 bg-white/5 border-b border-white/10" />
      <Skeleton className="h-24 rounded-none bg-white/5" />
      <div className="px-4 flex gap-3 -mt-8 relative">
        <Skeleton className="w-14 h-14 rounded-md border-2 border-neutral-950 shrink-0" />
        <div className="pt-8 min-w-0 flex-1">
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <div className="px-4 pt-3 space-y-2">
        <Skeleton className="h-2.5 w-full" />
        <Skeleton className="h-2.5 w-3/4" />
      </div>
      <div className="p-4">
        <Skeleton className="h-7 w-full" />
      </div>
    </div>
  );
}
