import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { Calendar, ArrowRight, ExternalLink } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
import { useT } from "@/lib/i18n";
import { usePublicProjects } from "@/features/projects/usePublicProjects";
import type { Project, RelatedLink } from "@/features/admin/types";

export const Route = createFileRoute("/projects")({
  head: () => ({
    meta: [
      { title: "Projetos — Miguel" },
      { name: "description", content: "Um Explorador de Arquivos de projetos com estética Windows XP reinterpretada em Glassmorphism moderno." },
      { property: "og:title", content: "Projetos — Miguel" },
      { property: "og:description", content: "Um Explorador de Arquivos de projetos com estética Windows XP reinterpretada em Glassmorphism moderno." },
    ],
  }),
  component: ProjectsPage,
});

function ProjectsPage() {
  const { data, isLoading } = usePublicProjects();
  const [selected, setSelected] = useState<Project | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const projects = data?.projects ?? [];

  return (
    <PageShell>
      <div className="px-4 md:px-10 py-16 md:py-24">
        <ExplorerWindow
          projects={projects}
          isLoading={isLoading}
          selectedId={selectedId}
          onSelect={setSelectedId}
          onOpen={(p) => setSelected(p)}
        />
      </div>
      <ProjectDialog project={selected} onClose={() => setSelected(null)} />
    </PageShell>
  );
}

/* ------------------------------ Explorer window ------------------------------ */

