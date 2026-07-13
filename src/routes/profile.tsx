import { createFileRoute } from "@tanstack/react-router";
import { motion, useDragControls } from "framer-motion";
import { ExternalLink, Users } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
import { Skeleton } from "@/components/ui/skeleton";
import { useT } from "@/lib/i18n";
import { usePublicSocials, type PublicSocial } from "@/features/socials/usePublicSocials";
import { pt } from "@/content";



export const Route = createFileRoute("/profile")({
  head: () => {
    const m = pt.meta.profile;
    return {
      meta: [
        { title: m.title },
        { name: "description", content: m.description },
        { property: "og:title", content: m.ogTitle ?? m.title },
        { property: "og:description", content: m.ogDescription ?? m.description },
      ],
    };
  },
  component: ProfilePage,
});


function ProfilePage() {
  const t = useT();
  const { data, isLoading } = usePublicSocials();
  const items = data ?? [];
  const dragControls = useDragControls();

  return (
    <PageShell>
      <div className="px-6 md:px-16 py-24 min-h-screen">
        <motion.div
          initial={{ scale: 0.96, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: "spring", damping: 24, stiffness: 220 }}
          drag
          dragListener={false}
          dragControls={dragControls}
          dragMomentum={false}
          dragElastic={0}
          whileDrag={{ scale: 1.005, cursor: "grabbing" }}
          className="glass-panel rounded-md overflow-hidden max-w-6xl"
        >
          <div
            onPointerDown={(e) => dragControls.start(e)}
            className="luna-titlebar h-8 flex items-center justify-between px-3 cursor-grab active:cursor-grabbing select-none touch-none"
          >
            <div className="flex items-center gap-2 text-xs font-medium">
              <div className="w-4 h-4 rounded-sm bg-white/20 border border-white/40" />
              <span>{t("profile.window.title")}</span>
            </div>
            <div className="flex gap-1">
              <button className="win-btn" onPointerDown={(e) => e.stopPropagation()}>_</button>
              <button className="win-btn" onPointerDown={(e) => e.stopPropagation()}>□</button>
              <button className="win-btn win-btn-close" onPointerDown={(e) => e.stopPropagation()}>×</button>
            </div>
          </div>

          <div className="bg-white/[0.03] backdrop-blur-md border-b border-white/5 px-4 py-2 flex items-center gap-4 mono-caption text-[10px]">
            <span className="text-white/70">{t("profile.menu.file")}</span>
            <span className="text-white/70">{t("profile.menu.view")}</span>
            <span className="text-white/70">{t("profile.menu.order")}</span>
            <span className="ml-auto text-white/40">
              {items.length} {items.length === 1 ? t("profile.item.one") : t("profile.item.many")}
            </span>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 bg-white/[0.02] backdrop-blur-md">
            {isLoading &&
              Array.from({ length: 3 }).map((_, i) => <SocialWindowSkeleton key={`sk-${i}`} />)}
            {!isLoading && items.length === 0 && (
              <div className="col-span-full text-white/50 text-sm font-mono">
                {t("profile.empty.prefix")} <span className="text-white/70">{t("profile.empty.path")}</span>.
              </div>
            )}
            {items.map((p, i) => (
              <SocialWindow key={p.id} social={p} index={i} visitLabel={t("profile.visit")} />
            ))}
          </div>

          <div className="bg-white/[0.02] backdrop-blur-md border-t border-white/5 px-3 py-1.5 mono-caption text-[9px] text-white/40 flex justify-between">
            <span>{t("profile.ready")}</span>
            <span>{t("profile.connected")}</span>
          </div>
        </motion.div>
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
          <span className="truncate">{social.platform.toLowerCase()}.window</span>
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
            src={social.banner_url}
            alt=""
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
            ? <img src={social.icon_url} alt="" className="w-full h-full object-cover" />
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
          className="w-full flex items-center justify-center gap-1.5 py-2 rounded text-[10px] tracking-wider uppercase font-medium transition-all"
          style={{
            background: `linear-gradient(180deg, rgba(${rgb},0.22), rgba(${rgb},0.10))`,
            color: "#fff",
            border: `1px solid rgba(${rgb},0.55)`,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.12), 0 6px 14px -6px rgba(${rgb},0.55)`,
          }}
        >
          {label} <ExternalLink size={10} />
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