function ExplorerWindow({
  projects,
  isLoading,
  selectedId,
  onSelect,
  onOpen,
}: {
  projects: Project[];
  isLoading: boolean;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onOpen: (p: Project) => void;
}) {
  const t = useT();
  const dragControls = useDragControls();

  return (
    <motion.div
      drag
      dragListener={false}
      dragControls={dragControls}
      dragMomentum={false}
      dragElastic={0}
      whileDrag={{ scale: 1.005, cursor: "grabbing" }}
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", damping: 24, stiffness: 220 }}
      className="glass-panel rounded-md overflow-hidden w-full max-w-6xl mx-auto"
      onClick={() => onSelect(null)}
    >
      {/* Luna titlebar — draggable */}
      <div
        onPointerDown={(e) => dragControls.start(e)}
        className="luna-titlebar h-8 flex items-center justify-between px-3 cursor-grab active:cursor-grabbing select-none touch-none"
      >
        <div className="flex items-center gap-2 text-xs font-medium min-w-0">
          <div className="w-4 h-4 rounded-sm bg-white/20 border border-white/40 shrink-0" />
          <span className="truncate">{t("projects.window.title")}</span>
        </div>
        <div className="flex gap-1 shrink-0 opacity-60 pointer-events-none">
          <span className="win-btn">_</span>
          <span className="win-btn">□</span>
          <span className="win-btn win-btn-close">×</span>
        </div>
      </div>

      {(
        <>

          {/* Menu bar */}
          <div className="bg-white/[0.03] backdrop-blur-md border-b border-white/5 px-4 py-2 flex items-center gap-4 mono-caption text-[10px]">
            <span className="text-white/70">{t("projects.menu.file")}</span>
            <span className="text-white/70">{t("projects.menu.edit")}</span>
            <span className="text-white/70">{t("projects.menu.view")}</span>
            <span className="text-white/70">{t("projects.menu.favorites")}</span>
            <span className="ml-auto text-white/40">
              {projects.length} {projects.length === 1 ? t("projects.item.one") : t("projects.item.many")}
            </span>
          </div>

          {/* Address bar */}
          <div
            className="flex items-center gap-2 px-4 py-2 text-[11px] font-mono text-white/70"
            style={{
              background: "linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01))",
              borderBottom: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <span className="opacity-60">{t("projects.address.label")}</span>
            <div
              className="flex items-center gap-2 px-2.5 py-1 rounded-md flex-1 min-w-0"
              style={{
                background: "rgba(0,0,0,0.28)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <FolderGlyph size={12} />
              <span className="truncate text-white/85">{t("projects.address.value")}</span>
            </div>
          </div>

          {/* File area */}
          <div className="relative min-h-[420px] p-4 sm:p-6 bg-white/[0.02] backdrop-blur-md">
            {isLoading && (
              <div className="text-white/50 text-sm font-mono">{t("projects.loading")}</div>
            )}
            {!isLoading && projects.length === 0 && (
              <div className="text-white/50 text-sm font-mono">{t("projects.empty")}</div>
            )}
            <div
              className="grid gap-3 sm:gap-4"
              style={{ gridTemplateColumns: "repeat(auto-fill, minmax(112px, 1fr))" }}
            >
              {projects.map((p) => (
                <FolderIcon
                  key={p.id}
                  project={p}
                  selected={selectedId === p.id}
                  onSelect={(e) => { e.stopPropagation(); onSelect(p.id); }}
                  onOpen={(e) => { e.stopPropagation(); onOpen(p); }}
                />
              ))}
            </div>
          </div>

          {/* Status bar */}
          <div className="bg-white/[0.02] backdrop-blur-md border-t border-white/5 px-3 py-1.5 mono-caption text-[9px] text-white/40 flex justify-between">
            <span>
              {projects.length} {projects.length === 1 ? t("projects.object.one") : t("projects.object.many")}
            </span>
            <span>{t("projects.status.location")}</span>
          </div>
        </>
      )}
    </motion.div>
  );
}


/* ------------------------------ Folder icon ------------------------------ */

function FolderIcon({
  project,
  selected,
  onSelect,
  onOpen,
}: {
  project: Project;
  selected: boolean;
  onSelect: (e: React.MouseEvent) => void;
  onOpen: (e: React.MouseEvent) => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={selected ? onOpen : onSelect}
      onDoubleClick={onOpen}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 380, damping: 26 }}
      className="group relative flex flex-col items-center gap-1.5 px-2 py-2 rounded-md focus:outline-none"
      style={{
        background: selected
          ? "linear-gradient(180deg, rgba(90,150,240,0.28), rgba(50,110,220,0.22))"
          : "transparent",
        border: `1px solid ${selected ? "rgba(140,190,255,0.45)" : "transparent"}`,
        boxShadow: selected
          ? "inset 0 1px 0 rgba(255,255,255,0.2), 0 4px 18px rgba(60,120,220,0.25)"
          : "none",
      }}
    >
      <div className="relative w-16 h-14 sm:w-[68px] sm:h-[58px] transition-transform duration-200 group-hover:-translate-y-0.5">
        <FolderGlyph size={68} withGlow icon={project.icon_url} />
      </div>
      <div
        className="text-[12px] leading-tight text-center px-1.5 py-0.5 rounded-sm max-w-full break-words"
        style={{
          color: "rgba(255,255,255,0.92)",
          textShadow: "0 1px 0 rgba(0,0,0,0.55)",
        }}
      >
        {project.name}
      </div>
    </motion.button>
  );
}

function FolderGlyph({
  size = 64,
  withGlow = false,
  icon = null,
}: {
  size?: number;
  withGlow?: boolean;
  icon?: string | null;
}) {
  const w = size;
  const h = Math.round(size * 0.86);
  return (
    <div className="relative" style={{ width: w, height: h }}>
      {withGlow && (
        <div
          className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl"
          style={{ background: "radial-gradient(circle at 50% 60%, rgba(140,190,255,0.45), transparent 70%)" }}
        />
      )}
      <svg viewBox="0 0 100 86" width={w} height={h} className="relative drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]">
        <defs>
          <linearGradient id="tab" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffd980" />
            <stop offset="100%" stopColor="#e5a03a" />
          </linearGradient>
          <linearGradient id="body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffe08a" />
            <stop offset="55%" stopColor="#f6c15a" />
            <stop offset="100%" stopColor="#d99128" />
          </linearGradient>
          <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
        {/* back tab */}
        <path d="M6 14 Q6 8 12 8 H36 L44 16 H86 Q92 16 92 22 V26 H6 Z" fill="url(#tab)" />
        {/* body */}
        <path
          d="M6 24 Q6 20 10 20 H90 Q94 20 94 24 V76 Q94 82 88 82 H12 Q6 82 6 76 Z"
          fill="url(#body)"
          stroke="rgba(120,70,10,0.4)"
          strokeWidth="0.6"
        />
        {/* top shine */}
        <path d="M8 24 H92 V34 Q50 46 8 34 Z" fill="url(#shine)" opacity="0.7" />
      </svg>
      {icon && (
        <img
          src={icon}
          alt=""
          className="absolute rounded-[3px] object-cover"
          style={{
            width: w * 0.42,
            height: w * 0.42,
            right: w * 0.08,
            bottom: h * 0.08,
            boxShadow: "0 2px 4px rgba(0,0,0,0.45), 0 0 0 1px rgba(255,255,255,0.35)",
          }}
        />
      )}
    </div>
  );
}

/* ------------------------------ Popup ------------------------------ */

function formatDate(d: string | null) {
  if (!d) return null;
  const date = new Date(d);
  return date.toLocaleDateString("pt-BR", { month: "short", year: "numeric" });
}

function ProjectDialog({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const t = useT();
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [project, onClose]);

  const start = formatDate(project?.start_date ?? null);
  const end = project?.status === "current" ? t("projects.date.current") : formatDate(project?.end_date ?? null);
  const showPeriod = !!(start || end);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <motion.div
            className="absolute inset-0"
            style={{
              background: "rgba(5,5,8,0.55)",
              backdropFilter: "blur(18px) saturate(120%)",
            }}
            onClick={onClose}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={project.name}
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-3xl max-h-[88vh] overflow-hidden rounded-2xl flex flex-col"
            style={{
              background: "linear-gradient(180deg, rgba(28,30,42,0.72) 0%, rgba(14,15,22,0.72) 100%)",
              border: "1px solid rgba(255,255,255,0.14)",
              backdropFilter: "blur(30px) saturate(160%)",
              boxShadow:
                "0 40px 120px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04), inset 0 1px 0 rgba(255,255,255,0.14)",
            }}
          >
            {/* Luna titlebar */}
            <div className="luna-titlebar h-8 flex items-center justify-between px-3 select-none">
              <div className="flex items-center gap-2 text-xs font-medium min-w-0">
                <div className="w-4 h-4 rounded-sm bg-white/20 border border-white/40 shrink-0" />
                <span className="truncate">{project.name}</span>
              </div>
              <div className="flex gap-1 shrink-0">
                <button className="win-btn" onClick={onClose} aria-label="Minimizar">_</button>
                <button className="win-btn">□</button>
                <button className="win-btn win-btn-close" onClick={onClose} aria-label={t("projects.aria.close")}>×</button>
              </div>
            </div>




            <div className="overflow-y-auto">
              {/* Banner */}
              <div className="relative">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.05 }}
                  className="relative h-44 md:h-60 overflow-hidden"
                  style={{
                    background: "linear-gradient(135deg, rgba(110,168,255,0.2), rgba(255,255,255,0.02))",
                  }}
                >
                  {project.banner_url && (
                    <img src={project.banner_url} alt="" className="w-full h-full object-cover" />
                  )}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{ background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.55) 100%)" }}
                  />
                </motion.div>

                {showPeriod && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, duration: 0.4 }}
                    className="absolute top-4 right-4 rounded-xl px-3 py-2 flex items-center gap-2 text-[11px] font-mono"
                    style={{
                      background: "rgba(15,16,20,0.55)",
                      border: "1px solid rgba(255,255,255,0.14)",
                      backdropFilter: "blur(16px) saturate(140%)",
                      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.1)",
                    }}
                  >
                    <Calendar size={12} className="text-white/60" />
                    <span className="text-white/80">{start ?? "—"}</span>
                    <ArrowRight size={10} className="text-white/40" />
                    <span className={project.status === "current" ? "text-emerald-300" : "text-white/80"}>
                      {end ?? "—"}
                    </span>
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.2, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-6 md:left-10 -bottom-8 w-20 h-20 md:w-24 md:h-24 rounded-2xl overflow-hidden border"
                  style={{
                    borderColor: "rgba(255,255,255,0.2)",
                    background: "linear-gradient(180deg, rgba(30,32,40,0.95), rgba(15,16,20,0.95))",
                    boxShadow: "0 18px 40px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.15)",
                  }}
                >
                  {project.icon_url ? (
                    <img src={project.icon_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl font-mono text-white/50">
                      {project.name.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                </motion.div>
              </div>

              {/* Content */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.28, duration: 0.4 }}
                className="pt-14 md:pt-16 px-6 md:px-10 pb-10 space-y-8"
              >
                <div>
                  <h2 className="text-3xl md:text-4xl font-medium tracking-tight text-white">{project.name}</h2>
                  {(project.company || project.role) && (
                    <div className="mt-2 text-sm text-white/70">
                      {project.role}
                      {project.role && project.company ? " · " : ""}
                      {project.company && <span className="text-white/90">{project.company}</span>}
                    </div>
                  )}
                </div>

                {project.description && (
                  <Section label={t("projects.section.description")}>
                    <p className="text-white/80 leading-relaxed whitespace-pre-line">{project.description}</p>
                  </Section>
                )}

                {project.technologies && project.technologies.length > 0 && (
                  <Section label={t("projects.section.tech")}>
                    <ChipList items={project.technologies} />
                  </Section>
                )}

                {project.tools && project.tools.length > 0 && (
                  <Section label={t("projects.section.tools")}>
                    <ChipList items={project.tools} />
                  </Section>
                )}

                {(project.external_url ||
                  (project.related_links && project.related_links.length > 0)) && (
                  <Section label={t("projects.section.links")}>
                    <div className="flex flex-wrap gap-2.5">
                      {project.external_url && (
                        <LinkPill label={t("projects.link.open")} url={project.external_url} />
                      )}
                      {(project.related_links ?? [])
                        .filter((l: RelatedLink) => l.url)
                        .map((l, i) => (
                          <LinkPill key={i} label={l.label || l.url} url={l.url} />
                        ))}
                    </div>
                  </Section>
                )}

                {project.notes && (
                  <Section label={t("projects.section.notes")}>
                    <p className="text-white/70 leading-relaxed whitespace-pre-line text-sm">{project.notes}</p>
                  </Section>
                )}
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="text-[10px] uppercase tracking-[0.18em] text-white/50 font-mono mb-3">{label}</div>
      {children}
    </section>
  );
}

function ChipList({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((t, i) => (
        <span
          key={i}
          className="px-2.5 py-1 rounded-md text-xs text-white/85"
          style={{
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.1)",
            backdropFilter: "blur(8px)",
          }}
        >
          {t}
        </span>
      ))}
    </div>
  );
}

function LinkPill({ label, url }: { label: string; url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm text-white transition-all hover:-translate-y-0.5"
      style={{
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(255,255,255,0.14)",
        backdropFilter: "blur(10px)",
      }}
    >
      <ExternalLink size={14} className="opacity-70 group-hover:opacity-100" />
      <span className="truncate max-w-[220px]">{label}</span>
    </a>
  );
}
